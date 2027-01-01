// src/lib/notifications/queries.ts
// Pure, client-safe helpers — no server-only APIs imported here.

import type { Profile } from '@/lib/auth/guards'
import type { Notification } from './types'

/**
 * Build the destination URL for a notification based on the record it references.
 */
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
      return '/deposits'
    case 'profit_entries':
      return role === 'member'
        ? `/my-profits/${n.ref_id}`
        : `/profits/${n.ref_id}`
    case 'exit_settlements':
      return role === 'super_admin' ? '/exit' : null
    default:
      return null
  }
}

export type { Notification }
