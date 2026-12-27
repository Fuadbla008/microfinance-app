import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export type Profile = {
  id: string
  member_code: string | null
  name: string
  phone: string
  email: string
  role: 'super_admin' | 'admin' | 'member'
  status: 'pending' | 'active' | 'rejected' | 'exited'
  address: string | null
  nid: string | null
  photo_url: string | null
  joining_date: string | null
  exit_date: string | null
  approved_by: string | null
  approved_at: string | null
  rejection_reason: string | null
  created_at: string
  updated_at: string
}

export async function requireAuth(): Promise<Profile> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle()

  if (!profile) {
    // Profile missing — redirect to login with reason (no loop)
    redirect('/login?reason=no-profile')
  }

  if (profile.status !== 'active') {
    redirect('/pending')
  }

  return profile as Profile
}

export async function requireAdmin(): Promise<Profile> {
  const profile = await requireAuth()
  if (profile.role !== 'admin' && profile.role !== 'super_admin') {
    redirect('/dashboard')
  }
  return profile
}

export async function requireSuperAdmin(): Promise<Profile> {
  const profile = await requireAuth()
  if (profile.role !== 'super_admin') {
    redirect('/dashboard')
  }
  return profile
}