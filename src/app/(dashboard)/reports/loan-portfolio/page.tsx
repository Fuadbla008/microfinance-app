import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { requireAdmin } from '@/lib/auth/guards'
import { getLoanPortfolio } from '@/lib/reports/queries'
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

export default async function LoanPortfolioPage() {
  await requireAdmin()
  const rows = await getLoanPortfolio()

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

  const totalDisbursed = rows.reduce((s, r) => s + r.amount, 0)
  const totalRepayable = rows.reduce((s, r) => s + r.total_repayable, 0)
  const totalPaid = rows.reduce((s, r) => s + r.total_paid, 0)
  const totalOutstanding = rows.reduce((s, r) => s + r.outstanding, 0)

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
        <h1 className="text-3xl font-bold">Loan Portfolio</h1>
        <p className="text-muted-foreground">
          Active loans and outstanding balances
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <div className="border rounded-lg p-4">
          <p className="text-xs text-muted-foreground uppercase">Active Loans</p>
          <p className="text-2xl font-bold">{rows.length}</p>
        </div>
        <div className="border rounded-lg p-4">
          <p className="text-xs text-muted-foreground uppercase">Disbursed</p>
          <p className="text-2xl font-bold">{fmt(totalDisbursed)}</p>
        </div>
        <div className="border rounded-lg p-4">
          <p className="text-xs text-muted-foreground uppercase">Collected</p>
          <p className="text-2xl font-bold text-green-600">{fmt(totalPaid)}</p>
        </div>
        <div className="border rounded-lg p-4">
          <p className="text-xs text-muted-foreground uppercase">Outstanding</p>
          <p className="text-2xl font-bold text-destructive">
            {fmt(totalOutstanding)}
          </p>
        </div>
      </div>

      <p className="text-sm text-muted-foreground">
        Total repayable (principal + interest): {fmt(totalRepayable)}
      </p>

      {rows.length === 0 ? (
        <div className="border-2 border-dashed rounded-lg p-12 text-center">
          <p className="text-muted-foreground">No active loans</p>
        </div>
      ) : (
        <div className="border rounded-lg overflow-hidden overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Member</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Disbursed</TableHead>
                <TableHead>EMI</TableHead>
                <TableHead>Repayable</TableHead>
                <TableHead>Paid</TableHead>
                <TableHead>Outstanding</TableHead>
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
                  <TableCell className="text-sm font-medium">
                    {fmt(r.amount)}
                  </TableCell>
                  <TableCell className="text-sm whitespace-nowrap">
                    {formatDate(r.disbursed_at)}
                  </TableCell>
                  <TableCell className="text-xs">
                    {r.emi_amount ? (
                      <>
                        <p className="font-medium">{fmt(r.emi_amount)}</p>
                        <p className="text-muted-foreground">
                          {r.emi_frequency}
                        </p>
                      </>
                    ) : (
                      '—'
                    )}
                  </TableCell>
                  <TableCell className="text-sm">
                    {fmt(r.total_repayable)}
                  </TableCell>
                  <TableCell className="text-sm text-green-600">
                    {fmt(r.total_paid)}
                  </TableCell>
                  <TableCell className="text-sm font-medium text-destructive">
                    {fmt(r.outstanding)}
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