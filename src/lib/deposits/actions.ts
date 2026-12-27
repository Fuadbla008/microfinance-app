'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import {
  createDepositSchema,
  updateDepositSchema,
  deleteDepositSchema,
} from '@/lib/validations/deposit'
import type { ActionResult } from '@/lib/auth/actions'

export async function createDepositAction(input: unknown): Promise<ActionResult> {
  const parsed = createDepositSchema.safeParse(input)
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
    .select('role, status')
    .eq('id', user.id)
    .maybeSingle()

  if (!profile || profile.status !== 'active')
    return { error: 'Account not active' }

  const isAdmin = profile.role === 'admin' || profile.role === 'super_admin'
  const memberId = isAdmin ? parsed.data.member_id || user.id : user.id

  const { error } = await supabase.from('deposits').insert({
    member_id: memberId,
    amount: parsed.data.amount,
    method: parsed.data.method,
    deposit_date: parsed.data.deposit_date,
    cash_code: parsed.data.cash_code || null,
    transaction_no: parsed.data.transaction_no || null,
    note: parsed.data.note || null,
    created_by: user.id,
  })

  if (error) return { error: error.message }

  revalidatePath('/deposits')
  revalidatePath('/history')
  revalidatePath('/dashboard')
  return { success: true }
}

export async function updateDepositAction(input: unknown): Promise<ActionResult> {
  const parsed = updateDepositSchema.safeParse(input)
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

  const { error } = await supabase.rpc('update_deposit_with_reason', {
    p_id: parsed.data.id,
    p_amount: parsed.data.amount,
    p_method: parsed.data.method,
    p_cash_code: parsed.data.cash_code ?? null,
    p_transaction_no: parsed.data.transaction_no ?? null,
    p_deposit_date: parsed.data.deposit_date,
    p_note: parsed.data.note ?? null,
    p_reason: parsed.data.reason ?? null,
  })

  if (error) return { error: error.message }

  revalidatePath('/deposits')
  revalidatePath('/history')
  revalidatePath('/dashboard')
  return { success: true }
}

export async function deleteDepositAction(input: unknown): Promise<ActionResult> {
  const parsed = deleteDepositSchema.safeParse(input)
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

  const { error } = await supabase.rpc('delete_deposit_with_reason', {
    p_id: parsed.data.id,
    p_reason: parsed.data.reason,
  })

  if (error) return { error: error.message }

  revalidatePath('/deposits')
  revalidatePath('/history')
  revalidatePath('/dashboard')
  return { success: true }
}