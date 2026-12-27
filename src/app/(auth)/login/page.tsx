export const dynamic = 'force-dynamic'

import Link from 'next/link'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { LoginForm } from '@/components/auth/login-form'

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ reason?: string }>
}) {
  const params = await searchParams
  const noProfile = params.reason === 'no-profile'

  return (
    <Card>
      <CardHeader>
        <CardTitle>Sign In</CardTitle>
        <CardDescription>Sign in to your Somity Manager account</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {noProfile && (
          <p className="text-sm bg-destructive/10 text-destructive p-3 rounded">
            Your account setup is incomplete. Please contact the Super Admin.
          </p>
        )}
        <LoginForm />
      </CardContent>
      <CardFooter>
        <p className="text-sm text-muted-foreground">
          Don&apos;t have an account?{' '}
          <Link href="/signup" className="text-primary hover:underline">
            Sign up
          </Link>
        </p>
      </CardFooter>
    </Card>
  )
}