import Link from 'next/link'
import { requireAuth } from '@/lib/auth/guards'
import {
  getMemberDashboard,
  getAdminDashboard,
} from '@/lib/dashboard/queries'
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

export default async function DashboardPage() {
  const profile = await requireAuth()

  const fmt = (n: number) =>
    `৳ ${Number(n).toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`

  const formatDateTime = (s: string) =>
    new Date(s).toLocaleString('en-GB', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    })

  const isAdmin =
    profile.role === 'admin' || profile.role === 'super_admin'

  if (!isAdmin) {
    const data = await getMemberDashboard(profile)

    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Welcome, {profile.name}</h1>
          <p className="text-muted-foreground">
            Member Code:{' '}
            <span className="font-mono">{profile.member_code}</span>
          </p>
        </div>

        {(data.pending_loans > 0 || data.pending_advances > 0) && (
          <div className="bg-orange-50 border border-orange-200 rounded-md p-3 text-sm">
            <p className="font-medium text-orange-900">
              Pending requests
            </p>
            <p className="text-orange-800 mt-1">
              {data.pending_loans > 0 && (
                <span>
                  {data.pending_loans} loan request(s){' '}
                </span>
              )}
              {data.pending_advances > 0 && (
                <span>
                  {data.pending_advances} advance request(s)
                </span>
              )}{' '}
              awaiting admin approval.
            </p>
          </div>
        )}

        <div className="grid gap-4 md:grid-cols-3">
          <Card className="bg-primary/5 border-primary/20">
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Deposit Balance
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">
                {fmt(data.deposit_balance)}
              </p>
              <p className="text-xs text-muted-foreground mt-2">
                Available for advance: {fmt(data.advance_capacity)}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Loan Outstanding
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">
                {fmt(data.loan_outstanding)}
              </p>
              <Link
                href="/loans"
                className="text-xs text-primary hover:underline mt-2 inline-block"
              >
                View loans →
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Advance Outstanding
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">
                {fmt(data.advance_outstanding)}
              </p>
              <Link
                href="/advances"
                className="text-xs text-primary hover:underline mt-2 inline-block"
              >
                View advances →
              </Link>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Balance Breakdown</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
            <div>
              <p className="text-xs text-muted-foreground">Total Deposits</p>
              <p className="font-semibold text-green-600">
                {fmt(data.total_deposits)}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Total Profit</p>
              <p className="font-semibold text-green-600">
                {fmt(data.total_profit)}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Expense Share</p>
              <p className="font-semibold text-destructive">
                - {fmt(data.total_expense_share)}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <p className="text-sm text-muted-foreground">
              Your last {data.recent_transactions.length} transactions
            </p>
          </CardHeader>
          <CardContent>
            {data.recent_transactions.length === 0 ? (
              <p className="text-muted-foreground text-center py-6">
                No transactions yet
              </p>
            ) : (
              <div className="space-y-2">
                {data.recent_transactions.map((t) => (
                  <div
                    key={t.id}
                    className="flex items-center justify-between p-3 border rounded-md text-sm"
                  >
                    <div>
                      <Badge variant="outline" className="capitalize text-xs">
                        {t.type.replace('_', ' ')}
                      </Badge>
                      <p className="text-xs text-muted-foreground mt-1">
                        {t.note || '—'}
                      </p>
                    </div>
                    <div className="text-right">
                      <p
                        className={`font-medium ${
                          t.amount >= 0
                            ? 'text-green-600'
                            : 'text-destructive'
                        }`}
                      >
                        {t.amount >= 0 ? '+' : ''}
                        {fmt(Math.abs(t.amount))}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatDateTime(t.created_at)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <Link
              href="/history"
              className="text-sm text-primary hover:underline mt-3 inline-block"
            >
              View full history →
            </Link>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Admin dashboard
  const data = await getAdminDashboard()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">
          Somity overview — {data.total_members} active members
        </p>
      </div>

      {(data.pending_loans > 0 || data.pending_advances > 0) && (
        <div className="bg-orange-50 border border-orange-200 rounded-md p-3 flex items-center justify-between flex-wrap gap-3">
          <p className="text-sm text-orange-900">
            <strong>{data.pending_loans + data.pending_advances}</strong>{' '}
            pending approval(s) waiting
          </p>
          <Link
            href="/approvals"
            className={cn(buttonVariants({ size: 'sm' }))}
          >
            Go to Approvals
          </Link>
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Deposits
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{fmt(data.total_deposits)}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Loans Outstanding
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              {fmt(data.total_loans_outstanding)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Advances Outstanding
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              {fmt(data.total_advances_outstanding)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Expenses
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-destructive">
              - {fmt(data.total_expenses)}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Profit Distributed
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-green-600">
              {fmt(data.total_profit_distributed)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Pending Loans
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{data.pending_loans}</p>
            <Link
              href="/approvals"
              className="text-xs text-primary hover:underline"
            >
              Review →
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Pending Advances
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{data.pending_advances}</p>
            <Link
              href="/approvals"
              className="text-xs text-primary hover:underline"
            >
              Review →
            </Link>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
          <p className="text-sm text-muted-foreground">
            Latest transactions across all members
          </p>
        </CardHeader>
        <CardContent>
          {data.recent_activity.length === 0 ? (
            <p className="text-muted-foreground text-center py-6">
              No activity yet
            </p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Member</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Note</TableHead>
                    <TableHead>When</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.recent_activity.map((t) => (
                    <TableRow key={t.id}>
                      <TableCell className="text-sm">
                        {t.member_name}
                        <span className="text-xs text-muted-foreground font-mono ml-1">
                          {t.member_code}
                        </span>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="capitalize text-xs">
                          {t.type.replace('_', ' ')}
                        </Badge>
                      </TableCell>
                      <TableCell
                        className={`font-medium ${
                          t.amount >= 0
                            ? 'text-green-600'
                            : 'text-destructive'
                        }`}
                      >
                        {t.amount >= 0 ? '+' : ''}
                        {fmt(Math.abs(t.amount))}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground max-w-xs truncate">
                        {t.note || '—'}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                        {formatDateTime(t.created_at)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
          <Link
            href="/reports/cash-book"
            className="text-sm text-primary hover:underline mt-3 inline-block"
          >
            View cash book →
          </Link>
        </CardContent>
      </Card>
    </div>
  )
}