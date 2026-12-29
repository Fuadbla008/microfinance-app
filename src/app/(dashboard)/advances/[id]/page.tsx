import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { requireAuth } from '@/lib/auth/guards'
import { getAdvanceDetail } from '@/lib/advances/queries'
import { AdvanceDetailActions } from '@/components/advances/advance-detail-actions'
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

export default async function AdvanceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const profile = await requireAuth()
  const { id } = await params
  const detail = await getAdvanceDetail(id)
  if (!detail) notFound()

  const { advance, repayments } = detail
  const isAdmin =
    profile.role === 'admin' || profile.role === 'super_admin'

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

  const statusVariant = (
    s: typeof advance.status
  ): 'default' | 'secondary' | 'destructive' | 'outline' => {
    if (s === 'requested') return 'secondary'
    if (s === 'approved') return 'default'
    if (s === 'rejected') return 'destructive'
    if (s === 'disbursed') return 'default'
    return 'outline'
  }

  const outstanding = advance.amount - advance.repaid_amount

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Link
          href="/advances"
          className={cn(buttonVariants({ variant: 'outline', size: 'sm' }))}
        >
          <ArrowLeft className="h-4 w-4 mr-1" /> Back to Advances
        </Link>
        <AdvanceDetailActions advance={advance} isAdmin={isAdmin} />
      </div>

      <div>
        <div className="flex items-center gap-2 mb-2 flex-wrap">
          <h1 className="text-3xl font-bold">{fmt(advance.amount)} Advance</h1>
          <Badge variant={statusVariant(advance.status)} className="capitalize">
            {advance.status}
          </Badge>
        </div>
        <p className="text-muted-foreground">{advance.reason}</p>
        {isAdmin && (
          <p className="text-sm text-muted-foreground mt-1">
            Member: <strong>{advance.member_name}</strong>{' '}
            <span className="font-mono">({advance.member_code})</span>
          </p>
        )}
      </div>

      {advance.status === 'rejected' && advance.rejection_reason && (
        <div className="bg-destructive/10 text-destructive p-3 rounded text-sm">
          <strong>Rejected:</strong> {advance.rejection_reason}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Amount
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xl font-bold">{fmt(advance.amount)}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Repaid
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xl font-bold text-green-600">
              {fmt(advance.repaid_amount)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Outstanding
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xl font-bold">{fmt(outstanding)}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Requested
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xl font-bold">
              {formatDate(advance.requested_at)}
            </p>
          </CardContent>
        </Card>
      </div>

      {advance.max_allowed_snapshot != null && (
        <Card>
          <CardHeader>
            <CardTitle>Capacity Snapshot</CardTitle>
            <p className="text-sm text-muted-foreground">
              Available capacity at time of request
            </p>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              {fmt(advance.max_allowed_snapshot)}
            </p>
          </CardContent>
        </Card>
      )}

      {advance.status === 'disbursed' && advance.disbursed_at && (
        <Card>
          <CardHeader>
            <CardTitle>Disbursement</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-3 text-sm">
            <div>
              <p className="text-xs text-muted-foreground">Method</p>
              <p className="font-semibold capitalize">
                {advance.disbursement_method || '—'}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Reference</p>
              <p className="font-semibold">
                {advance.disbursement_method === 'cash'
                  ? advance.disbursement_cash_code || '—'
                  : advance.disbursement_transaction_no || '—'}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Date</p>
              <p className="font-semibold">
                {formatDate(advance.disbursed_at)}
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {advance.status === 'repaid' && (
        <Card>
          <CardHeader>
            <CardTitle>Advance Repaid</CardTitle>
            <p className="text-sm text-muted-foreground">
              Fully repaid on {formatDate(advance.settled_at)}
            </p>
          </CardHeader>
        </Card>
      )}

      {repayments.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Repayment History</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Method</TableHead>
                    <TableHead>Reference</TableHead>
                    <TableHead>Note</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {repayments.map((r) => (
                    <TableRow key={r.id}>
                      <TableCell className="whitespace-nowrap text-sm">
                        {formatDate(r.payment_date)}
                      </TableCell>
                      <TableCell className="font-medium text-green-600">
                        {fmt(r.amount)}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="capitalize">
                          {r.method}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {r.method === 'cash'
                          ? r.cash_code || '—'
                          : r.transaction_no || '—'}
                      </TableCell>
                      <TableCell className="text-sm max-w-xs truncate">
                        {r.note || '—'}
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