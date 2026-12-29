'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { createExpenseSchema } from '@/lib/validations/expense'

export type CreateExpenseResult = {
  error?: string
  success?: boolean
  id?: string
}

export async function createExpenseAction(
  input: unknown
): Promise<CreateExpenseResult> {
  const parsed = createExpenseSchema.safeParse(input)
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

  if (!profile || profile.status !== 'active') {
    return { error: 'Account not active' }
  }
  if (profile.role !== 'admin' && profile.role !== 'super_admin') {
    return { error: 'Only admins can add expenses' }
  }

  const { data: expense, error } = await supabase
    .from('expenses')
    .insert({
      amount: parsed.data.amount,
      category: parsed.data.category,
      reason: parsed.data.reason,
      expense_date: parsed.data.expense_date,
      entered_by: user.id,
    })
    .select('id')
    .single()

  if (error) return { error: error.message }

  revalidatePath('/expenses')
  revalidatePath('/history')
  revalidatePath('/dashboard')
  revalidatePath('/deposits')

  return { success: true, id: expense.id }
}