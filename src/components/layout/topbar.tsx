import { signOutAction } from '@/lib/auth/actions'
import { Button } from '@/components/ui/button'
import type { Profile } from '@/lib/auth/guards'

export function Topbar({ profile }: { profile: Profile }) {
  return (
    <header className="border-b bg-background px-6 py-3 flex items-center justify-between">
      <div className="text-sm text-muted-foreground">
        Role:{' '}
        <span className="font-medium text-foreground capitalize">
          {profile.role.replace('_', ' ')}
        </span>
      </div>
      <form action={signOutAction}>
        <Button type="submit" variant="outline" size="sm">
          Sign out
        </Button>
      </form>
    </header>
  )
}