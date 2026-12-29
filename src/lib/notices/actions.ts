'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import {
  createNoticeSchema,
  updateNoticeSchema,
  deleteNoticeSchema,
} from '@/lib/validations/notice'

export type ActionResult = {
  error?: string
  success?: boolean
  id?: string
}

export async function createNoticeAction(
  input: unknown
): Promise<ActionResult> {
  const parsed = createNoticeSchema.safeParse(input)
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
    return { error: 'Only admins can create notices' }
  }

  const { data: notice, error } = await supabase
    .from('notices')
    .insert({
      title: parsed.data.title,
      body: parsed.data.body,
      priority: parsed.data.priority,
      expires_at: parsed.data.expires_at || null,
      send_sms: parsed.data.send_sms ?? false,
      published_by: user.id,
    })
    .select('id')
    .single()

  if (error) return { error: error.message }

  revalidatePath('/notices')
  revalidatePath('/dashboard')

  return { success: true, id: notice.id }
}

export async function updateNoticeAction(
  input: unknown
): Promise<ActionResult> {
  const parsed = updateNoticeSchema.safeParse(input)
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
    return { error: 'Only admins can edit notices' }
  }

  const { error } = await supabase
    .from('notices')
    .update({
      title: parsed.data.title,
      body: parsed.data.body,
      priority: parsed.data.priority,
      expires_at: parsed.data.expires_at || null,
    })
    .eq('id', parsed.data.id)

  if (error) return { error: error.message }

  revalidatePath('/notices')
  revalidatePath(`/notices/${parsed.data.id}`)
  return { success: true }
}

export async function deleteNoticeAction(
  input: unknown
): Promise<ActionResult> {
  const parsed = deleteNoticeSchema.safeParse(input)
  if (!parsed.success) return { error: 'Invalid input' }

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
    return { error: 'Only super admin can delete notices' }
  }

  const { error } = await supabase
    .from('notices')
    .delete()
    .eq('id', parsed.data.id)

  if (error) return { error: error.message }

  revalidatePath('/notices')
  return { success: true }
}

export async function markNotificationReadAction(
  notificationId: string
): Promise<ActionResult> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const { error } = await supabase
    .from('notifications')
    .update({ is_read: true })
    .eq('id', notificationId)
    .eq('member_id', user.id)

  if (error) return { error: error.message }
  return { success: true }
}

export async function markAllNotificationsReadAction(): Promise<ActionResult> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const { error } = await supabase
    .from('notifications')
    .update({ is_read: true })
    .eq('member_id', user.id)
    .eq('is_read', false)

  if (error) return { error: error.message }
  return { success: true }
}