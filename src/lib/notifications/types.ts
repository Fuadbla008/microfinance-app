// src/lib/notifications/types.ts
export interface Notification {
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
