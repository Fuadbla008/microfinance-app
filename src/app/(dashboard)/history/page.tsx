import { requireAuth } from '@/lib/auth/guards'
import {
  getBalanceBreakdown,
  listDepositTransactions,
  listAuditForMember,
  type TimelineTransaction,
} from '@/lib/deposits/queries'
import { BalanceCard } from '@/components/deposits/balance-card'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

export default async function HistoryPage() {
  const profile = await requireAuth()
  const [breakdown, transactions, audits] = await Promise.all([
    getBalanceBreakdown(profile.id),
    listDepositTransactions(profile.id),
    listAuditForMember(profile.id),
  ])

  const fmt = (n: number) =>
    `৳ ${Number(n).toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`

  const formatDateTime = (s: string) =>
    new Date(s).toLocaleString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })

  const chronological = [...transactions].reverse()
  type WithBalance = TimelineTransaction & { balance_after: number }
  const timeline: WithBalance[] = chronological
    .reduce<WithBalance[]>((acc, t) => {
      const prev = acc.length > 0 ? acc[acc.length - 1].balance_after : 0
      acc.push({ ...t, balance_after: prev + Number(t.amount) })
      return acc
    }, [])
    .reverse()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">My History</h1>
        <p className="text-muted-foreground">
          Complete transaction timeline and audit trail
        </p>
      </div>

      <BalanceCard breakdown={breakdown} />

      <Card>
        <CardHeader>
          <CardTitle>Transaction Timeline</CardTitle>
          <p className="text-sm text-muted-foreground">
            All balance-affecting transactions
          </p>
        </CardHeader>
        <CardContent>
          {timeline.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">
              No transactions yet
            </p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Balance</TableHead>
                    <TableHead>Note</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {timeline.map((t) => (
                    <TableRow key={t.id}>
                      <TableCell className="text-sm whitespace-nowrap">
                        {formatDateTime(t.created_at)}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="capitalize">
                          {t.type.replace('_', ' ')}
                        </Badge>
                      </TableCell>
                      <TableCell
                        className={
                          Number(t.amount) >= 0
                            ? 'text-green-600 font-medium'
                            : 'text-destructive font-medium'
                        }
                      >
                        {Number(t.amount) >= 0 ? '+' : ''}
                        {fmt(Math.abs(Number(t.amount)))}
                      </TableCell>
                      <TableCell className="font-medium">
                        {fmt(t.balance_after)}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground max-w-md truncate">
                        {t.note || '—'}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Audit Trail</CardTitle>
          <p className="text-sm text-muted-foreground">
            All edits and deletions on your records
          </p>
        </CardHeader>
        <CardContent>
          {audits.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">
              No changes recorded
            </p>
          ) : (
            <div className="space-y-3">
              {audits.map((a) => (
                <div
                  key={a.id}
                  className="border-l-2 border-muted pl-4 py-2 text-sm"
                >
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <Badge
                      variant={
                        a.action === 'delete' ? 'destructive' : 'secondary'
                      }
                    >
                      {a.action}
                    </Badge>
                    <span className="text-muted-foreground">
                      {a.entity_type}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      — {formatDateTime(a.created_at)}
                    </span>
                  </div>
                  {a.reason && (
                    <p className="text-sm">
                      Reason:{' '}
                      <span className="font-medium">{a.reason}</span>
                    </p>
                  )}
                  {a.actor_role && (
                    <p className="text-xs text-muted-foreground">
                      By: {a.actor_role.replace('_', ' ')}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}