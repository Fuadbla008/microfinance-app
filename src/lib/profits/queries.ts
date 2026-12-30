import { createClient } from '@/lib/supabase/server'
import type { Profile } from '@/lib/auth/guards'

export type ProfitEntry = {
  id: string
  amount: number
  period_type: 'monthly' | 'yearly'
  period: string
  note: string | null
  status: 'pooled' | 'distributed'
  entered_by: string
  created_at: string
  distributed_at: string | null
  distributed_by: string | null
}

export type ProfitEntryWithMeta = ProfitEntry & {
  entered_by_name: string | null
  my_share: number | null
  distribution_count: number
}

export type ProfitDistribution = {
  id: string
  member_id: string
  member_name: string
  member_code: string | null
  deposit_snapshot: number
  ratio_used: number
  amount: number
}

export type ProfitDetail = {
  entry: ProfitEntryWithMeta
  distributions: ProfitDistribution[]
  is_member_view: boolean
}

export type ProfitSummary = {
  total_pooled: number
  total_distributed: number
  entries_count: number
  my_total_profit: number
  my_entries_count: number
}

function mapEntry(row: Record<string, unknown>): ProfitEntry {
  return {
    ...(row as Omit<ProfitEntry, 'amount'>),
    amount: Number(row.amount),
  }
}

export async function listProfitEntries(
  profile: Profile
): Promise<ProfitEntryWithMeta[]> {
  const supabase = await createClient()

  const { data: entries, error } = await supabase
    .from('profit_entries')
    .select('*')
    .order('period', { ascending: false })
    .order('created_at', { ascending: false })

  if (error) throw new Error(error.message)
  if (!entries || entries.length === 0) return []

  const entryIds = entries.map((e) => e.id)

  const [{ data: distributions }, { data: authors }] = await Promise.all([
    supabase
      .from('profit_distributions')
      .select('profit_entry_id, amount, member_id')
      .in('profit_entry_id', entryIds),
    supabase
      .from('profiles')
      .select('id, name')
      .in('id', Array.from(new Set(entries.map((e) => e.entered_by)))),
  ])

  const distMap = new Map<string, { count: number; myShare: number | null }>()
  for (const d of distributions || []) {
    const current = distMap.get(d.profit_entry_id) || {
      count: 0,
      myShare: null,
    }
    current.count += 1
    if (d.member_id === profile.id) {
      current.myShare = Number(d.amount)
    }
    distMap.set(d.profit_entry_id, current)
  }

  const authorMap = Object.fromEntries(
    (authors || []).map((a) => [a.id, a.name])
  )

  return entries.map((e) => ({
    ...mapEntry(e),
    entered_by_name: authorMap[e.entered_by] || 'Unknown',
    my_share: distMap.get(e.id)?.myShare ?? null,
    distribution_count: distMap.get(e.id)?.count ?? 0,
  }))
}

export async function getProfitDetail(
  entryId: string,
  currentUserId: string
): Promise<ProfitDetail | null> {
  const supabase = await createClient()

  const { data: entryRow, error } = await supabase
    .from('profit_entries')
    .select('*')
    .eq('id', entryId)
    .maybeSingle()

  if (error || !entryRow) return null

  const [{ data: distributionRows }, { data: author }, { data: callerProfile }] =
    await Promise.all([
      supabase
        .from('profit_distributions')
        .select('id, member_id, amount, deposit_snapshot, ratio_used')
        .eq('profit_entry_id', entryId)
        .order('amount', { ascending: false }),
      supabase
        .from('profiles')
        .select('name')
        .eq('id', entryRow.entered_by)
        .maybeSingle(),
      supabase
        .from('profiles')
        .select('role')
        .eq('id', currentUserId)
        .maybeSingle(),
    ])

  const memberIds = Array.from(
    new Set((distributionRows || []).map((d) => d.member_id))
  )
  const { data: memberProfiles } =
    memberIds.length > 0
      ? await supabase
          .from('profiles')
          .select('id, name, member_code')
          .in('id', memberIds)
      : { data: [] }

  const memberMap = Object.fromEntries(
    (memberProfiles || []).map((p) => [p.id, p])
  )

  const distributions: ProfitDistribution[] = (distributionRows || []).map(
    (d) => ({
      id: d.id,
      member_id: d.member_id,
      member_name: memberMap[d.member_id]?.name ?? 'Unknown',
      member_code: memberMap[d.member_id]?.member_code ?? null,
      deposit_snapshot: Number(d.deposit_snapshot),
      ratio_used: Number(d.ratio_used),
      amount: Number(d.amount),
    })
  )

  const myShare =
    distributions.find((d) => d.member_id === currentUserId)?.amount ?? null

  return {
    entry: {
      ...mapEntry(entryRow),
      entered_by_name: author?.name ?? 'Unknown',
      my_share: myShare,
      distribution_count: distributions.length,
    },
    distributions,
    is_member_view: callerProfile?.role === 'member',
  }
}

export async function getProfitSummary(
  profile: Profile
): Promise<ProfitSummary> {
  const supabase = await createClient()

  const { data: entries } = await supabase
    .from('profit_entries')
    .select('id, amount, status')

  const total_pooled =
    (entries || [])
      .filter((e) => e.status === 'pooled')
      .reduce((s, e) => s + Number(e.amount), 0) ?? 0

  const total_distributed =
    (entries || [])
      .filter((e) => e.status === 'distributed')
      .reduce((s, e) => s + Number(e.amount), 0) ?? 0

  const entries_count = (entries || []).length

  let my_total_profit = 0
  let my_entries_count = 0

  if (profile.role === 'member') {
    const { data: myDistributions } = await supabase
      .from('profit_distributions')
      .select('amount')
      .eq('member_id', profile.id)

    my_total_profit = (myDistributions || []).reduce(
      (s, d) => s + Number(d.amount),
      0
    )
    my_entries_count = (myDistributions || []).length
  }

  return {
    total_pooled,
    total_distributed,
    entries_count,
    my_total_profit,
    my_entries_count,
  }
}