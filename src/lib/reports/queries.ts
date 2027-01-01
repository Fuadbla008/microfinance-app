import { createClient } from '@/lib/supabase/server'

export type CashBookEntry = {
  id: string
  member_id: string
  member_name: string
  member_code: string | null
  type: string
  amount: number
  note: string | null
  created_at: string
  balance_after: number
}

export type LoanPortfolioRow = {
  loan_id: string
  member_name: string
  member_code: string | null
  amount: number
  disbursed_at: string | null
  total_repayable: number
  total_paid: number
  outstanding: number
  interest_rate: number | null
  emi_amount: number | null
  emi_frequency: string | null
  duration_months: number | null
}

export type DefaulterRow = {
  loan_id: string
  member_name: string
  member_code: string | null
  member_phone: string
  loan_amount: number
  overdue_count: number
  overdue_amount: number
  oldest_overdue: string
  days_overdue: number
}

export type CollectionRow = {
  member_id: string
  member_name: string
  member_code: string | null
  deposits: number
  loan_payments: number
  advance_repayments: number
  total_collected: number
}

export async function getCashBook(limit = 200): Promise<CashBookEntry[]> {
  const supabase = await createClient()

  const { data: transactions, error } = await supabase
    .from('transactions')
    .select('id, member_id, type, amount, note, created_at')
    .order('created_at', { ascending: false })
    .limit(limit)

  if (error) throw new Error(error.message)
  if (!transactions || transactions.length === 0) return []

  const memberIds = Array.from(new Set(transactions.map((t) => t.member_id)))
  const { data: profiles } = await supabase
    .from('profiles')
    .select('id, name, member_code')
    .in('id', memberIds)

  const profileMap = Object.fromEntries(
    (profiles || []).map((p) => [p.id, p])
  )

  // Compute running balance chronologically, then reverse
  const chronological = [...transactions].reverse()
  let running = 0
  const withBalance: CashBookEntry[] = chronological.reduce<CashBookEntry[]>(
    (acc, t) => {
      running += Number(t.amount)
      acc.push({
        id: t.id,
        member_id: t.member_id,
        member_name: profileMap[t.member_id]?.name ?? 'Unknown',
        member_code: profileMap[t.member_id]?.member_code ?? null,
        type: t.type,
        amount: Number(t.amount),
        note: t.note,
        created_at: t.created_at,
        balance_after: running,
      })
      return acc
    },
    []
  )

  return withBalance.reverse()
}

export async function getLoanPortfolio(): Promise<LoanPortfolioRow[]> {
  const supabase = await createClient()

  const { data: loans, error } = await supabase
    .from('loans')
    .select(
      'id, member_id, amount, interest_rate, emi_amount, emi_frequency, duration_months, disbursed_at'
    )
    .in('status', ['disbursed', 'active'])
    .order('disbursed_at', { ascending: false })

  if (error) throw new Error(error.message)
  if (!loans || loans.length === 0) return []

  const loanIds = loans.map((l) => l.id)
  const memberIds = Array.from(new Set(loans.map((l) => l.member_id)))

  const [{ data: schedules }, { data: profiles }] = await Promise.all([
    supabase
      .from('loan_schedule')
      .select('loan_id, total_amount, paid_amount')
      .in('loan_id', loanIds),
    supabase
      .from('profiles')
      .select('id, name, member_code')
      .in('id', memberIds),
  ])

  const profileMap = Object.fromEntries(
    (profiles || []).map((p) => [p.id, p])
  )

  const scheduleByLoan: Record<string, { total: number; paid: number }> = {}
  for (const s of schedules || []) {
    const cur = scheduleByLoan[s.loan_id] || { total: 0, paid: 0 }
    cur.total += Number(s.total_amount)
    cur.paid += Number(s.paid_amount)
    scheduleByLoan[s.loan_id] = cur
  }

  return loans.map((l) => {
    const sched = scheduleByLoan[l.id] || { total: 0, paid: 0 }
    return {
      loan_id: l.id,
      member_name: profileMap[l.member_id]?.name ?? 'Unknown',
      member_code: profileMap[l.member_id]?.member_code ?? null,
      amount: Number(l.amount),
      disbursed_at: l.disbursed_at,
      total_repayable: sched.total,
      total_paid: sched.paid,
      outstanding: sched.total - sched.paid,
      interest_rate: l.interest_rate != null ? Number(l.interest_rate) : null,
      emi_amount: l.emi_amount != null ? Number(l.emi_amount) : null,
      emi_frequency: l.emi_frequency,
      duration_months: l.duration_months,
    }
  })
}

