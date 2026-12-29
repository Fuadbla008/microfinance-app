'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import {
  createProfitSchema,
  distributeProfitSchema,
  deleteProfitSchema,
} from '@/lib/validations/profit'

export type ActionResult = {
  error?: string
  success?: boolean
  id?: string
}

async function requireAdminCaller(): Promise<
  { userId: string; role: string } | { error: string }
> {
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
    return { error: 'Admin access required' }
  }
  return { userId: user.id, role: profile.role }
}

// ---------- Admin: create profit entry ----------
export async function createProfitEntryAction(
  input: unknown
): Promise<ActionResult> {
  const parsed = createProfitSchema.safeParse(input)
  if (!parsed.success) {
    return {
      error:
        Object.values(parsed.error.flatten().fieldErrors).flat()[0] ||
        'Invalid input',
    }
  }

  const check = await requireAdminCaller()
  if ('error' in check) return { error: check.error }

  const supabase = await createClient()
  const { data: entry, error } = await supabase
    .from('profit_entries')
    .insert({
      amount: parsed.data.amount,
      period_type: parsed.data.period_type,
      period: parsed.data.period,
      note: parsed.data.note || null,
      entered_by: check.userId,
      status: 'pooled',
    })
    .select('id')
    .single()

  if (error) return { error: error.message }

  revalidatePath('/profits')
  return { success: true, id: entry.id }
}

// ---------- Super Admin: distribute profit ----------
export async function distributeProfitAction(
  input: unknown
): Promise<ActionResult> {
  const parsed = distributeProfitSchema.safeParse(input)
  if (!parsed.success) return { error: 'Invalid input' }

  const check = await requireAdminCaller()
  if ('error' in check) return { error: check.error }
  if (check.role !== 'super_admin') {
    return { error: 'Only super admin can distribute profit' }
  }

  const supabase = await createClient()
  const { error } = await supabase.rpc('distribute_profit', {
    p_profit_entry_id: parsed.data.id,
  })

  if (error) return { error: error.message }

  revalidatePath('/profits')
  revalidatePath(`/profits/${parsed.data.id}`)
  revalidatePath('/history')
  revalidatePath('/deposits')
  revalidatePath('/dashboard')
  return { success: true }
}

// ---------- Super Admin: delete pooled entry ----------
export async function deleteProfitEntryAction(
  input: unknown
): Promise<ActionResult> {
  const parsed = deleteProfitSchema.safeParse(input)
  if (!parsed.success) {
    return {
      error:
        Object.values(parsed.error.flatten().fieldErrors).flat()[0] ||
        'Invalid input',
    }
  }

  const check = await requireAdminCaller()
  if ('error' in check) return { error: check.error }
  if (check.role !== 'super_admin') {
    return { error: 'Only super admin can delete profit entries' }
  }

  const supabase = await createClient()

  const { data: entry } = await supabase
    .from('profit_entries')
    .select('status')
    .eq('id', parsed.data.id)
    .maybeSingle()

  if (!entry) return { error: 'Profit entry not found' }
  if (entry.status === 'distributed') {
    return { error: 'Cannot delete a distributed profit entry' }
  }

  const { error } = await supabase
    .from('profit_entries')
    .delete()
    .eq('id', parsed.data.id)

  if (error) return { error: error.message }

  revalidatePath('/profits')
  return { success: true }
}