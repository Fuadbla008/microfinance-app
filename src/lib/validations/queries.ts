import { createClient } from '@/lib/supabase/server'
import type { Profile } from '@/lib/auth/guards'

export type AdvanceStatus =
  | 'requested'
  | 'approved'
  | 'rejected'
  | 'disbursed'
  | 'repaid'
  | 'closed'

export type Advance = {
  id: string
  member_id: string
  amount: number
  reason: string | null
  status: AdvanceStatus
  max_allowed_snapshot: number | null
  rejection_reason: string | null
  requested_at: string
  approved_by: string | null
  approved_at: string | null
  disbursed_by: string | null
  disbursed_at: string | null
  disbursement_method: string | null
  disbursement_cash_code: string | null
  disbursement_transaction_no: string | null
  repaid_amount: number
  settled_at: string | null
  created_at: string
  updated_at: string
  member_name?: string | null
  member_code?: string | null
}

export type AdvanceRepayment = {
  id: string
  advance_id: string
  amount: number
  method: string
  cash_code: string | null
  transaction_no: string | null
  payment_date: string
  received_by: string
  note: string | null
  created_at: string
}

export type AdvanceDetail = {
  advance: Advance
  repayments: AdvanceRepayment[]
}

function mapAdvance(row: Record<string, unknown>): Advance {
  return {
    ...(row as Omit<Advance, 'amount' | 'repaid_amount' | 'max_allowed_snapshot'>),
    amount: Number(row.amount),
    repaid_amount: Number(row.repaid_amount),
    max_allowed_snapshot:
      row.max_allowed_snapshot != null ? Number(row.max_allowed_snapshot) : null,
  }
}

export async function listAdvances(profile: Profile): Promise<Advance[]> {
  const supabase = await createClient()

  let query = supabase
    .from('advances')
    .select('*')
    .order('created_at', { ascending: false })

  if (profile.role === 'member') {
    query = query.eq('member_id', profile.id)
  }

  const { data, error } = await query
  if (error) throw new Error(error.message)
  if (!data || data.length === 0) return []

  const memberIds = Array.from(new Set(data.map((a) => a.member_id)))
  const { data: profiles } = await supabase
    .from('profiles')
    .select('id, name, member_code')
    .in('id', memberIds)

  const profileMap = Object.fromEntries(
    (profiles || []).map((p) => [p.id, p])
  )

  return data.map((a) => ({
    ...mapAdvance(a),
    member_name: profileMap[a.member_id]?.name ?? null,
    member_code: profileMap[a.member_id]?.member_code ?? null,
  }))
}

export async function getAdvanceDetail(
  advanceId: string
): Promise<AdvanceDetail | null> {
  const supabase = await createClient()

  const { data: advRow, error } = await supabase
    .from('advances')
    .select('*')
    .eq('id', advanceId)
    .maybeSingle()

  if (error || !advRow) return null

  const [{ data: repayments }, { data: member }] = await Promise.all([
    supabase
      .from('advance_repayments')
      .select('*')
      .eq('advance_id', advanceId)
      .order('payment_date', { ascending: false })
      .order('created_at', { ascending: false }),
    supabase
      .from('profiles')
      .select('name, member_code')
      .eq('id', advRow.member_id)
      .maybeSingle(),
  ])

  const repaymentRows: AdvanceRepayment[] = (repayments || []).map((r) => ({
    ...(r as Omit<AdvanceRepayment, 'amount'>),
    amount: Number(r.amount),
  }))

  return {
    advance: {
      ...mapAdvance(advRow),
      member_name: member?.name ?? null,
      member_code: member?.member_code ?? null,
    },
    repayments: repaymentRows,
  }
}

export async function getAdvanceCapacity(memberId: string): Promise<number> {
  const supabase = await createClient()
  const { data, error } = await supabase.rpc('get_advance_capacity', {
    p_member_id: memberId,
  })
  if (error) throw new Error(error.message)
  return Number(data ?? 0)
}

export type PendingAdvance = Advance & {
  member_name: string
  member_code: string | null
}

export async function listPendingAdvanceRequests(): Promise<PendingAdvance[]> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('advances')
    .select('*')
    .in('status', ['requested', 'approved'])
    .order('requested_at', { ascending: true })

  if (error) throw new Error(error.message)
  if (!data || data.length === 0) return []

  const memberIds = Array.from(new Set(data.map((a) => a.member_id)))
  const { data: profiles } = await supabase
    .from('profiles')
    .select('id, name, member_code')
    .in('id', memberIds)

  const profileMap = Object.fromEntries(
    (profiles || []).map((p) => [p.id, p])
  )

  return data.map((a) => ({
    ...mapAdvance(a),
    member_name: profileMap[a.member_id]?.name ?? 'Unknown',
    member_code: profileMap[a.member_id]?.member_code ?? null,
  }))
}