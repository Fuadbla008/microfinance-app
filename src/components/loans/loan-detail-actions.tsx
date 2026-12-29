'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  ApproveRejectDialog,
  EmiSetupDialog,
  DisburseDialog,
} from './loan-dialogs'
import type { Loan } from '@/lib/loans/queries'

export function LoanDetailActions({
  loan,
  isAdmin,
}: {
  loan: Loan
  isAdmin: boolean
}) {
  const [openDialog, setOpenDialog] = useState<
    'approve' | 'emi' | 'disburse' | null
  >(null)

  if (!isAdmin) return null

  if (loan.status === 'requested') {
    return (
      <>
        <Button onClick={() => setOpenDialog('approve')}>Review Request</Button>
        <ApproveRejectDialog
          loanId={loan.id}
          open={openDialog === 'approve'}
          onOpenChange={(o) => setOpenDialog(o ? 'approve' : null)}
        />
      </>
    )
  }

  if (loan.status === 'approved' && !loan.emi_locked) {
    return (
      <>
        <Button onClick={() => setOpenDialog('emi')}>Setup EMI</Button>
        <EmiSetupDialog
          loanId={loan.id}
          suggestedDuration={loan.duration_months ?? 12}
          open={openDialog === 'emi'}
          onOpenChange={(o) => setOpenDialog(o ? 'emi' : null)}
        />
      </>
    )
  }

  if (loan.status === 'approved' && loan.emi_locked) {
    return (
      <>
        <Button onClick={() => setOpenDialog('disburse')}>Disburse Loan</Button>
        <DisburseDialog
          loanId={loan.id}
          open={openDialog === 'disburse'}
          onOpenChange={(o) => setOpenDialog(o ? 'disburse' : null)}
        />
      </>
    )
  }

  return null
}