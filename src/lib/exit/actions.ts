'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { createExitSettlementSchema } from '@/lib/validations/exit'

export type ActionResult = {
  error?: string
  success?: boolean
  id?: string
}

export async function createExitSettlementAction(
  input: unknown
): Promise<ActionResult> {
  const parsed = createExitSettlementSchema.safeParse(input)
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
    return { error: 'Only super admin can process exit' }
  }

  const { data: settlementId, error } = await supabase.rpc(
    'create_exit_settlement',
    {
      p_member_id: parsed.data.member_id,
      p_profit_given: parsed.data.profit_given,
      p_settlement_method: parsed.data.method,
      p_settlement_transaction_no: parsed.data.transaction_no ?? null,
      p_settlement_cash_code: parsed.data.cash_code ?? null,
      p_note: parsed.data.note ?? null,
    }
  )

  if (error) return { error: error.message }

  revalidatePath('/exit')
  revalidatePath('/profits')
  revalidatePath('/user-management')
  revalidatePath('/members')
  revalidatePath('/dashboard')

  return {
    success: true,
    id: typeof settlementId === 'string' ? settlementId : undefined,
  }
}