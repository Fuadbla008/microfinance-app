export const instant = false

import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { requireAdmin } from '@/lib/auth/guards'
import { getProfitDetail } from '@/lib/profits/queries'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

export default async function ProfitDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const profile = await requireAdmin()
  const { id } = await params
  const detail = await getProfitDetail(id, profile.id)
  if (!detail) notFound()

  const { entry, distributions } = detail

  const fmt = (n: number) =>
    `৳ ${Number(n).toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`

  const formatDate = (s: string | null) =>
    s
      ? new Date(s).toLocaleDateString('en-GB', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        })
      : '—'

  const totalDistributed = distributions.reduce((s, d) => s + d.amount, 0)

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/profits"
          className={cn(buttonVariants({ variant: 'outline', size: 'sm' }))}
        >
          <ArrowLeft className="h-4 w-4 mr-1" /> Back to Profit
        </Link>
      </div>

      <div>
        <div className="flex items-center gap-2 mb-2 flex-wrap">
          <h1 className="text-3xl font-bold">Profit — {entry.period}</h1>
          <Badge
            variant={entry.status === 'distributed' ? 'default' : 'secondary'}
            className="capitalize"
          >
            {entry.status}
          </Badge>
        </div>
        <p className="text-muted-foreground">
          {entry.note || 'No note'}
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Pool Amount
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{fmt(entry.amount)}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Distributed
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              {entry.status === 'distributed' ? fmt(totalDistributed) : '—'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Recipients
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{distributions.length}</p>
          </CardContent>
        </Card>
      </div>

      <div className="text-sm text-muted-foreground">
        Entered by {entry.entered_by_name} on {formatDate(entry.created_at)}
        {entry.distributed_at && (
          <> — Distributed on {formatDate(entry.distributed_at)}</>
        )}
      </div>

      {entry.status === 'pooled' && (
        <div className="bg-orange-50 border border-orange-200 rounded-md p-3 text-sm">
          <p className="font-medium text-orange-900">Not distributed yet</p>
          <p className="text-orange-800 mt-1">
            Super Admin can distribute this pool from the Profit list page.
          </p>
        </div>
      )}

      {distributions.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Distribution Breakdown</CardTitle>
            <p className="text-sm text-muted-foreground">
              Weighted by deposit balance at distribution time
            </p>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Member Code</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Deposit Balance</TableHead>
                    <TableHead>Ratio</TableHead>
                    <TableHead>Profit Share</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {distributions.map((d) => (
                    <TableRow
                      key={d.id}
                      className={d.member_id === profile.id ? 'bg-primary/5' : ''}
                    >
                      <TableCell className="font-mono text-sm">
                        {d.member_code || '—'}
                      </TableCell>
                      <TableCell>
                        {d.member_name}
                        {d.member_id === profile.id && (
                          <Badge variant="secondary" className="ml-2 text-xs">
                            You
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell>{fmt(d.deposit_snapshot)}</TableCell>
                      <TableCell className="text-sm">
                        {(d.ratio_used * 100).toFixed(2)}%
                      </TableCell>
                      <TableCell className="font-medium text-green-600">
                        + {fmt(d.amount)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}