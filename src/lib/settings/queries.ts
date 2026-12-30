import { createClient } from '@/lib/supabase/server'

export type Settings = {
  id: number
  somity_name: string
  currency: string
  loan_interest_rate: number
  loan_interest_type: 'flat' | 'reducing'
  late_fine_amount: number
  advance_max_percent: number
  emi_day: number
  created_at: string
  updated_at: string
}

export async function getSettings(): Promise<Settings> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('somity_settings')
    .select('*')
    .eq('id', 1)
    .single()

  if (error) throw new Error(error.message)

  return {
    ...(data as Omit<Settings, 'loan_interest_rate' | 'late_fine_amount' | 'advance_max_percent'>),
    loan_interest_rate: Number(data.loan_interest_rate),
    late_fine_amount: Number(data.late_fine_amount),
    advance_max_percent: Number(data.advance_max_percent),
  }
}