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
import type { Advance } from '@/lib/advances/queries'
import type { Profile } from '@/lib/auth/guards'

const statusVariant = (
  s: Advance['status']
): 'default' | 'secondary' | 'destructive' | 'outline' => {
  if (s === 'requested') return 'secondary'
  if (s === 'approved') return 'default'
  if (s === 'rejected') return 'destructive'
  if (s === 'disbursed') return 'default'
  if (s === 'repaid') return 'outline'
  if (s === 'closed') return 'outline'
  return 'outline'
}

export function AdvanceTable({
  advances,
  currentUser,
}: {
  advances: Advance[]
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

  if (advances.length === 0) {
    return (
      <div className="border-2 border-dashed rounded-lg p-12 text-center">
        <p className="text-muted-foreground">No advances yet</p>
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
            <TableHead>Repaid</TableHead>
            <TableHead>Outstanding</TableHead>
            <TableHead>Reason</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Requested</TableHead>
            <TableHead></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {advances.map((a) => {
            const outstanding = a.amount - a.repaid_amount
            return (
              <TableRow key={a.id}>
                {isAdmin && (
                  <TableCell>
                    <div className="text-sm">
                      <p className="font-medium">{a.member_name ?? '—'}</p>
                      <p className="text-xs text-muted-foreground font-mono">
                        {a.member_code}
                      </p>
                    </div>
                  </TableCell>
                )}
                <TableCell className="font-medium">{fmt(a.amount)}</TableCell>
                <TableCell className="text-sm text-green-600">
                  {a.repaid_amount > 0 ? fmt(a.repaid_amount) : '—'}
                </TableCell>
                <TableCell className="font-medium">
                  {outstanding > 0 ? fmt(outstanding) : '—'}
                </TableCell>
                <TableCell className="max-w-xs truncate text-sm">
                  {a.reason || '—'}
                </TableCell>
                <TableCell>
                  <Badge
                    variant={statusVariant(a.status)}
                    className="capitalize"
                  >
                    {a.status}
                  </Badge>
                </TableCell>
                <TableCell className="whitespace-nowrap text-sm">
                  {formatDate(a.requested_at)}
                </TableCell>
                <TableCell>
                  <Link
                    href={`/advances/${a.id}`}
                    className={cn(
                      buttonVariants({ variant: 'outline', size: 'sm' })
                    )}
                  >
                    View
                  </Link>
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </div>
  )
}