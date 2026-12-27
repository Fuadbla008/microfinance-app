import { createClient } from '@/lib/supabase/server'
import type { Profile } from '@/lib/auth/guards'

export type Deposit = {
  id: string
  member_id: string
  amount: number
  method: 'cash' | 'bkash' | 'nagad' | 'rocket' | 'bank'
  cash_code: string | null
  transaction_no: string | null
  deposit_date: string
  note: string | null
  created_by: string
  created_at: string
  editable_until: string
  edited_at: string | null
  edit_count: number
}

export type BalanceBreakdown = {
  total_deposits: number
  total_profit: number
  total_expense_share: number
  total_advance_outstanding: number
  total_loan_outstanding: number
  deposit_balance: number
}

export type MemberOption = {
  id: string
  name: string
  member_code: string | null
}

export type ProfileMapEntry = {
  name: string
  member_code: string | null
}

export async function listDeposits(profile: Profile): Promise<{
  deposits: Deposit[]
  profileMap: Record<string, ProfileMapEntry>
}> {
  const supabase = await createClient()

  let query = supabase
    .from('deposits')
    .select('*')
    .order('created_at', { ascending: false })

  if (profile.role === 'member') {
    query = query.eq('member_id', profile.id)
  }

  const { data: deposits, error } = await query
  if (error) throw new Error(error.message)

  const memberIds = Array.from(new Set((deposits || []).map((d) => d.member_id)))
  let profileMap: Record<string, ProfileMapEntry> = {}

  if (memberIds.length > 0) {
    const { data: profiles } = await supabase
      .from('profiles')
      .select('id, name, member_code')
      .in('id', memberIds)

    profileMap = Object.fromEntries(
      (profiles || []).map((p) => [
        p.id,
        { name: p.name, member_code: p.member_code },
      ])
    )
  }

  return { deposits: (deposits || []) as Deposit[], profileMap }
}

export async function getBalanceBreakdown(
  memberId: string
): Promise<BalanceBreakdown | null> {
  const supabase = await createClient()
  const { data, error } = await supabase.rpc('get_member_balance_breakdown', {
    p_member_id: memberId,
  })
  if (error) throw new Error(error.message)
  const row = Array.isArray(data) ? data[0] : data
  return (row as BalanceBreakdown) ?? null
}

export async function getActiveMembers(): Promise<MemberOption[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('profiles')
    .select('id, name, member_code')
    .eq('status', 'active')
    .order('member_code')
  if (error) throw new Error(error.message)
  return (data || []) as MemberOption[]
}

export type TimelineTransaction = {
  id: string
  type: string
  amount: number
  note: string | null
  created_at: string
  ref_table: string | null
  ref_id: string | null
}

export async function listDepositTransactions(
  memberId: string
): Promise<TimelineTransaction[]> {
  const supabase = await createClient()
  const depositTypes = [
    'deposit',
    'profit_share',
    'expense_share',
    'advance_disburse',
    'advance_repay',
    'adjustment',
  ]
  const { data, error } = await supabase
    .from('transactions')
    .select('id, type, amount, note, created_at, ref_table, ref_id')
    .eq('member_id', memberId)
    .in('type', depositTypes)
    .order('created_at', { ascending: false })
    .limit(200)
  if (error) throw new Error(error.message)
  return (data || []) as TimelineTransaction[]
}

export type AuditEntry = {
  id: string
  entity_type: string
  action: string
  reason: string | null
  actor_role: string | null
  created_at: string
}

export async function listAuditForMember(
  memberId: string
): Promise<AuditEntry[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('audit_log')
    .select('id, entity_type, action, reason, actor_role, created_at')
    .eq('member_id', memberId)
    .order('created_at', { ascending: false })
    .limit(100)
  if (error) throw new Error(error.message)
  return (data || []) as AuditEntry[]
}