import { createClient } from '@/lib/supabase/server'
import type { Profile } from '@/lib/auth/guards'

export type MemberDashboard = {
  deposit_balance: number
  total_deposits: number
  total_profit: number
  total_expense_share: number
  loan_outstanding: number
  advance_outstanding: number
  advance_capacity: number
  pending_loans: number
  pending_advances: number
  recent_transactions: RecentTransaction[]
}

export type RecentTransaction = {
  id: string
  type: string
  amount: number
  note: string | null
  created_at: string
}

export type AdminDashboard = {
  total_members: number
  total_deposits: number
  total_loans_outstanding: number
  total_advances_outstanding: number
  total_expenses: number
  total_profit_distributed: number
  pending_loans: number
  pending_advances: number
  recent_activity: RecentActivity[]
}

export type RecentActivity = {
  id: string
  member_name: string
  member_code: string | null
  type: string
  amount: number
  note: string | null
  created_at: string
}

export async function getMemberDashboard(
  profile: Profile
): Promise<MemberDashboard> {
  const supabase = await createClient()

  const [
    breakdownRes,
    capacityRes,
    pendingLoansRes,
    pendingAdvancesRes,
    recentRes,
  ] = await Promise.all([
    supabase.rpc('get_member_balance_breakdown', {
      p_member_id: profile.id,
    }),
    supabase.rpc('get_advance_capacity', { p_member_id: profile.id }),
    supabase
      .from('loans')
      .select('id', { count: 'exact', head: true })
      .eq('member_id', profile.id)
      .eq('status', 'requested'),
    supabase
      .from('advances')
      .select('id', { count: 'exact', head: true })
      .eq('member_id', profile.id)
      .eq('status', 'requested'),
    supabase
      .from('transactions')
      .select('id, type, amount, note, created_at')
      .eq('member_id', profile.id)
      .order('created_at', { ascending: false })
      .limit(8),
  ])

  const row = Array.isArray(breakdownRes.data)
    ? breakdownRes.data[0]
    : breakdownRes.data

  const recent: RecentTransaction[] = (recentRes.data || []).map((t) => ({
    id: t.id,
    type: t.type,
    amount: Number(t.amount),
    note: t.note,
    created_at: t.created_at,
  }))

  return {
    deposit_balance: Number(row?.deposit_balance ?? 0),
    total_deposits: Number(row?.total_deposits ?? 0),
    total_profit: Number(row?.total_profit ?? 0),
    total_expense_share: Number(row?.total_expense_share ?? 0),
    loan_outstanding: Number(row?.total_loan_outstanding ?? 0),
    advance_outstanding: Number(row?.total_advance_outstanding ?? 0),
    advance_capacity: Number(capacityRes.data ?? 0),
    pending_loans: pendingLoansRes.count ?? 0,
    pending_advances: pendingAdvancesRes.count ?? 0,
    recent_transactions: recent,
  }
}

export async function getAdminDashboard(): Promise<AdminDashboard> {
  const supabase = await createClient()

  const [
    membersRes,
    depositsRes,
    loansRes,
    advancesRes,
    expensesRes,
    profitsRes,
    pendingLoansRes,
    pendingAdvancesRes,
    recentRes,
  ] = await Promise.all([
    supabase
      .from('profiles')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'active'),
    supabase.from('deposits').select('amount'),
    supabase
      .from('loans')
      .select('id, member_id')
      .in('status', ['disbursed', 'active']),
    supabase
      .from('advances')
      .select('amount, repaid_amount')
      .eq('status', 'disbursed'),
    supabase.from('expenses').select('amount'),
    supabase
      .from('profit_entries')
      .select('amount')
      .eq('status', 'distributed'),
    supabase
      .from('loans')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'requested'),
    supabase
      .from('advances')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'requested'),
    supabase
      .from('transactions')
      .select('id, member_id, type, amount, note, created_at')
      .order('created_at', { ascending: false })
      .limit(10),
  ])

  const loanIds = (loansRes.data || []).map((l) => l.id)
  const scheduleRes =
    loanIds.length > 0
      ? await supabase
          .from('loan_schedule')
          .select('loan_id, total_amount, paid_amount')
          .in('loan_id', loanIds)
      : { data: [] as { loan_id: string; total_amount: number; paid_amount: number }[] }

  const totalDeposits = (depositsRes.data || []).reduce(
    (s, d) => s + Number(d.amount),
    0
  )

  const totalLoansOutstanding = (scheduleRes.data || []).reduce(
    (s, row) => s + (Number(row.total_amount) - Number(row.paid_amount)),
    0
  )

  const totalAdvancesOutstanding = (advancesRes.data || []).reduce(
    (s, a) => s + (Number(a.amount) - Number(a.repaid_amount)),
    0
  )

  const totalExpenses = (expensesRes.data || []).reduce(
    (s, e) => s + Number(e.amount),
    0
  )

  const totalProfitDistributed = (profitsRes.data || []).reduce(
    (s, p) => s + Number(p.amount),
    0
  )

  // Recent activity enrichment
  const recentMemberIds = Array.from(
    new Set((recentRes.data || []).map((r) => r.member_id))
  )
  const { data: profiles } =
    recentMemberIds.length > 0
      ? await supabase
          .from('profiles')
          .select('id, name, member_code')
          .in('id', recentMemberIds)
      : { data: [] }

  const profileMap = Object.fromEntries(
    (profiles || []).map((p) => [p.id, p])
  )

  const recentActivity: RecentActivity[] = (recentRes.data || []).map(
    (t) => ({
      id: t.id,
      member_name: profileMap[t.member_id]?.name ?? 'Unknown',
      member_code: profileMap[t.member_id]?.member_code ?? null,
      type: t.type,
      amount: Number(t.amount),
      note: t.note,
      created_at: t.created_at,
    })
  )

  return {
    total_members: membersRes.count ?? 0,
    total_deposits: totalDeposits,
    total_loans_outstanding: totalLoansOutstanding,
    total_advances_outstanding: totalAdvancesOutstanding,
    total_expenses: totalExpenses,
    total_profit_distributed: totalProfitDistributed,
    pending_loans: pendingLoansRes.count ?? 0,
    pending_advances: pendingAdvancesRes.count ?? 0,
    recent_activity: recentActivity,
  }
}