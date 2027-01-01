import { createClient } from '@/lib/supabase/server'
import type { Profile } from '@/lib/auth/guards'

export type Notification = {
  id: string
  member_id: string
  title: string
  body: string | null
  type: string | null
  ref_table: string | null
  ref_id: string | null
  is_read: boolean
  created_at: string
}

export function buildNotificationHref(
  n: Notification,
  role: Profile['role']
): string | null {
  if (!n.ref_table || !n.ref_id) return null
  switch (n.ref_table) {
    case 'notices':
      return `/notices/${n.ref_id}`
    case 'loans':
      return `/loans/${n.ref_id}`
    case 'advances':
      return `/advances/${n.ref_id}`
    case 'deposits':
      return `/deposits`
    case 'profit_entries':
      return role === 'member'
        ? `/my-profits/${n.ref_id}`
        : `/profits/${n.ref_id}`
    case 'exit_settlements':
      return role === 'super_admin' ? `/exit` : null
    default:
      return null
  }
}

export async function listNotificationsPaginated(
  userId: string,
  opts: { limit?: number; offset?: number; onlyUnread?: boolean } = {}
): Promise<{ notifications: Notification[]; total: number }> {
  const supabase = await createClient()
  const limit = opts.limit ?? 20
  const offset = opts.offset ?? 0

  let query = supabase
    .from('notifications')
    .select('*', { count: 'exact' })
    .eq('member_id', userId)
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1)

  if (opts.onlyUnread) {
    query = query.eq('is_read', false)
  }

  const { data, count, error } = await query
  if (error) throw new Error(error.message)

  return {
    notifications: (data || []) as Notification[],
    total: count ?? 0,
  }
}