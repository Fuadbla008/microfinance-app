import { createClient } from '@/lib/supabase/server'

export type Expense = {
  id: string
  amount: number
  category: string
  reason: string
  expense_date: string
  entered_by: string
  created_at: string
}

export type ExpenseWithMeta = Expense & {
  share_count: number
  my_share: number | null
  is_mine: boolean
}

export type ExpenseShare = {
  id: string
  member_id: string
  amount: number
  member_name: string
  member_code: string | null
  is_me: boolean
}

export async function listExpenses(
  currentUserId: string
): Promise<ExpenseWithMeta[]> {
  const supabase = await createClient()

  const { data: expenses, error } = await supabase
    .from('expenses')
    .select('*')
    .order('expense_date', { ascending: false })
    .order('created_at', { ascending: false })

  if (error) throw new Error(error.message)
  if (!expenses || expenses.length === 0) return []

  const expenseIds = expenses.map((e) => e.id)
  const { data: shares } = await supabase
    .from('expense_shares')
    .select('expense_id, member_id, amount')
    .in('expense_id', expenseIds)

  const sharesByExpense = new Map<
    string,
    { member_id: string; amount: number }[]
  >()
  for (const s of shares || []) {
    const arr = sharesByExpense.get(s.expense_id) || []
    arr.push({ member_id: s.member_id, amount: Number(s.amount) })
    sharesByExpense.set(s.expense_id, arr)
  }

  return expenses.map((e) => {
    const ss = sharesByExpense.get(e.id) || []
    const mine = ss.find((s) => s.member_id === currentUserId)
    return {
      ...(e as Omit<Expense, 'amount'>),
      amount: Number(e.amount),
      share_count: ss.length,
      my_share: mine ? mine.amount : null,
      is_mine: e.entered_by === currentUserId,
    }
  })
}

export async function getExpenseDetail(
  expenseId: string,
  currentUserId: string
): Promise<{ expense: Expense; shares: ExpenseShare[] } | null> {
  const supabase = await createClient()

  const { data: expense, error } = await supabase
    .from('expenses')
    .select('*')
    .eq('id', expenseId)
    .maybeSingle()

  if (error || !expense) return null

  const { data: shares } = await supabase
    .from('expense_shares')
    .select('id, member_id, amount')
    .eq('expense_id', expenseId)

  const memberIds = (shares || []).map((s) => s.member_id)
  const { data: profiles } =
    memberIds.length > 0
      ? await supabase
          .from('profiles')
          .select('id, name, member_code')
          .in('id', memberIds)
      : { data: [] }

  const profileMap = Object.fromEntries(
    (profiles || []).map((p) => [p.id, p])
  )

  const shareRows: ExpenseShare[] = (shares || []).map((s) => ({
    id: s.id,
    member_id: s.member_id,
    amount: Number(s.amount),
    member_name: profileMap[s.member_id]?.name ?? 'Unknown',
    member_code: profileMap[s.member_id]?.member_code ?? null,
    is_me: s.member_id === currentUserId,
  }))

  return {
    expense: { ...(expense as Omit<Expense, 'amount'>), amount: Number(expense.amount) },
    shares: shareRows.sort((a, b) =>
      (a.member_code || '').localeCompare(b.member_code || '')
    ),
  }
}