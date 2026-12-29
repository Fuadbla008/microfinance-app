import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { requireAuth } from '@/lib/auth/guards'
import { getLoanDetail } from '@/lib/loans/queries'
import { LoanDetailActions } from '@/components/loans/loan-detail-actions'
import { ScheduleTable } from '@/components/loans/schedule-table'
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

export default async function LoanDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const profile = await requireAuth()
  const { id } = await params
  const detail = await getLoanDetail(id)
  if (!detail) notFound()

  const { loan, schedule, payments } = detail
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
    s: typeof loan.status
  ): 'default' | 'secondary' | 'destructive' | 'outline' => {
    if (s === 'requested') return 'secondary'
    if (s === 'approved') return 'default'
    if (s === 'rejected') return 'destructive'
    if (s === 'disbursed' || s === 'active') return 'default'
    return 'outline'
  }

  const totalPaid = schedule.reduce((s, x) => s + x.paid_amount, 0)
  const totalSchedule = schedule.reduce((s, x) => s + x.total_amount, 0)
  const totalOutstanding = totalSchedule - totalPaid

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Link
          href="/loans"
          className={cn(buttonVariants({ variant: 'outline', size: 'sm' }))}
        >
          <ArrowLeft className="h-4 w-4 mr-1" /> Back to Loans
        </Link>
        <LoanDetailActions loan={loan} isAdmin={isAdmin} />
      </div>

      <div>
        <div className="flex items-center gap-2 mb-2 flex-wrap">
          <h1 className="text-3xl font-bold">{fmt(loan.amount)} Loan</h1>
          <Badge variant={statusVariant(loan.status)} className="capitalize">
            {loan.status}
          </Badge>
        </div>
        <p className="text-muted-foreground">{loan.purpose}</p>
        {isAdmin && (
          <p className="text-sm text-muted-foreground mt-1">
            Member: <strong>{loan.member_name}</strong>{' '}
            <span className="font-mono">({loan.member_code})</span>
          </p>
        )}
      </div>

      {loan.status === 'rejected' && loan.rejection_reason && (
        <div className="bg-destructive/10 text-destructive p-3 rounded text-sm">
          <strong>Rejected:</strong> {loan.rejection_reason}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Requested
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xl font-bold">{formatDate(loan.requested_at)}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Disbursed
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xl font-bold">{formatDate(loan.disbursed_at)}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Outstanding
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xl font-bold">{fmt(totalOutstanding)}</p>
          </CardContent>
        </Card>
      </div>

      {loan.emi_locked && (
        <Card>
          <CardHeader>
            <CardTitle>EMI Details</CardTitle>
            <p className="text-sm text-muted-foreground">
              {loan.interest_type} interest · {loan.interest_rate}% ·{' '}
              {loan.duration_months} months · {loan.emi_frequency}
            </p>
          </CardHeader>
          <CardContent className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <p className="text-xs text-muted-foreground">EMI Amount</p>
              <p className="font-semibold">
                {loan.emi_amount ? fmt(loan.emi_amount) : '—'}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Start Date</p>
              <p className="font-semibold">{formatDate(loan.start_date)}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Total Paid</p>
              <p className="font-semibold text-green-600">{fmt(totalPaid)}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Total Schedule</p>
              <p className="font-semibold">{fmt(totalSchedule)}</p>
            </div>
          </CardContent>
        </Card>
      )}

      {loan.status === 'disbursed' && loan.emi_locked && (
        <Card>
          <CardHeader>
            <CardTitle>EMI Schedule</CardTitle>
            <p className="text-sm text-muted-foreground">
              {isAdmin
                ? 'Click Pay to record a payment for any installment'
                : 'Your upcoming and past installments'}
            </p>
          </CardHeader>
          <CardContent>
            <ScheduleTable
              loanId={loan.id}
              schedule={schedule}
              canPay={isAdmin}
            />
          </CardContent>
        </Card>
      )}

      {loan.emi_locked && loan.status !== 'disbursed' && (
        <Card>
          <CardHeader>
            <CardTitle>EMI Schedule (preview)</CardTitle>
            <p className="text-sm text-muted-foreground">
              Disburse to activate payments
            </p>
          </CardHeader>
          <CardContent>
            <ScheduleTable
              loanId={loan.id}
              schedule={schedule}
              canPay={false}
            />
          </CardContent>
        </Card>
      )}

      {loan.status === 'closed' && (
        <Card>
          <CardHeader>
            <CardTitle>Loan Closed</CardTitle>
            <p className="text-sm text-muted-foreground">
              Closed on {formatDate(loan.closed_at)}
            </p>
          </CardHeader>
        </Card>
      )}

      {payments.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Payment History</CardTitle>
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
                  {payments.map((p) => (
                    <TableRow key={p.id}>
                      <TableCell className="whitespace-nowrap text-sm">
                        {formatDate(p.payment_date)}
                      </TableCell>
                      <TableCell className="font-medium">
                        {fmt(p.amount)}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="capitalize">
                          {p.method}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {p.method === 'cash'
                          ? p.cash_code || '—'
                          : p.transaction_no || '—'}
                      </TableCell>
                      <TableCell className="text-sm max-w-xs truncate">
                        {p.note || '—'}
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