import { createClient } from '@/lib/supabase/server'

export type SmsLog = {
  id: string
  to_phone: string
  member_id: string | null
  template: string | null
  payload: Record<string, unknown> | null
  status: string
  provider_response: Record<string, unknown> | null
  sent_at: string | null
  created_at: string
  member_name?: string | null
  member_code?: string | null
}

export type SmsLogFilters = {
  status?: string
  template?: string
  limit?: number
}

export async function listSmsLog(
  filters: SmsLogFilters = {}
): Promise<SmsLog[]> {
  const supabase = await createClient()
  const limit = filters.limit ?? 200

  let query = supabase
    .from('sms_log')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit)

  if (filters.status) query = query.eq('status', filters.status)
  if (filters.template) query = query.eq('template', filters.template)

  const { data, error } = await query
  if (error) throw new Error(error.message)
  if (!data || data.length === 0) return []

  const memberIds = Array.from(
    new Set(
      data
        .map((s) => s.member_id)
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

  return data.map((s) => ({
    ...(s as SmsLog),
    member_name: s.member_id ? profileMap[s.member_id]?.name ?? null : null,
    member_code: s.member_id
      ? profileMap[s.member_id]?.member_code ?? null
      : null,
  }))
}