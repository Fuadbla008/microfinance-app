import { createClient } from '@/lib/supabase/server'

export type Notice = {
  id: string
  title: string
  body: string
  priority: 'normal' | 'important' | 'urgent'
  published_by: string
  published_at: string
  expires_at: string | null
  send_sms: boolean
  created_at: string
}

export type NoticeWithMeta = Notice & {
  is_read: boolean
  read_count: number
  total_members: number
  author_name: string
}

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

export type AuditLog = {
  id: string
  entity_type: string
  entity_id: string
  member_id: string | null
  action: string
  old_data: Record<string, unknown> | null
  new_data: Record<string, unknown> | null
  actor_id: string | null
  actor_role: string | null
  reason: string | null
  created_at: string
  member_name?: string | null
  member_code?: string | null
}

export async function listNotices(
  userId: string
): Promise<NoticeWithMeta[]> {
  const supabase = await createClient()

  const { data: notices, error } = await supabase
    .from('notices')
    .select('*')
    .order('published_at', { ascending: false })
  if (error) throw new Error(error.message)
  if (!notices || notices.length === 0) return []

  const noticeIds = notices.map((n) => n.id)

  const [{ data: reads }, { data: authors }, totalCountRes] = await Promise.all([
    supabase
      .from('notice_reads')
      .select('notice_id, member_id')
      .in('notice_id', noticeIds),
    supabase
      .from('profiles')
      .select('id, name')
      .in(
        'id',
        Array.from(new Set(notices.map((n) => n.published_by)))
      ),
    supabase
      .from('profiles')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'active'),
  ])

  const readCountByNotice = new Map<string, number>()
  const myReadSet = new Set<string>()
  for (const r of reads || []) {
    readCountByNotice.set(
      r.notice_id,
      (readCountByNotice.get(r.notice_id) || 0) + 1
    )
    if (r.member_id === userId) myReadSet.add(r.notice_id)
  }

  const authorMap = Object.fromEntries(
    (authors || []).map((a) => [a.id, a.name])
  )
  const totalMembers = totalCountRes.count ?? 0

  return notices.map((n) => ({
    ...(n as Omit<Notice, 'priority'>),
    priority: n.priority as Notice['priority'],
    is_read: myReadSet.has(n.id),
    read_count: readCountByNotice.get(n.id) || 0,
    total_members: totalMembers,
    author_name: authorMap[n.published_by] || 'Unknown',
  }))
}

export async function getNoticeDetail(
  noticeId: string,
  userId: string
): Promise<NoticeWithMeta | null> {
  const supabase = await createClient()

  const { data: notice, error } = await supabase
    .from('notices')
    .select('*')
    .eq('id', noticeId)
    .maybeSingle()
  if (error || !notice) return null

  const [{ data: reads }, { data: author }, totalCountRes] = await Promise.all([
    supabase
      .from('notice_reads')
      .select('member_id')
      .eq('notice_id', noticeId),
    supabase
      .from('profiles')
      .select('name')
      .eq('id', notice.published_by)
      .maybeSingle(),
    supabase
      .from('profiles')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'active'),
  ])

  const myRead = (reads || []).some((r) => r.member_id === userId)

  return {
    ...(notice as Omit<Notice, 'priority'>),
    priority: notice.priority as Notice['priority'],
    is_read: myRead,
    read_count: (reads || []).length,
    total_members: totalCountRes.count ?? 0,
    author_name: author?.name || 'Unknown',
  }
}

export async function markNoticeReadInDb(
  noticeId: string,
  memberId: string
): Promise<void> {
  const supabase = await createClient()
  await supabase
    .from('notice_reads')
    .upsert(
      { notice_id: noticeId, member_id: memberId },
      { onConflict: 'notice_id,member_id', ignoreDuplicates: true }
    )
}

export async function listNotifications(
  userId: string,
  limit = 20
): Promise<Notification[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('notifications')
    .select('*')
    .eq('member_id', userId)
    .order('created_at', { ascending: false })
    .limit(limit)
  if (error) throw new Error(error.message)
  return (data || []) as Notification[]
}

export type AuditFilters = {
  action?: string
  entity_type?: string
  member_id?: string
}

export async function listAuditLogs(
  filters: AuditFilters
): Promise<AuditLog[]> {
  const supabase = await createClient()

  let query = supabase
    .from('audit_log')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(200)

  if (filters.action) query = query.eq('action', filters.action)
  if (filters.entity_type) query = query.eq('entity_type', filters.entity_type)
  if (filters.member_id) query = query.eq('member_id', filters.member_id)

  const { data: logs, error } = await query
  if (error) throw new Error(error.message)
  if (!logs || logs.length === 0) return []

  const memberIds = Array.from(
    new Set(
      logs
        .map((l) => l.member_id)
        .filter((m): m is string => typeof m === 'string')
    )
  )

  const { data: profiles } =
    memberIds.length > 0
      ? await supabase
          .from('profiles')
          .select('id, name, member_code')
          .in('id', memberIds)
      : { data: [] }

  const profileMap = Object.fromEntries(
    (profiles || []).map((p) => [p.id, p])
  )

  return logs.map((l) => ({
    ...(l as AuditLog),
    member_name: l.member_id ? profileMap[l.member_id]?.name ?? null : null,
    member_code: l.member_id
      ? profileMap[l.member_id]?.member_code ?? null
      : null,
  }))
}