'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { Profile } from '@/lib/auth/guards'

export function SidebarNav({
  profile,
  onNavigate,
}: {
  profile: Profile
  onNavigate?: () => void
}) {
  const pathname = usePathname()
  const isAdmin = profile.role === 'admin' || profile.role === 'super_admin'
  const isSuperAdmin = profile.role === 'super_admin'

  return (
    <nav className="flex flex-col space-y-1">
      <SectionLabel>MENU</SectionLabel>
      <NavLink href="/dashboard" active={pathname === '/dashboard'} onNavigate={onNavigate}>
        Dashboard
      </NavLink>
      <NavLink href="/deposits" active={pathname.startsWith('/deposits')} onNavigate={onNavigate}>
        Deposits
      </NavLink>
      <NavLink href="/loans" active={pathname.startsWith('/loans')} onNavigate={onNavigate}>
        Loans
      </NavLink>
      <NavLink href="/advances" active={pathname.startsWith('/advances')} onNavigate={onNavigate}>
        Advances
      </NavLink>
      <NavLink href="/history" active={pathname.startsWith('/history')} onNavigate={onNavigate}>
        My History
      </NavLink>
      <NavLink href="/notices" active={pathname.startsWith('/notices')} onNavigate={onNavigate}>
        Notices
      </NavLink>
      <NavLink href="/my-profits" active={pathname.startsWith('/my-profits')} onNavigate={onNavigate}>
        My Profit
      </NavLink>
      <NavLink href="/notifications" active={pathname.startsWith('/notifications')} onNavigate={onNavigate}>
        Notifications
      </NavLink>

      {isAdmin && (
        <>
          <SectionLabel>ADMIN</SectionLabel>
          <NavLink href="/members" active={pathname.startsWith('/members')} onNavigate={onNavigate}>
            Members
          </NavLink>
          <NavLink href="/expenses" active={pathname.startsWith('/expenses')} onNavigate={onNavigate}>
            Expenses
          </NavLink>
          <NavLink href="/profits" active={pathname.startsWith('/profits')} onNavigate={onNavigate}>
            Profit
          </NavLink>
          <NavLink href="/approvals" active={pathname.startsWith('/approvals')} onNavigate={onNavigate}>
            Approvals
          </NavLink>
          <NavLink href="/reports" active={pathname.startsWith('/reports')} onNavigate={onNavigate}>
            Reports
          </NavLink>
          <NavLink href="/audit-log" active={pathname.startsWith('/audit-log')} onNavigate={onNavigate}>
            Audit Log
          </NavLink>
          <NavLink href="/sms-log" active={pathname.startsWith('/sms-log')} onNavigate={onNavigate}>
            SMS Log
          </NavLink>
        </>
      )}

      {isSuperAdmin && (
        <>
          <SectionLabel>SUPER ADMIN</SectionLabel>
          <NavLink
            href="/user-management"
            active={pathname.startsWith('/user-management')}
            onNavigate={onNavigate}
          >
            User Management
          </NavLink>
          <NavLink href="/settings" active={pathname.startsWith('/settings')} onNavigate={onNavigate}>
            Settings
          </NavLink>
          <NavLink href="/exit" active={pathname.startsWith('/exit')} onNavigate={onNavigate}>
            Exit Members
          </NavLink>
        </>
      )}
    </nav>
  )
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-xs text-muted-foreground uppercase tracking-wide mt-4 mb-1 px-3 first:mt-0">
      {children}
    </p>
  )
}

function NavLink({
  href,
  active,
  onNavigate,
  children,
}: {
  href: string
  active: boolean
  onNavigate?: () => void
  children: React.ReactNode
}) {
  return (
    <Link
      href={href}
      onClick={onNavigate}
      className={`block px-3 py-2 rounded-md text-sm transition-colors ${
        active ? 'bg-muted font-medium' : 'hover:bg-muted/50'
      }`}
    >
      {children}
    </Link>
  )
}