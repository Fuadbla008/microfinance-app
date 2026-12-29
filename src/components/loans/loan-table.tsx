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
import type { Loan } from '@/lib/loans/queries'
import type { Profile } from '@/lib/auth/guards'

const statusVariant = (
  s: Loan['status']
): 'default' | 'secondary' | 'destructive' | 'outline' => {
  if (s === 'requested') return 'secondary'
  if (s === 'approved') return 'default'
  if (s === 'rejected') return 'destructive'
  if (s === 'disbursed' || s === 'active') return 'default'
  if (s === 'closed') return 'outline'
  return 'outline'
}

export function LoanTable({
  loans,
  currentUser,
}: {
  loans: Loan[]
  currentUser: Profile
}) {
  const isAdmin =
    currentUser.role === 'admin' || currentUser.role === 'super_admin'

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

  if (loans.length === 0) {
    return (
      <div className="border-2 border-dashed rounded-lg p-12 text-center">
        <p className="text-muted-foreground">No loans yet</p>
      </div>
    )
  }

  return (
    <div className="border rounded-lg overflow-hidden overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            {isAdmin && <TableHead>Member</TableHead>}
            <TableHead>Amount</TableHead>
            <TableHead>Purpose</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Requested</TableHead>
            <TableHead>EMI</TableHead>
            <TableHead></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {loans.map((l) => (
            <TableRow key={l.id}>
              {isAdmin && (
                <TableCell>
                  <div className="text-sm">
                    <p className="font-medium">{l.member_name ?? '—'}</p>
                    <p className="text-xs text-muted-foreground font-mono">
                      {l.member_code}
                    </p>
                  </div>
                </TableCell>
              )}
              <TableCell className="font-medium">{fmt(l.amount)}</TableCell>
              <TableCell className="max-w-xs truncate text-sm">
                {l.purpose || '—'}
              </TableCell>
              <TableCell>
                <Badge variant={statusVariant(l.status)} className="capitalize">
                  {l.status}
                </Badge>
              </TableCell>
              <TableCell className="whitespace-nowrap text-sm">
                {formatDate(l.requested_at)}
              </TableCell>
              <TableCell className="text-sm">
                {l.emi_amount ? (
                  <div>
                    <p className="font-medium">{fmt(l.emi_amount)}</p>
                    <p className="text-xs text-muted-foreground">
                      {l.emi_frequency} × {l.duration_months}mo
                    </p>
                  </div>
                ) : (
                  <span className="text-muted-foreground">—</span>
                )}
              </TableCell>
              <TableCell>
                <Link
                  href={`/loans/${l.id}`}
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