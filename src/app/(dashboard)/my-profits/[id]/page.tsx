export const instant = false

import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { requireAuth } from '@/lib/auth/guards'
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

export default async function MyProfitDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const profile = await requireAuth()
  const { id } = await params
  const detail = await getProfitDetail(id, profile.id)
  if (!detail) notFound()

  const { entry } = detail
  const myShare = entry.my_share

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

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/my-profits"
          className={cn(buttonVariants({ variant: 'outline', size: 'sm' }))}
        >
          <ArrowLeft className="h-4 w-4 mr-1" /> Back to My Profit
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
        <p className="text-muted-foreground">{entry.note || 'No note'}</p>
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
              Recipients
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              {entry.distribution_count}
            </p>
          </CardContent>
        </Card>

        <Card className="bg-primary/5 border-primary/20">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Your Share
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-green-600">
              {myShare != null ? `+ ${fmt(myShare)}` : '—'}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="text-sm text-muted-foreground">
        Distributed on {formatDate(entry.distributed_at)}
      </div>
    </div>
  )
}