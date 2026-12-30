'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { updateSettingsSchema } from '@/lib/validations/settings'

export type ActionResult = {
  error?: string
  success?: boolean
}

export async function updateSettingsAction(
  input: unknown
): Promise<ActionResult> {
  const parsed = updateSettingsSchema.safeParse(input)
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
  if (profile.role !== 'super_admin') {
    return { error: 'Only super admin can update settings' }
  }

  const { error } = await supabase
    .from('somity_settings')
    .update({
      somity_name: parsed.data.somity_name,
      currency: parsed.data.currency,
      loan_interest_rate: parsed.data.loan_interest_rate,
      loan_interest_type: parsed.data.loan_interest_type,
      late_fine_amount: parsed.data.late_fine_amount,
      advance_max_percent: parsed.data.advance_max_percent,
      emi_day: parsed.data.emi_day,
    })
    .eq('id', 1)

  if (error) return { error: error.message }

  revalidatePath('/settings')
  return { success: true }
}