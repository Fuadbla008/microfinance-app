'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import {
  createLoanRequestSchema,
  approveLoanSchema,
  rejectLoanSchema,
  setupEmiSchema,
  disburseLoanSchema,
  loanPaymentSchema,
} from '@/lib/validations/loan'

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

// ---------- Member: request loan ----------
export async function createLoanRequestAction(
  input: unknown
): Promise<ActionResult> {
  const parsed = createLoanRequestSchema.safeParse(input)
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

  const { data: loan, error } = await supabase
    .from('loans')
    .insert({
      member_id: user.id,
      amount: parsed.data.amount,
      purpose: parsed.data.purpose,
      status: 'requested',
    })
    .select('id')
    .single()

  if (error) return { error: error.message }

  revalidatePath('/loans')
  revalidatePath('/approvals')
  return { success: true, id: loan.id }
}

// ---------- Admin: approve ----------
export async function approveLoanAction(
  input: unknown
): Promise<ActionResult> {
  const parsed = approveLoanSchema.safeParse(input)
  if (!parsed.success) return { error: 'Invalid input' }

  const check = await requireAdminCaller()
  if ('error' in check) return { error: check.error }

  const supabase = await createClient()
  const { error } = await supabase
    .from('loans')
    .update({
      status: 'approved',
      approved_by: check.userId,
      approved_at: new Date().toISOString(),
    })
    .eq('id', parsed.data.id)
    .eq('status', 'requested')

  if (error) return { error: error.message }

  revalidatePath('/loans')
  revalidatePath('/approvals')
  revalidatePath(`/loans/${parsed.data.id}`)
  return { success: true }
}

// ---------- Admin: reject ----------
export async function rejectLoanAction(input: unknown): Promise<ActionResult> {
  const parsed = rejectLoanSchema.safeParse(input)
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
    .from('loans')
    .update({
      status: 'rejected',
      rejection_reason: parsed.data.reason,
    })
    .eq('id', parsed.data.id)
    .eq('status', 'requested')

  if (error) return { error: error.message }

  revalidatePath('/loans')
  revalidatePath('/approvals')
  revalidatePath(`/loans/${parsed.data.id}`)
  return { success: true }
}

// ---------- Admin: setup EMI ----------
export async function setupEmiAction(input: unknown): Promise<ActionResult> {
  const parsed = setupEmiSchema.safeParse(input)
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
  const { error } = await supabase.rpc('setup_loan_emi', {
    p_loan_id: parsed.data.id,
    p_interest_type: parsed.data.interest_type,
    p_interest_rate: parsed.data.interest_rate,
    p_duration_months: parsed.data.duration_months,
    p_emi_frequency: parsed.data.emi_frequency,
    p_start_date: parsed.data.start_date,
  })

  if (error) return { error: error.message }

  revalidatePath('/loans')
  revalidatePath('/approvals')
  revalidatePath(`/loans/${parsed.data.id}`)
  return { success: true }
}

// ---------- Admin: disburse ----------
export async function disburseLoanAction(
  input: unknown
): Promise<ActionResult> {
  const parsed = disburseLoanSchema.safeParse(input)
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

  const { data: loan } = await supabase
    .from('loans')
    .select('status, emi_locked')
    .eq('id', parsed.data.id)
    .maybeSingle()

  if (!loan) return { error: 'Loan not found' }
  if (loan.status !== 'approved') {
    return { error: 'Loan must be approved before disbursement' }
  }
  if (!loan.emi_locked) {
    return { error: 'EMI setup must be completed before disbursement' }
  }

  const { error } = await supabase
    .from('loans')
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

  revalidatePath('/loans')
  revalidatePath('/approvals')
  revalidatePath(`/loans/${parsed.data.id}`)
  revalidatePath('/history')
  return { success: true }
}

// ---------- Admin: record payment ----------
export async function recordLoanPaymentAction(
  input: unknown
): Promise<ActionResult> {
  const parsed = loanPaymentSchema.safeParse(input)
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

  const { data: loan } = await supabase
    .from('loans')
    .select('status')
    .eq('id', parsed.data.loan_id)
    .maybeSingle()

  if (!loan) return { error: 'Loan not found' }
  if (loan.status !== 'disbursed') {
    return { error: 'Loan is not active' }
  }

  // Validate against installment remaining
  const { data: installment } = await supabase
    .from('loan_schedule')
    .select('total_amount, paid_amount')
    .eq('id', parsed.data.installment_id)
    .maybeSingle()

  if (!installment) return { error: 'Installment not found' }

  const remaining = Number(installment.total_amount) - Number(installment.paid_amount)
  if (parsed.data.amount > remaining) {
    return {
      error: `Amount exceeds remaining (${remaining.toFixed(2)})`,
    }
  }

  const { error } = await supabase.from('loan_payments').insert({
    loan_id: parsed.data.loan_id,
    installment_id: parsed.data.installment_id,
    amount: parsed.data.amount,
    method: parsed.data.method,
    cash_code: parsed.data.cash_code || null,
    transaction_no: parsed.data.transaction_no || null,
    payment_date: parsed.data.payment_date,
    received_by: check.userId,
    note: parsed.data.note || null,
  })

  if (error) return { error: error.message }

  revalidatePath('/loans')
  revalidatePath(`/loans/${parsed.data.loan_id}`)
  revalidatePath('/history')
  return { success: true }
}