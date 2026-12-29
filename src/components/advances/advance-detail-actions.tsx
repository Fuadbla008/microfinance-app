'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  AdvanceApproveRejectDialog,
  AdvanceDisburseDialog,
  AdvanceRepayDialog,
} from './advance-dialogs'
import type { Advance } from '@/lib/advances/queries'

export function AdvanceDetailActions({
  advance,
  isAdmin,
}: {
  advance: Advance
  isAdmin: boolean
}) {
  const [openDialog, setOpenDialog] = useState<
    'approve' | 'disburse' | 'repay' | null
  >(null)

  if (!isAdmin) return null

  if (advance.status === 'requested') {
    return (
      <>
        <Button onClick={() => setOpenDialog('approve')}>Review Request</Button>
        <AdvanceApproveRejectDialog
          advanceId={advance.id}
          open={openDialog === 'approve'}
          onOpenChange={(o) => setOpenDialog(o ? 'approve' : null)}
        />
      </>
    )
  }

  if (advance.status === 'approved') {
    return (
      <>
        <Button onClick={() => setOpenDialog('disburse')}>Disburse</Button>
        <AdvanceDisburseDialog
          advanceId={advance.id}
          open={openDialog === 'disburse'}
          onOpenChange={(o) => setOpenDialog(o ? 'disburse' : null)}
        />
      </>
    )
  }

  if (advance.status === 'disbursed') {
    const remaining = advance.amount - advance.repaid_amount
    return (
      <>
        <Button onClick={() => setOpenDialog('repay')}>
          Record Repayment
        </Button>
        <AdvanceRepayDialog
          advanceId={advance.id}
          remaining={remaining}
          open={openDialog === 'repay'}
          onOpenChange={(o) => setOpenDialog(o ? 'repay' : null)}
        />
      </>
    )
  }

  return null
}