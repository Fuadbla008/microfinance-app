'use client'

import { useState } from 'react'
import { Menu } from 'lucide-react'
import { signOutAction } from '@/lib/auth/actions'
import { Button } from '@/components/ui/button'
import { MobileNav } from './mobile-nav'
import { NotificationBell } from '@/components/notifications/notification-bell'
import type { Profile } from '@/lib/auth/guards'

export function Topbar({ profile }: { profile: Profile }) {
  const [open, setOpen] = useState(false)

  return (
    <header className="border-b bg-background px-4 md:px-6 py-3 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <Button
          variant="outline"
          size="icon"
          className="md:hidden"
          onClick={() => setOpen(true)}
          aria-label="Open menu"
        >
          <Menu className="h-4 w-4" />
        </Button>
        <div className="text-sm text-muted-foreground hidden md:block">
          Role:{' '}
          <span className="font-medium text-foreground capitalize">
            {profile.role.replace('_', ' ')}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <NotificationBell profile={profile} />
        <form action={signOutAction}>
          <Button type="submit" variant="outline" size="sm">
            Sign out
          </Button>
        </form>
      </div>

      <MobileNav profile={profile} open={open} onOpenChange={setOpen} />
    </header>
  )
}