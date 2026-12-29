'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import {
  createExpenseSchema,
  expenseCategories,
  type CreateExpenseInput,
} from '@/lib/validations/expense'
import { createExpenseAction } from '@/lib/expenses/actions'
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

export function ExpenseForm() {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [serverError, setServerError] = useState<string | null>(null)

  const form = useForm<CreateExpenseInput>({
    resolver: zodResolver(createExpenseSchema),
    defaultValues: {
      amount: 0,
      category: 'Office Rent',
      reason: '',
      expense_date: new Date().toISOString().split('T')[0],
    },
  })

  const onSubmit = (values: CreateExpenseInput) => {
    setServerError(null)
    startTransition(async () => {
      const result = await createExpenseAction(values)
      if (result?.error) {
        setServerError(result.error)
      } else {
        toast.success('Expense created — split across all active members')
        router.push('/expenses')
        router.refresh()
      }
    })
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-2">
        <Label>Amount (৳)</Label>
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
        <Label>Category</Label>
        <Select
          value={form.watch('category')}
          onValueChange={(v) => form.setValue('category', v ?? '')}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {expenseCategories.map((c) => (
              <SelectItem key={c} value={c}>
                {c}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label>Reason *</Label>
        <Textarea
          {...form.register('reason')}
          rows={2}
          disabled={isPending}
          placeholder="Why was this expense made?"
        />
        {form.formState.errors.reason && (
          <p className="text-sm text-destructive">
            {form.formState.errors.reason.message}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label>Date</Label>
        <Input
          type="date"
          {...form.register('expense_date')}
          disabled={isPending}
        />
        {form.formState.errors.expense_date && (
          <p className="text-sm text-destructive">
            {form.formState.errors.expense_date.message}
          </p>
        )}
      </div>

      <div className="bg-muted/50 border rounded-md p-3 text-sm">
        <p className="font-medium">Heads up</p>
        <p className="text-muted-foreground mt-1">
          The amount will be split equally across all active members and
          deducted from their deposit balance. This action cannot be undone.
        </p>
      </div>

      {serverError && (
        <p className="text-sm text-destructive bg-destructive/10 p-2 rounded">
          {serverError}
        </p>
      )}

      <div className="flex gap-2">
        <Button type="submit" disabled={isPending}>
          {isPending ? 'Saving...' : 'Create Expense'}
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