'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import {
  createProfitSchema,
  profitPeriodTypes,
  type CreateProfitInput,
  type ProfitPeriodType,
} from '@/lib/validations/profit'
import { createProfitEntryAction } from '@/lib/profits/actions'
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

function currentPeriodMonthly() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

export function ProfitForm() {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [serverError, setServerError] = useState<string | null>(null)

  const form = useForm<CreateProfitInput>({
    resolver: zodResolver(createProfitSchema),
    defaultValues: {
      amount: 0,
      period_type: 'monthly',
      period: currentPeriodMonthly(),
      note: '',
    },
  })

  const periodType = form.watch('period_type')

  const onSubmit = (values: CreateProfitInput) => {
    setServerError(null)
    startTransition(async () => {
      const result = await createProfitEntryAction({
        ...values,
        note: values.note || null,
      })
      if (result?.error) {
        setServerError(result.error)
      } else {
        toast.success('Profit entry added to pool')
        router.push('/profits')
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

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label>Period Type</Label>
          <Select
            value={periodType}
            onValueChange={(v) =>
              form.setValue('period_type', v as ProfitPeriodType)
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {profitPeriodTypes.map((p) => (
                <SelectItem key={p} value={p}>
                  {p.charAt(0).toUpperCase() + p.slice(1)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>Period</Label>
          <Input
            {...form.register('period')}
            placeholder={
              periodType === 'monthly' ? 'e.g., 2025-10' : 'e.g., 2025'
            }
            disabled={isPending}
          />
          {form.formState.errors.period && (
            <p className="text-sm text-destructive">
              {form.formState.errors.period.message}
            </p>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <Label>Note (optional)</Label>
        <Textarea {...form.register('note')} rows={2} disabled={isPending} />
      </div>

      <div className="bg-muted/50 border rounded-md p-3 text-sm">
        <p className="font-medium">How profit works</p>
        <ul className="text-muted-foreground mt-1 list-disc list-inside space-y-1">
          <li>Profit entry goes to the pool (not distributed yet)</li>
          <li>Super Admin distributes at year-end (or when ready)</li>
          <li>Distribution is weighted by deposit balance (larger deposits → larger share)</li>
          <li>Once distributed, members see their share in balance + timeline</li>
        </ul>
      </div>

      {serverError && (
        <p className="text-sm text-destructive bg-destructive/10 p-2 rounded">
          {serverError}
        </p>
      )}

      <div className="flex gap-2">
        <Button type="submit" disabled={isPending}>
          {isPending ? 'Adding...' : 'Add Profit to Pool'}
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