'use client'

import Link from 'next/link'
import { useState } from 'react'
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
import { ApproveRejectDialog } from './loan-dialogs'
import type { PendingLoan } from '@/lib/loans/queries'

export function PendingLoansTable({ loans }: { loans: PendingLoan[] }) {
  const [targetId, setTargetId] = useState<string | null>(null)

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

  if (loans.length === 0) {
    return (
      <div className="border-2 border-dashed rounded-lg p-12 text-center">
        <p className="text-muted-foreground">No pending loan requests</p>
      </div>
    )
  }

  return (
    <>
      <div className="border rounded-lg overflow-hidden overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Member</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Purpose</TableHead>
              <TableHead>Requested</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loans.map((l) => (
              <TableRow key={l.id}>
                <TableCell>
                  <div className="text-sm">
                    <p className="font-medium">{l.member_name}</p>
                    <p className="text-xs text-muted-foreground font-mono">
                      {l.member_code}
                    </p>
                  </div>
                </TableCell>
                <TableCell className="font-medium">{fmt(l.amount)}</TableCell>
                <TableCell className="max-w-xs truncate text-sm">
                  {l.purpose || '—'}
                </TableCell>
                <TableCell className="whitespace-nowrap text-sm">
                  {formatDate(l.requested_at)}
                </TableCell>
                <TableCell>
                  <Badge
                    variant={l.status === 'requested' ? 'secondary' : 'default'}
                    className="capitalize"
                  >
                    {l.status}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex gap-2">
                    {l.status === 'requested' && (
                      <button
                        className={cn(
                          buttonVariants({ size: 'sm', variant: 'outline' })
                        )}
                        onClick={() => setTargetId(l.id)}
                      >
                        Review
                      </button>
                    )}
                    <Link
                      href={`/loans/${l.id}`}
                      className={cn(
                        buttonVariants({ size: 'sm', variant: 'outline' })
                      )}
                    >
                      View
                    </Link>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {targetId && (
        <ApproveRejectDialog
          loanId={targetId}
          open={!!targetId}
          onOpenChange={(o) => !o && setTargetId(null)}
        />
      )}
    </>
  )
}