export async function getDefaulters(): Promise<DefaulterRow[]> {
  const supabase = await createClient()

  // Find overdue installments
  const { data: overdue, error } = await supabase
    .from('loan_schedule')
    .select('id, loan_id, due_date, total_amount, paid_amount')
    .in('status', ['overdue', 'due', 'partial'])
    .lt('due_date', new Date().toISOString().split('T')[0])

  if (error) throw new Error(error.message)
  if (!overdue || overdue.length === 0) return []

  const loanIds = Array.from(new Set(overdue.map((o) => o.loan_id)))
  const { data: loans } = await supabase
    .from('loans')
    .select('id, member_id, amount, status')
    .in('id', loanIds)
    .in('status', ['disbursed', 'active'])

  if (!loans || loans.length === 0) return []

  const memberIds = Array.from(new Set(loans.map((l) => l.member_id)))
  const { data: profiles } = await supabase
    .from('profiles')
    .select('id, name, member_code, phone')
    .in('id', memberIds)

  const profileMap = Object.fromEntries(
    (profiles || []).map((p) => [p.id, p])
  )
  const loanMap = Object.fromEntries(loans.map((l) => [l.id, l]))

  // Group by loan
  const grouped: Record<string, DefaulterRow> = {}
  const today = new Date()

  for (const o of overdue) {
    const loan = loanMap[o.loan_id]
    if (!loan) continue

    const member = profileMap[loan.member_id]
    if (!member) continue

    const remaining = Number(o.total_amount) - Number(o.paid_amount)
    if (remaining <= 0) continue

    const dueDate = new Date(o.due_date)
    const daysOverdue = Math.floor(
      (today.getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24)
    )

    if (!grouped[o.loan_id]) {
      grouped[o.loan_id] = {
        loan_id: o.loan_id,
        member_name: member.name,
        member_code: member.member_code,
        member_phone: member.phone,
        loan_amount: Number(loan.amount),
        overdue_count: 0,
        overdue_amount: 0,
        oldest_overdue: o.due_date,
        days_overdue: daysOverdue,
      }
    }

    const row = grouped[o.loan_id]
    row.overdue_count += 1
    row.overdue_amount += remaining
    if (o.due_date < row.oldest_overdue) {
      row.oldest_overdue = o.due_date
      row.days_overdue = daysOverdue
    }
  }

  return Object.values(grouped).sort((a, b) => b.days_overdue - a.days_overdue)
}

