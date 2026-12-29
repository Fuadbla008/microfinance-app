'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import {
  createAdvanceRequestSchema,
  advanceRejectSchema,
  disburseAdvanceSchema,
  repayAdvanceSchema,
} from '@/lib/validations/advance'

export type ActionResult = {
  error?: string
  success?: boolean
  id?: string
}

async function requireAdminCaller(): Promise<
  { userId: string } | { error: string }
> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role, status')
    .eq('id', user.id)
    .maybeSingle()

  if (!profile || profile.status !== 'active') {
    return { error: 'Account not active' }
  }
  if (profile.role !== 'admin' && profile.role !== 'super_admin') {
    return { error: 'Admin access required' }
  }
  return { userId: user.id }
}

// ---------- Member: request advance ----------
export async function createAdvanceRequestAction(
  input: unknown
): Promise<ActionResult> {
  const parsed = createAdvanceRequestSchema.safeParse(input)
  if (!parsed.success) {
    return {
      error:
        Object.values(parsed.error.flatten().fieldErrors).flat()[0] ||
        'Invalid input',
    }
  }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const { data: profile } = await supabase
    .from('profiles')
    .select('status')
    .eq('id', user.id)
    .maybeSingle()
  if (!profile || profile.status !== 'active') {
    return { error: 'Account not active' }
  }

  // Check capacity
  const { data: capData, error: capErr } = await supabase.rpc(
    'get_advance_capacity',
    { p_member_id: user.id }
  )
  if (capErr) return { error: capErr.message }

  const capacity = Number(capData ?? 0)
  if (parsed.data.amount > capacity) {
    return {
      error: `Amount exceeds your advance capacity (৳ ${capacity.toFixed(2)})`,
    }
  }

  const { data: advance, error } = await supabase
    .from('advances')
    .insert({
      member_id: user.id,
      amount: parsed.data.amount,
      reason: parsed.data.reason,
      status: 'requested',
      max_allowed_snapshot: capacity,
    })
    .select('id')
    .single()

  if (error) return { error: error.message }

  revalidatePath('/advances')
  revalidatePath('/approvals')
  return { success: true, id: advance.id }
}

// ---------- Admin: approve ----------
export async function approveAdvanceAction(
  input: unknown
): Promise<ActionResult> {
  const check = await requireAdminCaller()
  if ('error' in check) return { error: check.error }

  const parsed = advanceRejectSchema
    .pick({ id: true })
    .safeParse(input)
  if (!parsed.success) return { error: 'Invalid input' }

  const supabase = await createClient()
  const { error } = await supabase
    .from('advances')
    .update({
      status: 'approved',
      approved_by: check.userId,
      approved_at: new Date().toISOString(),
    })
    .eq('id', parsed.data.id)
    .eq('status', 'requested')

  if (error) return { error: error.message }

  revalidatePath('/advances')
  revalidatePath('/approvals')
  revalidatePath(`/advances/${parsed.data.id}`)
  return { success: true }
}

// ---------- Admin: reject ----------
export async function rejectAdvanceAction(
  input: unknown
): Promise<ActionResult> {
  const parsed = advanceRejectSchema.safeParse(input)
  if (!parsed.success) {
    return {
      error:
        Object.values(parsed.error.flatten().fieldErrors).flat()[0] ||
        'Invalid input',
    }
  }

  const check = await requireAdminCaller()
  if ('error' in check) return { error: check.error }

  const supabase = await createClient()
  const { error } = await supabase
    .from('advances')
    .update({
      status: 'rejected',
      rejection_reason: parsed.data.reason,
    })
    .eq('id', parsed.data.id)
    .eq('status', 'requested')

  if (error) return { error: error.message }

  revalidatePath('/advances')
  revalidatePath('/approvals')
  revalidatePath(`/advances/${parsed.data.id}`)
  return { success: true }
}

// ---------- Admin: disburse ----------
export async function disburseAdvanceAction(
  input: unknown
): Promise<ActionResult> {
  const parsed = disburseAdvanceSchema.safeParse(input)
  if (!parsed.success) {
    return {
      error:
        Object.values(parsed.error.flatten().fieldErrors).flat()[0] ||
        'Invalid input',
    }
  }

  const check = await requireAdminCaller()
  if ('error' in check) return { error: check.error }

  const supabase = await createClient()

  const { data: adv } = await supabase
    .from('advances')
    .select('status, amount, member_id')
    .eq('id', parsed.data.id)
    .maybeSingle()

  if (!adv) return { error: 'Advance not found' }
  if (adv.status !== 'approved') {
    return { error: 'Advance must be approved before disbursement' }
  }

  // Revalidate capacity at disburse time
  const { data: capData } = await supabase.rpc('get_advance_capacity', {
    p_member_id: adv.member_id,
  })
  const capacity = Number(capData ?? 0)
  if (Number(adv.amount) > capacity) {
    return {
      error: `Insufficient capacity now (available: ৳ ${capacity.toFixed(2)}). Reject this request if needed.`,
    }
  }

  const { error } = await supabase
    .from('advances')
    .update({
      status: 'disbursed',
      disbursed_by: check.userId,
      disbursed_at: new Date().toISOString(),
      disbursement_method: parsed.data.method,
      disbursement_cash_code: parsed.data.cash_code || null,
      disbursement_transaction_no: parsed.data.transaction_no || null,
    })
    .eq('id', parsed.data.id)

  if (error) return { error: error.message }

  revalidatePath('/advances')
  revalidatePath('/approvals')
  revalidatePath(`/advances/${parsed.data.id}`)
  revalidatePath('/history')
  revalidatePath('/deposits')
  return { success: true }
}

// ---------- Admin: record repayment ----------
export async function recordAdvanceRepaymentAction(
  input: unknown
): Promise<ActionResult> {
  const parsed = repayAdvanceSchema.safeParse(input)
  if (!parsed.success) {
    return {
      error:
        Object.values(parsed.error.flatten().fieldErrors).flat()[0] ||
        'Invalid input',
    }
  }

  const check = await requireAdminCaller()
  if ('error' in check) return { error: check.error }

  const supabase = await createClient()

  const { data: repaymentId, error } = await supabase.rpc(
    'record_advance_repayment',
    {
      p_advance_id: parsed.data.advance_id,
      p_amount: parsed.data.amount,
      p_method: parsed.data.method,
      p_cash_code: parsed.data.cash_code ?? null,
      p_transaction_no: parsed.data.transaction_no ?? null,
      p_payment_date: parsed.data.payment_date,
      p_note: parsed.data.note ?? null,
    }
  )

  if (error) return { error: error.message }

  revalidatePath('/advances')
  revalidatePath(`/advances/${parsed.data.advance_id}`)
  revalidatePath('/history')
  revalidatePath('/deposits')

  return { success: true, id: typeof repaymentId === 'string' ? repaymentId : undefined }
}