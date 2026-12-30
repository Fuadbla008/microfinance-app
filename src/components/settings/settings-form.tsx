'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import {
  updateSettingsSchema,
  loanInterestTypes,
  type UpdateSettingsInput,
} from '@/lib/validations/settings'
import { updateSettingsAction } from '@/lib/settings/actions'
import type { Settings } from '@/lib/settings/queries'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

export function SettingsForm({ settings }: { settings: Settings }) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [serverError, setServerError] = useState<string | null>(null)

  const form = useForm<UpdateSettingsInput>({
    resolver: zodResolver(updateSettingsSchema),
    defaultValues: {
      somity_name: settings.somity_name,
      currency: settings.currency,
      loan_interest_rate: settings.loan_interest_rate,
      loan_interest_type: settings.loan_interest_type,
      late_fine_amount: settings.late_fine_amount,
      advance_max_percent: settings.advance_max_percent,
      emi_day: settings.emi_day,
    },
  })

  const onSubmit = (values: UpdateSettingsInput) => {
    setServerError(null)
    startTransition(async () => {
      const result = await updateSettingsAction(values)
      if (result?.error) {
        setServerError(result.error)
      } else {
        toast.success('Settings updated')
        router.refresh()
      }
    })
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
      <div className="space-y-2">
        <Label>Somity Name</Label>
        <Input {...form.register('somity_name')} disabled={isPending} />
        {form.formState.errors.somity_name && (
          <p className="text-sm text-destructive">
            {form.formState.errors.somity_name.message}
          </p>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label>Currency</Label>
          <Input {...form.register('currency')} disabled={isPending} />
          {form.formState.errors.currency && (
            <p className="text-sm text-destructive">
              {form.formState.errors.currency.message}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label>EMI Day (1-28)</Label>
          <Input
            type="number"
            {...form.register('emi_day', { valueAsNumber: true })}
            disabled={isPending}
          />
          {form.formState.errors.emi_day && (
            <p className="text-sm text-destructive">
              {form.formState.errors.emi_day.message}
            </p>
          )}
        </div>
      </div>

      <div className="border-t pt-6">
        <h3 className="text-lg font-semibold mb-4">Loan Settings</h3>
        <div className="grid gap-4 md:grid-cols-3">
          <div className="space-y-2">
            <Label>Interest Rate (%)</Label>
            <Input
              type="number"
              step="0.01"
              {...form.register('loan_interest_rate', {
                valueAsNumber: true,
              })}
              disabled={isPending}
            />
            {form.formState.errors.loan_interest_rate && (
              <p className="text-sm text-destructive">
                {form.formState.errors.loan_interest_rate.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label>Interest Type</Label>
            <Select
              value={form.watch('loan_interest_type')}
              onValueChange={(v) => {
                if (v === 'flat' || v === 'reducing') {
                  form.setValue('loan_interest_type', v)
                }
              }}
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
            <Label>Late Fine (৳)</Label>
            <Input
              type="number"
              step="0.01"
              {...form.register('late_fine_amount', { valueAsNumber: true })}
              disabled={isPending}
            />
            {form.formState.errors.late_fine_amount && (
              <p className="text-sm text-destructive">
                {form.formState.errors.late_fine_amount.message}
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="border-t pt-6">
        <h3 className="text-lg font-semibold mb-4">Advance Settings</h3>
        <div className="space-y-2 max-w-xs">
          <Label>Max Advance % of Deposit</Label>
          <Input
            type="number"
            step="0.01"
            {...form.register('advance_max_percent', { valueAsNumber: true })}
            disabled={isPending}
          />
          <p className="text-xs text-muted-foreground">
            Members can take up to this % of their deposit balance as advance
          </p>
          {form.formState.errors.advance_max_percent && (
            <p className="text-sm text-destructive">
              {form.formState.errors.advance_max_percent.message}
            </p>
          )}
        </div>
      </div>

      {serverError && (
        <p className="text-sm text-destructive bg-destructive/10 p-2 rounded">
          {serverError}
        </p>
      )}

      <div className="flex gap-2">
        <Button type="submit" disabled={isPending}>
          {isPending ? 'Saving...' : 'Save Settings'}
        </Button>
      </div>
    </form>
  )
}