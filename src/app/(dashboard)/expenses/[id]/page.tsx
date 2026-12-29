import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { requireAuth } from '@/lib/auth/guards'
import { getExpenseDetail } from '@/lib/expenses/queries'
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
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export default async function ExpenseDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const profile = await requireAuth()
  const { id } = await params
  const detail = await getExpenseDetail(id, profile.id)
  if (!detail) notFound()

  const { expense, shares } = detail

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

  const totalSplit = shares.reduce((s, sh) => s + sh.amount, 0)

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/expenses"
          className={cn(buttonVariants({ variant: 'outline', size: 'sm' }))}
        >
          <ArrowLeft className="h-4 w-4 mr-1" /> Back to Expenses
        </Link>
      </div>

      <div>
        <h1 className="text-3xl font-bold">{expense.category}</h1>
        <p className="text-muted-foreground">{expense.reason}</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Amount
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{fmt(expense.amount)}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Date
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              {formatDate(expense.expense_date)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Split Among
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{shares.length} members</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Per-Member Shares</CardTitle>
          <p className="text-sm text-muted-foreground">
            Total split: {fmt(totalSplit)} — rounding differences from{' '}
            {fmt(expense.amount)} are adjusted on the first member
          </p>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Member Code</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Share</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {shares.map((s) => (
                  <TableRow
                    key={s.id}
                    className={s.is_me ? 'bg-primary/5' : ''}
                  >
                    <TableCell className="font-mono text-sm">
                      {s.member_code || '—'}
                    </TableCell>
                    <TableCell>
                      {s.member_name}
                      {s.is_me && (
                        <Badge variant="secondary" className="ml-2 text-xs">
                          You
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="font-medium text-destructive">
                      - {fmt(s.amount)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}