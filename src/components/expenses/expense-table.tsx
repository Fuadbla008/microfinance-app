'use client'

import Link from 'next/link'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { ExpenseWithMeta } from '@/lib/expenses/queries'

export function ExpenseTable({ expenses }: { expenses: ExpenseWithMeta[] }) {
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

  if (expenses.length === 0) {
    return (
      <div className="border-2 border-dashed rounded-lg p-12 text-center">
        <p className="text-muted-foreground">No expenses yet</p>
      </div>
    )
  }

  return (
    <div className="border rounded-lg overflow-hidden overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Date</TableHead>
            <TableHead>Category</TableHead>
            <TableHead>Reason</TableHead>
            <TableHead>Total</TableHead>
            <TableHead>Split</TableHead>
            <TableHead>My Share</TableHead>
            <TableHead></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {expenses.map((e) => (
            <TableRow key={e.id}>
              <TableCell className="whitespace-nowrap">
                {formatDate(e.expense_date)}
              </TableCell>
              <TableCell>
                <Badge variant="outline">{e.category}</Badge>
              </TableCell>
              <TableCell className="max-w-xs truncate text-sm">
                {e.reason}
              </TableCell>
              <TableCell className="font-medium">{fmt(e.amount)}</TableCell>
              <TableCell className="text-sm text-muted-foreground">
                {e.share_count} members
              </TableCell>
              <TableCell className="font-medium text-destructive">
                {e.my_share !== null ? `- ${fmt(e.my_share)}` : '—'}
              </TableCell>
              <TableCell>
                <Link
                  href={`/expenses/${e.id}`}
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
  )
}