import { createClient } from '@/lib/supabase/server'
import type { Profile } from '@/lib/auth/guards'

export type LoanStatus =
  | 'requested'
  | 'approved'
  | 'rejected'
  | 'disbursed'
  | 'active'
  | 'closed'

export type Loan = {
  id: string
  member_id: string
  amount: number
  purpose: string | null
  interest_type: 'flat' | 'reducing' | null
  interest_rate: number | null
  duration_months: number | null
  emi_frequency: 'monthly' | 'weekly'
  emi_amount: number | null
  start_date: string | null
  status: LoanStatus
  rejection_reason: string | null
  requested_at: string
  approved_by: string | null
  approved_at: string | null
  emi_locked: boolean
  emi_setup_by: string | null
  emi_setup_at: string | null
  disbursed_by: string | null
  disbursed_at: string | null
  disbursement_method: string | null
  disbursement_cash_code: string | null
  disbursement_transaction_no: string | null
  closed_at: string | null
  created_at: string
  updated_at: string
  member_name?: string | null
  member_code?: string | null
}

export type LoanScheduleRow = {
  id: string
  loan_id: string
  installment_no: number
  due_date: string
  principal_part: number
  interest_part: number
  total_amount: number
  paid_amount: number
  paid_date: string | null
  status: 'due' | 'paid' | 'partial' | 'overdue'
  is_overdue: boolean
}

export type LoanPaymentRow = {
  id: string
  loan_id: string
  installment_id: string | null
  amount: number
  method: string
  cash_code: string | null
  transaction_no: string | null
  payment_date: string
  received_by: string
  note: string | null
  created_at: string
}

export type LoanDetail = {
  loan: Loan
  schedule: LoanScheduleRow[]
  payments: LoanPaymentRow[]
}

function mapLoan(row: Record<string, unknown>): Loan {
  return {
    ...(row as Omit<Loan, 'amount' | 'interest_rate' | 'emi_amount'>),
    amount: Number(row.amount),
    interest_rate:
      row.interest_rate != null ? Number(row.interest_rate) : null,
    emi_amount: row.emi_amount != null ? Number(row.emi_amount) : null,
  }
}

export async function listLoans(profile: Profile): Promise<Loan[]> {
  const supabase = await createClient()

  // Mark overdue installments before fetching
  await supabase.rpc('mark_overdue_installments')

  let query = supabase
    .from('loans')
    .select('*')
    .order('created_at', { ascending: false })

  if (profile.role === 'member') {
    query = query.eq('member_id', profile.id)
  }

  const { data, error } = await query
  if (error) throw new Error(error.message)
  if (!data || data.length === 0) return []

  const memberIds = Array.from(new Set(data.map((l) => l.member_id)))
  const { data: profiles } = await supabase
    .from('profiles')
    .select('id, name, member_code')
    .in('id', memberIds)

  const profileMap = Object.fromEntries(
    (profiles || []).map((p) => [p.id, p])
  )

  return data.map((l) => ({
    ...mapLoan(l),
    member_name: profileMap[l.member_id]?.name ?? null,
    member_code: profileMap[l.member_id]?.member_code ?? null,
  }))
}

export async function getLoanDetail(
  loanId: string
): Promise<LoanDetail | null> {
  const supabase = await createClient()

  await supabase.rpc('mark_overdue_installments')

  const { data: loanRow, error } = await supabase
    .from('loans')
    .select('*')
    .eq('id', loanId)
    .maybeSingle()

  if (error || !loanRow) return null

  const [{ data: scheduleRows }, { data: payments }, { data: member }] =
    await Promise.all([
      supabase
        .from('loan_schedule')
        .select('*')
        .eq('loan_id', loanId)
        .order('installment_no', { ascending: true }),
      supabase
        .from('loan_payments')
        .select('*')
        .eq('loan_id', loanId)
        .order('payment_date', { ascending: false })
        .order('created_at', { ascending: false }),
      supabase
        .from('profiles')
        .select('name, member_code')
        .eq('id', loanRow.member_id)
        .maybeSingle(),
    ])

  const schedule: LoanScheduleRow[] = (scheduleRows || []).map((s) => ({
    ...(s as Omit<LoanScheduleRow, 'principal_part' | 'interest_part' | 'total_amount' | 'paid_amount' | 'is_overdue'>),
    principal_part: Number(s.principal_part),
    interest_part: Number(s.interest_part),
    total_amount: Number(s.total_amount),
    paid_amount: Number(s.paid_amount),
    is_overdue:
      (s.status === 'due' || s.status === 'partial') &&
      new Date(s.due_date) < new Date(),
  }))

  const paymentRows: LoanPaymentRow[] = (payments || []).map((p) => ({
    ...(p as Omit<LoanPaymentRow, 'amount'>),
    amount: Number(p.amount),
  }))

  return {
    loan: {
      ...mapLoan(loanRow),
      member_name: member?.name ?? null,
      member_code: member?.member_code ?? null,
    },
    schedule,
    payments: paymentRows,
  }
}

export type PendingLoan = Loan & {
  member_name: string
  member_code: string | null
}

export async function listPendingLoanRequests(): Promise<PendingLoan[]> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('loans')
    .select('*')
    .in('status', ['requested', 'approved'])
    .order('requested_at', { ascending: true })

  if (error) throw new Error(error.message)
  if (!data || data.length === 0) return []

  const memberIds = Array.from(new Set(data.map((l) => l.member_id)))
  const { data: profiles } = await supabase
    .from('profiles')
    .select('id, name, member_code')
    .in('id', memberIds)

  const profileMap = Object.fromEntries(
    (profiles || []).map((p) => [p.id, p])
  )

  return data.map((l) => ({
    ...mapLoan(l),
    member_name: profileMap[l.member_id]?.name ?? 'Unknown',
    member_code: profileMap[l.member_id]?.member_code ?? null,
  }))
}