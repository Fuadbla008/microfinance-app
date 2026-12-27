import { SidebarNav } from './sidebar-nav'
import type { Profile } from '@/lib/auth/guards'

export function Sidebar({ profile }: { profile: Profile }) {
  return (
    <aside className="w-64 border-r bg-background p-4 hidden md:flex md:flex-col min-h-screen">
      <div className="mb-6">
        <h1 className="text-lg font-bold">Somity Manager</h1>
        <p className="text-sm text-muted-foreground mt-1">{profile.name}</p>
        <p className="text-xs text-muted-foreground font-mono">
          {profile.member_code}
        </p>
      </div>
      <div className="flex-1 overflow-y-auto">
        <SidebarNav profile={profile} />
      </div>
    </aside>
  )
}