// src/lib/notifications/queries.server.ts
import 'server-only'

import { createClient } from '@/lib/supabase/server'
import type { Notification } from './types'

export async function getNotifications(): Promise<Notification[]> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return []

  const { data, error } = await supabase
    .from('notifications')
    .select('*')
    .eq('member_id', user.id)
    .order('created_at', { ascending: false })

  if (error) {
    throw new Error(`Failed to fetch notifications: ${error.message}`)
  }

  return (data ?? []) as Notification[]
}
