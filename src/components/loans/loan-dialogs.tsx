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
  setupEmiSchema,
  disburseLoanSchema,
  loanPaymentSchema,
  loanInterestTypes,
  emiFrequencies,
  loanPaymentMethods,
  type SetupEmiInput,
  type DisburseLoanInput,
  type LoanPaymentInput,
  type LoanInterestType,
  type EmiFrequency,
  type LoanPaymentMethod,
} from '@/lib/validations/loan'
import {
  setupEmiAction,
  disburseLoanAction,
  recordLoanPaymentAction,
  approveLoanAction,
  rejectLoanAction,
} from '@/lib/loans/actions'
import type { LoanScheduleRow } from '@/lib/loans/queries'

// ---------- Approve / Reject ----------
export function ApproveRejectDialog({
  loanId,
  open,
  onOpenChange,
}: {
  loanId: string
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
      const r = await approveLoanAction({ id: loanId })
      if (r?.error) setError(r.error)
      else {
        toast.success('Loan approved')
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
      const r = await rejectLoanAction({ id: loanId, reason: reason.trim() })
      if (r?.error) setError(r.error)
      else {
        toast.success('Loan rejected')
        onOpenChange(false)
        router.refresh()
      }
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Review Loan Request</DialogTitle>
          <DialogDescription>
            Approve or reject this loan request.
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
              Approve this loan? You can then set up EMI and disburse from the
              loan detail page.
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

// ---------- EMI Setup ----------
export function EmiSetupDialog({
  loanId,
  suggestedDuration,
  open,
  onOpenChange,
}: {
  loanId: string
  suggestedDuration?: number
  open: boolean
  onOpenChange: (o: boolean) => void
}) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  const form = useForm<SetupEmiInput>({
    resolver: zodResolver(setupEmiSchema),
    defaultValues: {
      id: loanId,
      interest_type: 'reducing',
      interest_rate: 10,
      duration_months: suggestedDuration ?? 12,
      emi_frequency: 'monthly',
      start_date: new Date().toISOString().split('T')[0],
    },
  })

  const onSubmit = (values: SetupEmiInput) => {
    setError(null)
    startTransition(async () => {
      const r = await setupEmiAction(values)
      if (r?.error) setError(r.error)
      else {
        toast.success('EMI schedule created — locked')
        onOpenChange(false)
        router.refresh()
      }
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Setup EMI Schedule</DialogTitle>
          <DialogDescription>
            Configure interest and duration. Once saved, this cannot be edited.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Interest Type</Label>
              <Select
                value={form.watch('interest_type')}
                onValueChange={(v) =>
                  form.setValue('interest_type', v as LoanInterestType)
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {loanInterestTypes.map((t) => (
                    <SelectItem key={t} value={t}>
                      {t.charAt(0).toUpperCase() + t.slice(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Interest Rate (%)</Label>
              <Input
                type="number"
                step="0.01"
                {...form.register('interest_rate', { valueAsNumber: true })}
              />
              {form.formState.errors.interest_rate && (
                <p className="text-sm text-destructive">
                  {form.formState.errors.interest_rate.message}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Duration (months)</Label>
              <Input
                type="number"
                {...form.register('duration_months', { valueAsNumber: true })}
              />
              {form.formState.errors.duration_months && (
                <p className="text-sm text-destructive">
                  {form.formState.errors.duration_months.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label>EMI Frequency</Label>
              <Select
                value={form.watch('emi_frequency')}
                onValueChange={(v) =>
                  form.setValue('emi_frequency', v as EmiFrequency)
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {emiFrequencies.map((f) => (
                    <SelectItem key={f} value={f}>
                      {f.charAt(0).toUpperCase() + f.slice(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Start Date (first installment due)</Label>
            <Input type="date" {...form.register('start_date')} />
            {form.formState.errors.start_date && (
              <p className="text-sm text-destructive">
                {form.formState.errors.start_date.message}
              </p>
            )}
          </div>

          <div className="bg-orange-50 border border-orange-200 rounded-md p-3 text-sm">
            <p className="font-medium text-orange-900">⚠️ Important</p>
            <p className="text-orange-800 mt-1">
              Once EMI is set up, it cannot be modified. Schedule will be
              auto-generated and locked.
            </p>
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
              {isPending ? 'Setting up...' : 'Setup EMI'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

// ---------- Disburse ----------
export function DisburseDialog({
  loanId,
  open,
  onOpenChange,
}: {
  loanId: string
  open: boolean
  onOpenChange: (o: boolean) => void
}) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  const form = useForm<DisburseLoanInput>({
    resolver: zodResolver(disburseLoanSchema),
    defaultValues: {
      id: loanId,
      method: 'cash',
      cash_code: '',
      transaction_no: '',
    },
  })

  const method = form.watch('method')

  const onSubmit = (values: DisburseLoanInput) => {
    setError(null)
    startTransition(async () => {
      const r = await disburseLoanAction({
        ...values,
        cash_code: values.cash_code || null,
        transaction_no: values.transaction_no || null,
      })
      if (r?.error) setError(r.error)
      else {
        toast.success('Loan disbursed')
        onOpenChange(false)
        router.refresh()
      }
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Disburse Loan</DialogTitle>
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
                form.setValue('method', v as LoanPaymentMethod)
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {loanPaymentMethods.map((m) => (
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

// ---------- Payment ----------
export function PaymentDialog({
  loanId,
  installment,
  open,
  onOpenChange,
}: {
  loanId: string
  installment: LoanScheduleRow
  open: boolean
  onOpenChange: (o: boolean) => void
}) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  const remaining = installment.total_amount - installment.paid_amount

  const form = useForm<LoanPaymentInput>({
    resolver: zodResolver(loanPaymentSchema),
    defaultValues: {
      loan_id: loanId,
      installment_id: installment.id,
      amount: remaining,
      method: 'cash',
      cash_code: '',
      transaction_no: '',
      payment_date: new Date().toISOString().split('T')[0],
      note: '',
    },
  })

  const method = form.watch('method')

  const onSubmit = (values: LoanPaymentInput) => {
    setError(null)
    startTransition(async () => {
      const r = await recordLoanPaymentAction({
        ...values,
        cash_code: values.cash_code || null,
        transaction_no: values.transaction_no || null,
        note: values.note || null,
      })
      if (r?.error) setError(r.error)
      else {
        toast.success('Payment recorded')
        onOpenChange(false)
        router.refresh()
      }
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            Record Payment — Installment #{installment.installment_no}
          </DialogTitle>
          <DialogDescription>
            Remaining: ৳{' '}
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
                  form.setValue('method', v as LoanPaymentMethod)
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {loanPaymentMethods.map((m) => (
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
              {isPending ? 'Recording...' : 'Record Payment'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}