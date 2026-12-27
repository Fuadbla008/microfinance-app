import { requireSuperAdmin } from '@/lib/auth/guards'
import { createClient } from '@/lib/supabase/server'
import { UserManagementTable } from './user-management-table'
import type { Profile } from '@/lib/auth/guards'

export default async function UserManagementPage() {
  await requireSuperAdmin()

  const supabase = await createClient()
  const { data: profiles } = await supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false })

  const pendingCount =
    profiles?.filter((p: Profile) => p.status === 'pending').length ?? 0

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">User Management</h1>
        <p className="text-muted-foreground">
          Approve pending users and manage roles
          {pendingCount > 0 && (
            <span className="ml-2 inline-flex items-center rounded-full bg-orange-100 text-orange-800 text-xs px-2 py-0.5">
              {pendingCount} pending
            </span>
          )}
        </p>
      </div>

      <UserManagementTable profiles={(profiles as Profile[]) || []} />
    </div>
  )
}