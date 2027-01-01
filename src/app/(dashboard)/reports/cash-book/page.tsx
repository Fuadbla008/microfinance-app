import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { requireAdmin } from '@/lib/auth/guards'
import { getCashBook } from '@/lib/reports/queries'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

export default async function CashBookPage() {
  await requireAdmin()
  const entries = await getCashBook(200)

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

  const totalCredit = entries
    .filter((e) => e.amount >= 0)
    .reduce((s, e) => s + e.amount, 0)

  const totalDebit = entries
    .filter((e) => e.amount < 0)
    .reduce((s, e) => s + Math.abs(e.amount), 0)

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/reports"
          className={cn(buttonVariants({ variant: 'outline', size: 'sm' }))}
        >
          <ArrowLeft className="h-4 w-4 mr-1" /> Back to Reports
        </Link>
      </div>

      <div>
        <h1 className="text-3xl font-bold">Cash Book</h1>
        <p className="text-muted-foreground">
          Last {entries.length} transactions with running balance
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="border rounded-lg p-4">
          <p className="text-xs text-muted-foreground uppercase">Total Credit</p>
          <p className="text-2xl font-bold text-green-600">
            {fmt(totalCredit)}
          </p>
        </div>
        <div className="border rounded-lg p-4">
          <p className="text-xs text-muted-foreground uppercase">Total Debit</p>
          <p className="text-2xl font-bold text-destructive">
            {fmt(totalDebit)}
          </p>
        </div>
        <div className="border rounded-lg p-4">
          <p className="text-xs text-muted-foreground uppercase">Net</p>
          <p
            className={`text-2xl font-bold ${
              totalCredit - totalDebit >= 0
                ? 'text-green-600'
                : 'text-destructive'
            }`}
          >
            {fmt(totalCredit - totalDebit)}
          </p>
        </div>
      </div>

      {entries.length === 0 ? (
        <div className="border-2 border-dashed rounded-lg p-12 text-center">
          <p className="text-muted-foreground">No transactions yet</p>
        </div>
      ) : (
        <div className="border rounded-lg overflow-hidden overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Member</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Balance</TableHead>
                <TableHead>Note</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {entries.map((e) => (
                <TableRow key={e.id}>
                  <TableCell className="whitespace-nowrap text-xs">
                    {formatDateTime(e.created_at)}
                  </TableCell>
                  <TableCell className="text-sm">
                    {e.member_name}
                    <span className="text-xs text-muted-foreground font-mono ml-1">
                      {e.member_code}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="capitalize text-xs">
                      {e.type.replace('_', ' ')}
                    </Badge>
                  </TableCell>
                  <TableCell
                    className={`font-medium text-sm ${
                      e.amount >= 0 ? 'text-green-600' : 'text-destructive'
                    }`}
                  >
                    {e.amount >= 0 ? '+' : ''}
                    {fmt(Math.abs(e.amount))}
                  </TableCell>
                  <TableCell className="text-sm font-medium">
                    {fmt(e.balance_after)}
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground max-w-xs truncate">
                    {e.note || '—'}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  )
}