'use client'

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { SidebarNav } from './sidebar-nav'
import type { Profile } from '@/lib/auth/guards'

export function MobileNav({
  profile,
  open,
  onOpenChange,
}: {
  profile: Profile
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="left" className="w-72 p-0 overflow-y-auto">
        <SheetHeader className="p-4 border-b text-left">
          <SheetTitle className="text-left">Somity Manager</SheetTitle>
          <p className="text-xs text-muted-foreground font-mono">
            {profile.member_code}
          </p>
        </SheetHeader>
        <div className="p-4">
          <SidebarNav profile={profile} onNavigate={() => onOpenChange(false)} />
        </div>
      </SheetContent>
    </Sheet>
  )
}