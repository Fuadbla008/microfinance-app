// src/lib/notifications/queries.client.ts
'use client'

import { createClient } from '@/lib/supabase/client'
import type { Notification } from './types'

export async function getNotificationsClient(): Promise<Notification[]> {
  const supabase = createClient()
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
