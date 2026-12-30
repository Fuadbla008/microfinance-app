'use client'

import { useState } from 'react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ExitDialog } from './exit-dialog'
import type { ExitPreview } from '@/lib/exit/queries'

export function ExitMemberList({ members }: { members: ExitPreview[] }) {
  const [target, setTarget] = useState<ExitPreview | null>(null)

  const fmt = (n: number) =>
    `৳ ${Number(n).toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`

  if (members.length === 0) {
    return (
      <div className="border-2 border-dashed rounded-lg p-12 text-center">
        <p className="text-muted-foreground">No active members to exit</p>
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
              <TableHead>Deposits</TableHead>
              <TableHead>Profit</TableHead>
              <TableHead>Expense Share</TableHead>
              <TableHead>Outstanding</TableHead>
              <TableHead>Net Payable</TableHead>
              <TableHead>Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {members.map((m) => (
              <TableRow key={m.id}>
                <TableCell>
                  <div className="text-sm">
                    <p className="font-medium">{m.name}</p>
                    <p className="text-xs text-muted-foreground font-mono">
                      {m.member_code}
                    </p>
                  </div>
                </TableCell>
                <TableCell className="text-sm">{fmt(m.total_deposits)}</TableCell>
                <TableCell className="text-sm text-green-600">
                  {fmt(m.past_profit)}
                </TableCell>
                <TableCell className="text-sm text-destructive">
                  - {fmt(m.total_expense_share)}
                </TableCell>
                <TableCell className="text-sm">
                  {(m.advance_outstanding > 0 || m.loan_outstanding > 0) && (
                    <Badge variant="destructive" className="text-xs">
                      {fmt(m.advance_outstanding + m.loan_outstanding)}
                    </Badge>
                  )}
                </TableCell>
                <TableCell className="font-medium">
                  {fmt(m.net_payable_with_profit)}
                </TableCell>
                <TableCell>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => setTarget(m)}
                    disabled={m.has_blockers}
                  >
                    Exit
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {target && (
        <ExitDialog
          member={target}
          open={!!target}
          onOpenChange={(o) => !o && setTarget(null)}
        />
      )}
    </>
  )
}