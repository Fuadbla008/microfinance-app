import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { signOutAction } from '@/lib/auth/actions'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'

export default async function PendingPage() {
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

  if (!profile) redirect('/login')
  if (profile.status === 'active') redirect('/dashboard')

  if (profile.status === 'rejected') {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Account Rejected</CardTitle>
          <CardDescription>
            Your account has been rejected by the Super Admin
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {profile.rejection_reason && (
            <p className="text-sm text-muted-foreground">
              Reason: {profile.rejection_reason}
            </p>
          )}
          <p className="text-sm">
            Contact the Super Admin for more information.
          </p>
          <form action={signOutAction}>
            <Button type="submit" variant="outline" className="w-full">
              Sign out
            </Button>
          </form>
        </CardContent>
      </Card>
    )
  }

  if (profile.status === 'exited') {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Account Closed</CardTitle>
          <CardDescription>This account has been exited</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm">
            Your membership has been closed. Contact the Super Admin if you
            believe this is a mistake.
          </p>
          <form action={signOutAction}>
            <Button type="submit" variant="outline" className="w-full">
              Sign out
            </Button>
          </form>
        </CardContent>
      </Card>
    )
  }

  // pending
  return (
    <Card>
      <CardHeader>
        <CardTitle>Pending Approval</CardTitle>
        <CardDescription>
          Your account is waiting for approval
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground">
          Welcome, <strong>{profile.name}</strong>! Your account has been created
          and is awaiting approval by the Super Admin. You will be able to
          access the dashboard once approved.
        </p>
        <form action={signOutAction}>
          <Button type="submit" variant="outline" className="w-full">
            Sign out
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}