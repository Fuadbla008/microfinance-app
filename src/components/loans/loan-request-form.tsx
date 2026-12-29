'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import {
  createLoanRequestSchema,
  type CreateLoanRequestInput,
} from '@/lib/validations/loan'
import { createLoanRequestAction } from '@/lib/loans/actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'

export function LoanRequestForm() {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [serverError, setServerError] = useState<string | null>(null)

  const form = useForm<CreateLoanRequestInput>({
    resolver: zodResolver(createLoanRequestSchema),
    defaultValues: { amount: 0, purpose: '' },
  })

  const onSubmit = (values: CreateLoanRequestInput) => {
    setServerError(null)
    startTransition(async () => {
      const result = await createLoanRequestAction(values)
      if (result?.error) {
        setServerError(result.error)
      } else {
        toast.success('Loan request submitted — waiting for approval')
        router.push('/loans')
        router.refresh()
      }
    })
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-2">
        <Label>Loan Amount (৳)</Label>
        <Input
          type="number"
          step="0.01"
          {...form.register('amount', { valueAsNumber: true })}
          disabled={isPending}
        />
        {form.formState.errors.amount && (
          <p className="text-sm text-destructive">
            {form.formState.errors.amount.message}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label>Purpose *</Label>
        <Textarea
          {...form.register('purpose')}
          rows={3}
          disabled={isPending}
          placeholder="Why do you need this loan?"
        />
        {form.formState.errors.purpose && (
          <p className="text-sm text-destructive">
            {form.formState.errors.purpose.message}
          </p>
        )}
      </div>

      <div className="bg-muted/50 border rounded-md p-3 text-sm">
        <p className="font-medium">How it works</p>
        <ul className="text-muted-foreground mt-1 list-disc list-inside space-y-1">
          <li>Admin reviews and approves your request</li>
          <li>EMI schedule is set up (interest rate, duration)</li>
          <li>Loan amount is disbursed to you</li>
          <li>You pay monthly/weekly installments</li>
        </ul>
      </div>

      {serverError && (
        <p className="text-sm text-destructive bg-destructive/10 p-2 rounded">
          {serverError}
        </p>
      )}

      <div className="flex gap-2">
        <Button type="submit" disabled={isPending}>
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