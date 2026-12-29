'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import {
  createAdvanceRequestSchema,
  type CreateAdvanceRequestInput,
} from '@/lib/validations/advance'
import { createAdvanceRequestAction } from '@/lib/advances/actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'

export function AdvanceRequestForm({ capacity }: { capacity: number }) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [serverError, setServerError] = useState<string | null>(null)

  const form = useForm<CreateAdvanceRequestInput>({
    resolver: zodResolver(createAdvanceRequestSchema),
    defaultValues: { amount: 0, reason: '' },
  })

  const amountValue = form.watch('amount')
  const overCapacity = amountValue > capacity

  const fmt = (n: number) =>
    `৳ ${Number(n).toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`

  const onSubmit = (values: CreateAdvanceRequestInput) => {
    if (overCapacity) {
      setServerError(`Amount exceeds capacity (${fmt(capacity)})`)
      return
    }
    setServerError(null)
    startTransition(async () => {
      const result = await createAdvanceRequestAction(values)
      if (result?.error) {
        setServerError(result.error)
      } else {
        toast.success('Advance request submitted — waiting for approval')
        router.push('/advances')
        router.refresh()
      }
    })
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      <div className="bg-primary/5 border border-primary/20 rounded-md p-3">
        <p className="text-sm font-medium text-muted-foreground">
          Available for Advance
        </p>
        <p className="text-2xl font-bold mt-1">{fmt(capacity)}</p>
        <p className="text-xs text-muted-foreground mt-1">
          90% of (deposits + profit − expenses), minus existing advance
          outstanding
        </p>
      </div>

      <div className="space-y-2">
        <Label>Amount (৳)</Label>
        <Input
          type="number"
          step="0.01"
          max={capacity}
          {...form.register('amount', { valueAsNumber: true })}
          disabled={isPending}
        />
        {form.formState.errors.amount && (
          <p className="text-sm text-destructive">
            {form.formState.errors.amount.message}
          </p>
        )}
        {overCapacity && (
          <p className="text-sm text-destructive">
            Amount exceeds capacity ({fmt(capacity)})
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label>Reason *</Label>
        <Textarea
          {...form.register('reason')}
          rows={3}
          disabled={isPending}
          placeholder="Why do you need this advance?"
        />
        {form.formState.errors.reason && (
          <p className="text-sm text-destructive">
            {form.formState.errors.reason.message}
          </p>
        )}
      </div>

      <div className="bg-muted/50 border rounded-md p-3 text-sm">
        <p className="font-medium">How advance works</p>
        <ul className="text-muted-foreground mt-1 list-disc list-inside space-y-1">
          <li>You can take up to 90% of your deposit balance</li>
          <li>Admin must approve your request</li>
          <li>Money is disbursed to you</li>
          <li>You repay the advance back to the somity</li>
          <li>Your deposit balance is restored after repayment</li>
        </ul>
      </div>

      {serverError && (
        <p className="text-sm text-destructive bg-destructive/10 p-2 rounded">
          {serverError}
        </p>
      )}

      <div className="flex gap-2">
        <Button
          type="submit"
          disabled={isPending || overCapacity || capacity <= 0}
        >
          {isPending ? 'Submitting...' : 'Submit Request'}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => router.back()}
          disabled={isPending}
        >
          Cancel
        </Button>
      </div>
    </form>
  )
}