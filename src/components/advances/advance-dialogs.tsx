'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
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
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  advancePaymentMethods,
  disburseAdvanceSchema,
  repayAdvanceSchema,
  type DisburseAdvanceInput,
  type RepayAdvanceInput,
  type AdvancePaymentMethod,
} from '@/lib/validations/advance'
import {
  approveAdvanceAction,
  rejectAdvanceAction,
  disburseAdvanceAction,
  recordAdvanceRepaymentAction,
} from '@/lib/advances/actions'

// ---------- Approve / Reject ----------
export function AdvanceApproveRejectDialog({
  advanceId,
  open,
  onOpenChange,
}: {
  advanceId: string
  open: boolean
  onOpenChange: (o: boolean) => void
}) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [mode, setMode] = useState<'approve' | 'reject' | null>(null)
  const [reason, setReason] = useState('')
  const [error, setError] = useState<string | null>(null)

  const handleApprove = () => {
    startTransition(async () => {
      const r = await approveAdvanceAction({ id: advanceId })
      if (r?.error) setError(r.error)
      else {
        toast.success('Advance approved')
        onOpenChange(false)
        router.refresh()
      }
    })
  }

  const handleReject = () => {
    if (reason.trim().length < 3) {
      setError('Reason is required (min 3 chars)')
      return
    }
    startTransition(async () => {
      const r = await rejectAdvanceAction({
        id: advanceId,
        reason: reason.trim(),
      })
      if (r?.error) setError(r.error)
      else {
        toast.success('Advance rejected')
        onOpenChange(false)
        router.refresh()
      }
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Review Advance Request</DialogTitle>
          <DialogDescription>
            Approve or reject this advance request.
          </DialogDescription>
        </DialogHeader>

        {mode === null && (
          <div className="flex gap-2">
            <Button
              className="flex-1"
              onClick={() => setMode('approve')}
              disabled={isPending}
            >
              Approve
            </Button>
            <Button
              variant="destructive"
              className="flex-1"
              onClick={() => setMode('reject')}
              disabled={isPending}
            >
              Reject
            </Button>
          </div>
        )}

        {mode === 'approve' && (
          <div className="space-y-4">
            <p className="text-sm">
              Approve this advance? You can disburse it from the detail page.
            </p>
            {error && <p className="text-sm text-destructive">{error}</p>}
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setMode(null)}
                disabled={isPending}
              >
                Back
              </Button>
              <Button onClick={handleApprove} disabled={isPending}>
                {isPending ? 'Approving...' : 'Confirm Approve'}
              </Button>
            </DialogFooter>
          </div>
        )}

        {mode === 'reject' && (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Reason for rejection *</Label>
              <Textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                rows={3}
                placeholder="Explain why this request is rejected"
              />
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setMode(null)}
                disabled={isPending}
              >
                Back
              </Button>
              <Button
                variant="destructive"
                onClick={handleReject}
                disabled={isPending}
              >
                {isPending ? 'Rejecting...' : 'Confirm Reject'}
              </Button>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}

// ---------- Disburse ----------
export function AdvanceDisburseDialog({
  advanceId,
  open,
  onOpenChange,
}: {
  advanceId: string
  open: boolean
  onOpenChange: (o: boolean) => void
}) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  const form = useForm<DisburseAdvanceInput>({
    resolver: zodResolver(disburseAdvanceSchema),
    defaultValues: {
      id: advanceId,
      method: 'cash',
      cash_code: '',
      transaction_no: '',
    },
  })

  const method = form.watch('method')

  const onSubmit = (values: DisburseAdvanceInput) => {
    setError(null)
    startTransition(async () => {
      const r = await disburseAdvanceAction({
        ...values,
        cash_code: values.cash_code || null,
        transaction_no: values.transaction_no || null,
      })
      if (r?.error) setError(r.error)
      else {
        toast.success('Advance disbursed')
        onOpenChange(false)
        router.refresh()
      }
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Disburse Advance</DialogTitle>
          <DialogDescription>
            Record how the money is being given to the member.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label>Disbursement Method</Label>
            <Select
              value={method}
              onValueChange={(v) =>
                form.setValue('method', v as AdvancePaymentMethod)
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {advancePaymentMethods.map((m) => (
                  <SelectItem key={m} value={m}>
                    {m.charAt(0).toUpperCase() + m.slice(1)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {method === 'cash' ? (
            <div className="space-y-2">
              <Label>Cash Code (optional)</Label>
              <Input {...form.register('cash_code')} placeholder="e.g., C-001" />
            </div>
          ) : (
            <div className="space-y-2">
              <Label>Transaction No (optional)</Label>
              <Input
                {...form.register('transaction_no')}
                placeholder="e.g., TXN123456"
              />
            </div>
          )}

          {error && (
            <p className="text-sm text-destructive bg-destructive/10 p-2 rounded">
              {error}
            </p>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? 'Disbursing...' : 'Confirm Disburse'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

// ---------- Repay ----------
export function AdvanceRepayDialog({
  advanceId,
  remaining,
  open,
  onOpenChange,
}: {
  advanceId: string
  remaining: number
  open: boolean
  onOpenChange: (o: boolean) => void
}) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  const form = useForm<RepayAdvanceInput>({
    resolver: zodResolver(repayAdvanceSchema),
    defaultValues: {
      advance_id: advanceId,
      amount: remaining,
      method: 'cash',
      cash_code: '',
      transaction_no: '',
      payment_date: new Date().toISOString().split('T')[0],
      note: '',
    },
  })

  const method = form.watch('method')

  const onSubmit = (values: RepayAdvanceInput) => {
    setError(null)
    startTransition(async () => {
      const r = await recordAdvanceRepaymentAction({
        ...values,
        cash_code: values.cash_code || null,
        transaction_no: values.transaction_no || null,
        note: values.note || null,
      })
      if (r?.error) setError(r.error)
      else {
        toast.success('Repayment recorded')
        onOpenChange(false)
        router.refresh()
      }
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Record Advance Repayment</DialogTitle>
          <DialogDescription>
            Remaining outstanding: ৳{' '}
            {remaining.toLocaleString('en-IN', {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label>Amount (৳)</Label>
            <Input
              type="number"
              step="0.01"
              {...form.register('amount', { valueAsNumber: true })}
            />
            {form.formState.errors.amount && (
              <p className="text-sm text-destructive">
                {form.formState.errors.amount.message}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Method</Label>
              <Select
                value={method}
                onValueChange={(v) =>
                  form.setValue('method', v as AdvancePaymentMethod)
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {advancePaymentMethods.map((m) => (
                    <SelectItem key={m} value={m}>
                      {m}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Date</Label>
              <Input type="date" {...form.register('payment_date')} />
            </div>
          </div>

          {method === 'cash' ? (
            <div className="space-y-2">
              <Label>Cash Code (optional)</Label>
              <Input {...form.register('cash_code')} />
            </div>
          ) : (
            <div className="space-y-2">
              <Label>Transaction No (optional)</Label>
              <Input {...form.register('transaction_no')} />
            </div>
          )}

          <div className="space-y-2">
            <Label>Note (optional)</Label>
            <Textarea {...form.register('note')} rows={2} />
          </div>

          {error && (
            <p className="text-sm text-destructive bg-destructive/10 p-2 rounded">
              {error}
            </p>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? 'Recording...' : 'Record Repayment'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}