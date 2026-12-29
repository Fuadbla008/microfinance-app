import Link from 'next/link'
import { Plus } from 'lucide-react'
import { requireAdmin } from '@/lib/auth/guards'
import {
  listProfitEntries,
  getProfitSummary,
} from '@/lib/profits/queries'
import { ProfitTable } from '@/components/profits/profit-table'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

export default async function ProfitsPage() {
  const profile = await requireAdmin()
  const [entries, summary] = await Promise.all([
    listProfitEntries(profile),
    getProfitSummary(profile),
  ])

  const isSuperAdmin = profile.role === 'super_admin'

  const fmt = (n: number) =>
    `৳ ${Number(n).toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Profit</h1>
          <p className="text-muted-foreground">
            Monthly profit entries and year-end distribution
          </p>
        </div>
        <Link href="/profits/new" className={cn(buttonVariants())}>
          <Plus className="h-4 w-4 mr-1" /> New Profit Entry
        </Link>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Pooled (awaiting distribution)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-orange-600">
              {fmt(summary.total_pooled)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Distributed
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-green-600">
              {fmt(summary.total_distributed)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Entries
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{summary.entries_count}</p>
          </CardContent>
        </Card>
      </div>

      {!isSuperAdmin && summary.total_pooled > 0 && (
        <div className="bg-muted border rounded-md p-3 text-sm">
          <p>
            <strong>Note:</strong> Super Admin can distribute the pooled profit.
            Contact them to initiate distribution.
          </p>
        </div>
      )}

      <ProfitTable entries={entries} currentUser={profile} />
    </div>
  )
}