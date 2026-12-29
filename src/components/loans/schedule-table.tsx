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
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { PaymentDialog } from './loan-dialogs'
import type { LoanScheduleRow } from '@/lib/loans/queries'

const statusVariant = (
  s: LoanScheduleRow['status']
): 'default' | 'secondary' | 'destructive' | 'outline' => {
  if (s === 'paid') return 'default'
  if (s === 'overdue') return 'destructive'
  if (s === 'partial') return 'secondary'
  return 'outline'
}

export function ScheduleTable({
  loanId,
  schedule,
  canPay,
}: {
  loanId: string
  schedule: LoanScheduleRow[]
  canPay: boolean
}) {
  const [payTarget, setPayTarget] = useState<LoanScheduleRow | null>(null)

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

  if (schedule.length === 0) {
    return (
      <div className="border-2 border-dashed rounded-lg p-8 text-center">
        <p className="text-muted-foreground">
          EMI schedule not set up yet
        </p>
      </div>
    )
  }

  return (
    <>
      <div className="border rounded-lg overflow-hidden overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>#</TableHead>
              <TableHead>Due Date</TableHead>
              <TableHead>Principal</TableHead>
              <TableHead>Interest</TableHead>
              <TableHead>Total</TableHead>
              <TableHead>Paid</TableHead>
              <TableHead>Status</TableHead>
              {canPay && <TableHead></TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {schedule.map((s) => {
              const remaining = s.total_amount - s.paid_amount
              const canPayThis =
                canPay && s.status !== 'paid' && remaining > 0

              return (
                <TableRow
                  key={s.id}
                  className={s.is_overdue ? 'bg-destructive/5' : ''}
                >
                  <TableCell className="font-mono">{s.installment_no}</TableCell>
                  <TableCell className="whitespace-nowrap">
                    {formatDate(s.due_date)}
                  </TableCell>
                  <TableCell>{fmt(s.principal_part)}</TableCell>
                  <TableCell>{fmt(s.interest_part)}</TableCell>
                  <TableCell className="font-medium">
                    {fmt(s.total_amount)}
                  </TableCell>
                  <TableCell className="text-sm">
                    {s.paid_amount > 0 ? fmt(s.paid_amount) : '—'}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        s.is_overdue
                          ? 'destructive'
                          : statusVariant(s.status)
                      }
                      className="capitalize"
                    >
                      {s.is_overdue ? 'overdue' : s.status}
                    </Badge>
                  </TableCell>
                  {canPay && (
                    <TableCell>
                      {canPayThis && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setPayTarget(s)}
                        >
                          Pay
                        </Button>
                      )}
                    </TableCell>
                  )}
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>

      {payTarget && (
        <PaymentDialog
          loanId={loanId}
          installment={payTarget}
          open={!!payTarget}
          onOpenChange={(o) => !o && setPayTarget(null)}
        />
      )}
    </>
  )
}