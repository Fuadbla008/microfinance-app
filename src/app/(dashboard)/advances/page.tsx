import Link from 'next/link'
import { Plus } from 'lucide-react'
import { requireAuth } from '@/lib/auth/guards'
import {
  listAdvances,
  getAdvanceCapacity,
} from '@/lib/advances/queries'
import { AdvanceTable } from '@/components/advances/advance-table'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

export default async function AdvancesPage() {
  const profile = await requireAuth()
  const advances = await listAdvances(profile)
  const isAdmin =
    profile.role === 'admin' || profile.role === 'super_admin'

  const capacity = !isAdmin ? await getAdvanceCapacity(profile.id) : 0

  const fmt = (n: number) =>
    `৳ ${Number(n).toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Advances</h1>
          <p className="text-muted-foreground">
            {isAdmin
              ? "All members' advances"
              : 'Advances taken from your deposit'}
          </p>
        </div>
        {!isAdmin && (
          <Link href="/advances/new" className={cn(buttonVariants())}>
            <Plus className="h-4 w-4 mr-1" /> Request Advance
          </Link>
        )}
      </div>

      {!isAdmin && (
        <div className="grid gap-4 md:grid-cols-2">
          <Card className="bg-primary/5 border-primary/20">
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Available for Advance
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{fmt(capacity)}</p>
              <p className="text-xs text-muted-foreground mt-1">
                90% of (deposits + profit − expenses) minus outstanding advance
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      <AdvanceTable advances={advances} currentUser={profile} />
    </div>
  )
}