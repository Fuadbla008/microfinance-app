import { createClient } from '@/lib/supabase/server'

export type ExitPreview = {
  id: string
  name: string
  member_code: string | null
  total_deposits: number
  past_profit: number
  total_expense_share: number
  advance_outstanding: number
  loan_outstanding: number
  net_payable_with_profit: number
  net_payable_without_profit: number
  has_blockers: boolean
}

export type ExitSettlement = {
  id: string
  member_id: string
  member_name: string
  member_code: string | null
  total_deposits: number
  past_profit_received: number
  total_expense_share: number
  advance_outstanding: number
  loan_outstanding: number
  profit_given: boolean
  profit_amount: number
  net_payable: number
  settlement_method: string | null
  settlement_cash_code: string | null
  settlement_transaction_no: string | null
  settled_by: string
  settled_at: string
  note: string | null
}

export async function listActiveMembersForExit(): Promise<ExitPreview[]> {
  const supabase = await createClient()

  const { data: members, error } = await supabase
    .from('profiles')
    .select('id, name, member_code, role')
    .eq('status', 'active')
    .neq('role', 'super_admin')
    .order('member_code')

  if (error) throw new Error(error.message)
  if (!members || members.length === 0) return []

  const memberIds = members.map((m) => m.id)

  const [depRes, profitRes, expRes, advRes, loanRes] = await Promise.all([
    supabase
      .from('deposits')
      .select('member_id, amount')
      .in('member_id', memberIds),
    supabase
      .from('profit_distributions')
      .select('member_id, amount')
      .in('member_id', memberIds),
    supabase
      .from('expense_shares')
      .select('member_id, amount')
      .in('member_id', memberIds),
    supabase
      .from('advances')
      .select('member_id, amount, repaid_amount')
      .in('member_id', memberIds)
      .eq('status', 'disbursed'),
    supabase
      .from('loans')
      .select('id, member_id')
      .in('member_id', memberIds)
      .in('status', ['disbursed', 'active']),
  ])

  const loanIds = (loanRes.data || []).map((l) => l.id)
  const scheduleRes =
    loanIds.length > 0
      ? await supabase
          .from('loan_schedule')
          .select('loan_id, total_amount, paid_amount')
          .in('loan_id', loanIds)
      : { data: [] as { loan_id: string; total_amount: number; paid_amount: number }[] }

  const sumBy = <T extends Record<string, unknown>>(
    rows: T[] | null,
    key: keyof T
  ): Record<string, number> => {
    const result: Record<string, number> = {}
    for (const r of rows || []) {
      const k = String(r[key])
      result[k] = (result[k] || 0) + Number(r.amount ?? 0)
    }
    return result
  }

  const depByMember = sumBy(depRes.data, 'member_id')
  const profitByMember = sumBy(profitRes.data, 'member_id')
  const expByMember = sumBy(expRes.data, 'member_id')

  const advByMember: Record<string, number> = {}
  for (const a of advRes.data || []) {
    const k = String(a.member_id)
    advByMember[k] =
      (advByMember[k] || 0) +
      (Number(a.amount) - Number(a.repaid_amount))
  }

  const loanIdToMember: Record<string, string> = {}
  for (const l of loanRes.data || []) {
    loanIdToMember[l.id] = l.member_id
  }

  const loanOutByMember: Record<string, number> = {}
  for (const s of scheduleRes.data || []) {
    const memberId = loanIdToMember[s.loan_id]
    if (memberId) {
      const outstanding =
        Number(s.total_amount) - Number(s.paid_amount)
      loanOutByMember[memberId] =
        (loanOutByMember[memberId] || 0) + outstanding
    }
  }

  return members.map((m) => {
    const totalDep = depByMember[m.id] || 0
    const pastProfit = profitByMember[m.id] || 0
    const totalExp = expByMember[m.id] || 0
    const advOut = advByMember[m.id] || 0
    const loanOut = loanOutByMember[m.id] || 0

    return {
      id: m.id,
      name: m.name,
      member_code: m.member_code,
      total_deposits: totalDep,
      past_profit: pastProfit,
      total_expense_share: totalExp,
      advance_outstanding: advOut,
      loan_outstanding: loanOut,
      net_payable_with_profit: totalDep + pastProfit - totalExp - advOut - loanOut,
      net_payable_without_profit: totalDep - totalExp - advOut - loanOut,
      has_blockers: advOut > 0 || loanOut > 0,
    }
  })
}

export async function listExitSettlements(): Promise<ExitSettlement[]> {
  const supabase = await createClient()

  const { data: settlements, error } = await supabase
    .from('exit_settlements')
    .select('*')
    .order('settled_at', { ascending: false })

  if (error) throw new Error(error.message)
  if (!settlements || settlements.length === 0) return []

  const memberIds = Array.from(
    new Set(settlements.map((s) => s.member_id))
  )
  const { data: profiles } = await supabase
    .from('profiles')
    .select('id, name, member_code')
    .in('id', memberIds)

  const profileMap = Object.fromEntries(
    (profiles || []).map((p) => [p.id, p])
  )

  return settlements.map((s) => ({
    id: s.id,
    member_id: s.member_id,
    member_name: profileMap[s.member_id]?.name || 'Unknown',
    member_code: profileMap[s.member_id]?.member_code || null,
    total_deposits: Number(s.total_deposits),
    past_profit_received: Number(s.past_profit_received),
    total_expense_share: Number(s.total_expense_share),
    advance_outstanding: Number(s.advance_outstanding),
    loan_outstanding: Number(s.loan_outstanding),
    profit_given: Boolean(s.profit_given),
    profit_amount: Number(s.profit_amount),
    net_payable: Number(s.net_payable),
    settlement_method: s.settlement_method,
    settlement_cash_code: s.settlement_cash_code,
    settlement_transaction_no: s.settlement_transaction_no,
    settled_by: s.settled_by,
    settled_at: s.settled_at,
    note: s.note,
  }))
}