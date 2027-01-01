import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { requireAdmin } from '@/lib/auth/guards'
import { getDefaulters } from '@/lib/reports/queries'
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

export default async function DefaultersPage() {
  await requireAdmin()
  const rows = await getDefaulters()

  const fmt = (n: number) =>
    `৳ ${Number(n).toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`

  const formatDate = (s: string) =>
    new Date(s).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })

  const totalOverdue = rows.reduce((s, r) => s + r.overdue_amount, 0)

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
        <h1 className="text-3xl font-bold">Defaulters</h1>
        <p className="text-muted-foreground">
          Members with overdue loan installments
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="border rounded-lg p-4">
          <p className="text-xs text-muted-foreground uppercase">
            Defaulter Loans
          </p>
          <p className="text-2xl font-bold">{rows.length}</p>
        </div>
        <div className="border rounded-lg p-4">
          <p className="text-xs text-muted-foreground uppercase">
            Total Overdue Amount
          </p>
          <p className="text-2xl font-bold text-destructive">
            {fmt(totalOverdue)}
          </p>
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="border-2 border-dashed rounded-lg p-12 text-center">
          <p className="text-muted-foreground">
            🎉 No defaulters — all loans are current
          </p>
        </div>
      ) : (
        <div className="border rounded-lg overflow-hidden overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Member</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Loan</TableHead>
                <TableHead>Overdue Installments</TableHead>
                <TableHead>Overdue Amount</TableHead>
                <TableHead>Oldest Due</TableHead>
                <TableHead>Days Overdue</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((r) => (
                <TableRow key={r.loan_id}>
                  <TableCell className="text-sm">
                    <p className="font-medium">{r.member_name}</p>
                    <p className="text-xs text-muted-foreground font-mono">
                      {r.member_code}
                    </p>
                  </TableCell>
                  <TableCell className="text-sm font-mono">
                    {r.member_phone}
                  </TableCell>
                  <TableCell className="text-sm">{fmt(r.loan_amount)}</TableCell>
                  <TableCell>
                    <Badge variant="destructive">{r.overdue_count}</Badge>
                  </TableCell>
                  <TableCell className="font-medium text-destructive">
                    {fmt(r.overdue_amount)}
                  </TableCell>
                  <TableCell className="text-sm whitespace-nowrap">
                    {formatDate(r.oldest_overdue)}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={r.days_overdue > 30 ? 'destructive' : 'secondary'}
                    >
                      {r.days_overdue} days
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Link
                      href={`/loans/${r.loan_id}`}
                      className={cn(
                        buttonVariants({ variant: 'outline', size: 'sm' })
                      )}
                    >
                      View
                    </Link>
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