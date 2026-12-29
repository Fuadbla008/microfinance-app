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
import { AdvanceApproveRejectDialog } from './advance-dialogs'
import type { PendingAdvance } from '@/lib/advances/queries'

export function PendingAdvancesTable({
  advances,
}: {
  advances: PendingAdvance[]
}) {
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

  if (advances.length === 0) {
    return (
      <div className="border-2 border-dashed rounded-lg p-12 text-center">
        <p className="text-muted-foreground">No pending advance requests</p>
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
              <TableHead>Reason</TableHead>
              <TableHead>Requested</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {advances.map((a) => (
              <TableRow key={a.id}>
                <TableCell>
                  <div className="text-sm">
                    <p className="font-medium">{a.member_name}</p>
                    <p className="text-xs text-muted-foreground font-mono">
                      {a.member_code}
                    </p>
                  </div>
                </TableCell>
                <TableCell className="font-medium">{fmt(a.amount)}</TableCell>
                <TableCell className="max-w-xs truncate text-sm">
                  {a.reason || '—'}
                </TableCell>
                <TableCell className="whitespace-nowrap text-sm">
                  {formatDate(a.requested_at)}
                </TableCell>
                <TableCell>
                  <Badge
                    variant={a.status === 'requested' ? 'secondary' : 'default'}
                    className="capitalize"
                  >
                    {a.status}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex gap-2">
                    {a.status === 'requested' && (
                      <button
                        className={cn(
                          buttonVariants({ size: 'sm', variant: 'outline' })
                        )}
                        onClick={() => setTargetId(a.id)}
                      >
                        Review
                      </button>
                    )}
                    <Link
                      href={`/advances/${a.id}`}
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
        <AdvanceApproveRejectDialog
          advanceId={targetId}
          open={!!targetId}
          onOpenChange={(o) => !o && setTargetId(null)}
        />
      )}
    </>
  )
}