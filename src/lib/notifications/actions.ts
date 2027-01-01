'use server'

import { createClient } from '@/lib/supabase/server'

export type ActionResult = {
  error?: string
  success?: boolean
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