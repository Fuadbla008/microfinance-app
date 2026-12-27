'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { deleteDepositAction } from '@/lib/deposits/actions'
import type { Deposit } from '@/lib/deposits/queries'

export function DeleteDepositDialog({
  deposit,
  open,
  onOpenChange,
}: {
  deposit: Deposit
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const router = useRouter()
  const [reason, setReason] = useState('')
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  const onSubmit = () => {
    if (reason.trim().length < 3) {
      setError('Reason is required (min 3 characters)')
      return
    }
    setError(null)
    startTransition(async () => {
      const result = await deleteDepositAction({
        id: deposit.id,
        reason: reason.trim(),
      })
      if (result?.error) {
        setError(result.error)
      } else {
        toast.success('Deposit deleted')
        onOpenChange(false)
        router.refresh()
      }
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="text-destructive">Delete Deposit</DialogTitle>
          <DialogDescription>
            This action cannot be undone. The deletion will be logged in the
            audit trail.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="bg-muted p-3 rounded text-sm space-y-1">
            <p>
              <strong>Amount:</strong> ৳{' '}
              {Number(deposit.amount).toLocaleString('en-IN')}
            </p>
            <p>
              <strong>Date:</strong> {deposit.deposit_date}
            </p>
            <p>
              <strong>Method:</strong> {deposit.method}
            </p>
          </div>

          <div className="space-y-2">
            <Label>Reason for deletion *</Label>
            <Textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Explain why this deposit is being deleted"
              rows={3}
            />
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button variant="destructive" onClick={onSubmit} disabled={isPending}>
              {isPending ? 'Deleting...' : 'Delete'}
            </Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  )
}