export async function getCollectionSummary(
  month: string
): Promise<CollectionRow[]> {
  const supabase = await createClient()

  // month format: YYYY-MM
  const start = `${month}-01`
  const [yearStr, monthStr] = month.split('-')
  const year = parseInt(yearStr, 10)
  const mon = parseInt(monthStr, 10)
  const nextMonth =
    mon === 12
      ? `${year + 1}-01-01`
      : `${year}-${String(mon + 1).padStart(2, '0')}-01`

  const [depositsRes, loanPaymentsRes, advanceRepaymentsRes] =
    await Promise.all([
      supabase
        .from('deposits')
        .select('member_id, amount')
        .gte('deposit_date', start)
        .lt('deposit_date', nextMonth),
      supabase
        .from('loan_payments')
        .select('loan_id, amount')
        .gte('payment_date', start)
        .lt('payment_date', nextMonth),
      supabase
        .from('advance_repayments')
        .select('advance_id, amount')
        .gte('payment_date', start)
        .lt('payment_date', nextMonth),
    ])

  // Map loan_id/advance_id → member_id
  const loanIds = Array.from(
    new Set((loanPaymentsRes.data || []).map((l) => l.loan_id))
  )
  const advanceIds = Array.from(
    new Set((advanceRepaymentsRes.data || []).map((a) => a.advance_id))
  )

  const [{ data: loansData }, { data: advancesData }] = await Promise.all([
    loanIds.length > 0
      ? supabase.from('loans').select('id, member_id').in('id', loanIds)
      : { data: [] as { id: string; member_id: string }[] },
    advanceIds.length > 0
      ? supabase
          .from('advances')
          .select('id, member_id')
          .in('id', advanceIds)
      : { data: [] as { id: string; member_id: string }[] },
  ])

  const loanToMember = Object.fromEntries(
    (loansData || []).map((l) => [l.id, l.member_id])
  )
  const advanceToMember = Object.fromEntries(
    (advancesData || []).map((a) => [a.id, a.member_id])
  )

  const perMember: Record<
    string,
    { deposits: number; loan_payments: number; advance_repayments: number }
  > = {}

  for (const d of depositsRes.data || []) {
    const cur = perMember[d.member_id] || {
      deposits: 0,
      loan_payments: 0,
      advance_repayments: 0,
    }
    cur.deposits += Number(d.amount)
    perMember[d.member_id] = cur
  }

  for (const lp of loanPaymentsRes.data || []) {
    const mid = loanToMember[lp.loan_id]
    if (!mid) continue
    const cur = perMember[mid] || {
      deposits: 0,
      loan_payments: 0,
      advance_repayments: 0,
    }
    cur.loan_payments += Number(lp.amount)
    perMember[mid] = cur
  }

  for (const ar of advanceRepaymentsRes.data || []) {
    const mid = advanceToMember[ar.advance_id]
    if (!mid) continue
    const cur = perMember[mid] || {
      deposits: 0,
      loan_payments: 0,
      advance_repayments: 0,
    }
    cur.advance_repayments += Number(ar.amount)
    perMember[mid] = cur
  }

  const memberIds = Object.keys(perMember)
  if (memberIds.length === 0) return []

  const { data: profiles } = await supabase
    .from('profiles')
    .select('id, name, member_code')
    .in('id', memberIds)

  const profileMap = Object.fromEntries(
    (profiles || []).map((p) => [p.id, p])
  )

  return memberIds
    .map((mid) => {
      const m = perMember[mid]
      return {
        member_id: mid,
        member_name: profileMap[mid]?.name ?? 'Unknown',
        member_code: profileMap[mid]?.member_code ?? null,
        deposits: m.deposits,
        loan_payments: m.loan_payments,
        advance_repayments: m.advance_repayments,
        total_collected:
          m.deposits + m.loan_payments + m.advance_repayments,
      }
    })
    .sort((a, b) => b.total_collected - a.total_collected)
}

export async function listAllMembersForAdmin(): Promise<
  {
    id: string
    member_code: string | null
    name: string
    phone: string
    email: string
    role: string
    status: string
    joining_date: string | null
    exit_date: string | null
    deposit_balance: number
  }[]
> {
  const supabase = await createClient()

  const { data: profiles, error } = await supabase
    .from('profiles')
    .select(
      'id, member_code, name, phone, email, role, status, joining_date, exit_date'
    )
    .order('member_code')

  if (error) throw new Error(error.message)
  if (!profiles || profiles.length === 0) return []

  const { data: deposits } = await supabase
    .from('deposits')
    .select('member_id, amount')
  const { data: profits } = await supabase
    .from('profit_distributions')
    .select('member_id, amount')
  const { data: expenses } = await supabase
    .from('expense_shares')
    .select('member_id, amount')
  const { data: advances } = await supabase
    .from('advances')
    .select('member_id, amount, repaid_amount')
    .eq('status', 'disbursed')

  const sumByMember = (
    rows: { member_id: string; amount: number }[] | null
  ): Record<string, number> => {
    const result: Record<string, number> = {}
    for (const r of rows || []) {
      result[r.member_id] = (result[r.member_id] || 0) + Number(r.amount)
    }
    return result
  }

  const depBy = sumByMember(deposits)
  const profitBy = sumByMember(profits)
  const expBy = sumByMember(expenses)

  const advBy: Record<string, number> = {}
  for (const a of advances || []) {
    advBy[a.member_id] =
      (advBy[a.member_id] || 0) +
      (Number(a.amount) - Number(a.repaid_amount))
  }

  return profiles.map((p) => ({
    id: p.id,
    member_code: p.member_code,
    name: p.name,
    phone: p.phone,
    email: p.email,
    role: p.role,
    status: p.status,
    joining_date: p.joining_date,
    exit_date: p.exit_date,
    deposit_balance:
      (depBy[p.id] || 0) +
      (profitBy[p.id] || 0) -
      (expBy[p.id] || 0) -
      (advBy[p.id] || 0),
  }))
}