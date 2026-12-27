import Link from 'next/link'
import type { Profile } from '@/lib/auth/guards'

export function Sidebar({ profile }: { profile: Profile }) {
  const isAdmin = profile.role === 'admin' || profile.role === 'super_admin'
  const isSuperAdmin = profile.role === 'super_admin'

  return (
    <aside className="w-64 border-r bg-background p-4 hidden md:flex md:flex-col min-h-screen">
      <div className="mb-6">
        <h1 className="text-xl font-bold">Somity Manager</h1>
        <p className="text-sm text-muted-foreground mt-1">{profile.name}</p>
        <p className="text-xs text-muted-foreground font-mono">
          {profile.member_code}
        </p>
      </div>

      <nav className="flex-1 space-y-1">
        <NavLink href="/dashboard">Dashboard</NavLink>
        <NavLink href="/deposits">Deposits</NavLink>
        <NavLink href="/loans">Loans</NavLink>
        <NavLink href="/advances">Advances</NavLink>
        <NavLink href="/history">My History</NavLink>
        <NavLink href="/notices">Notices</NavLink>

        {isAdmin && (
          <>
            <p className="text-xs text-muted-foreground mt-4 mb-2 px-3">
              ADMIN
            </p>
            <NavLink href="/members">Members</NavLink>
            <NavLink href="/expenses">Expenses</NavLink>
            <NavLink href="/profits">Profit</NavLink>
            <NavLink href="/approvals">Approvals</NavLink>
            <NavLink href="/reports">Reports</NavLink>
          </>
        )}

        {isSuperAdmin && (
          <>
            <p className="text-xs text-muted-foreground mt-4 mb-2 px-3">
              SUPER ADMIN
            </p>
            <NavLink href="/user-management">User Management</NavLink>
            <NavLink href="/settings">Settings</NavLink>
            <NavLink href="/exit">Exit Members</NavLink>
          </>
        )}
      </nav>
    </aside>
  )
}

function NavLink({
  href,
  children,
}: {
  href: string
  children: React.ReactNode
}) {
  return (
    <Link
      href={href}
      className="block px-3 py-2 rounded-md text-sm hover:bg-muted transition-colors"
    >
      {children}
    </Link>
  )
}