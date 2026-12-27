'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export type ActionResult = {
  error?: string
  success?: boolean
}

// ---------- Sign out ----------
export async function signOutAction(): Promise<void> {
  const supabase = await createClient()
  await supabase.auth.signOut()
  revalidatePath('/', 'layout')
  redirect('/login')
}

// ---------- Approve user (super admin only) ----------
export async function approveUserAction(
  userId: string,
  role: 'member' | 'admin'
): Promise<ActionResult> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const { data: callerProfile } = await supabase
    .from('profiles')
    .select('role, status')
    .eq('id', user.id)
    .maybeSingle()

  if (
    !callerProfile ||
    callerProfile.role !== 'super_admin' ||
    callerProfile.status !== 'active'
  ) {
    return { error: 'Only super admin can approve users' }
  }

  const { error } = await supabase
    .from('profiles')
    .update({
      status: 'active',
      role,
      approved_by: user.id,
      approved_at: new Date().toISOString(),
    })
    .eq('id', userId)

  if (error) return { error: error.message }

  revalidatePath('/user-management')
  return { success: true }
}

// ---------- Reject user (super admin only) ----------
export async function rejectUserAction(
  userId: string,
  reason?: string
): Promise<ActionResult> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const { data: callerProfile } = await supabase
    .from('profiles')
    .select('role, status')
    .eq('id', user.id)
    .maybeSingle()

  if (
    !callerProfile ||
    callerProfile.role !== 'super_admin' ||
    callerProfile.status !== 'active'
  ) {
    return { error: 'Only super admin can reject users' }
  }

  if (userId === user.id) return { error: 'Cannot reject yourself' }

  const { error } = await supabase
    .from('profiles')
    .update({
      status: 'rejected',
      rejection_reason: reason || null,
    })
    .eq('id', userId)

  if (error) return { error: error.message }

  revalidatePath('/user-management')
  return { success: true }
}

// ---------- Update role (super admin only) ----------
export async function updateUserRoleAction(
  userId: string,
  role: 'member' | 'admin'
): Promise<ActionResult> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const { data: callerProfile } = await supabase
    .from('profiles')
    .select('role, status')
    .eq('id', user.id)
    .maybeSingle()

  if (
    !callerProfile ||
    callerProfile.role !== 'super_admin' ||
    callerProfile.status !== 'active'
  ) {
    return { error: 'Only super admin can change roles' }
  }

  if (userId === user.id) return { error: 'Cannot change your own role' }

  const { data: targetProfile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', userId)
    .maybeSingle()

  if (!targetProfile) return { error: 'User not found' }
  if (targetProfile.role === 'super_admin')
    return { error: 'Cannot modify super admin' }

  const { error } = await supabase
    .from('profiles')
    .update({ role })
    .eq('id', userId)

  if (error) return { error: error.message }

  revalidatePath('/user-management')
  return { success: true }
}