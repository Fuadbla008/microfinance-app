'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import {
  createDepositSchema,
  depositMethods,
  type CreateDepositInput,
} from '@/lib/validations/deposit'
import { createDepositAction } from '@/lib/deposits/actions'
import type { MemberOption } from '@/lib/deposits/queries'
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

type DepositMethod = (typeof depositMethods)[number]

export function DepositForm({
  canSelectMember = false,
  members,
  defaultMemberId,
}: {
  canSelectMember?: boolean
  members?: MemberOption[]
  defaultMemberId?: string
}) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [serverError, setServerError] = useState<string | null>(null)

  const form = useForm<CreateDepositInput>({
    resolver: zodResolver(createDepositSchema),
    defaultValues: {
      member_id: defaultMemberId,
      amount: 0,
      method: 'cash',
      deposit_date: new Date().toISOString().split('T')[0],
      cash_code: '',
      transaction_no: '',
      note: '',
    },
  })

  const method = form.watch('method')
  const memberId = form.watch('member_id')

  const onSubmit = (values: CreateDepositInput) => {
    setServerError(null)
    startTransition(async () => {
      const result = await createDepositAction(values)
      if (result?.error) {
        setServerError(result.error)
      } else {
        toast.success('Deposit created')
        router.push('/deposits')
        router.refresh()
      }
    })
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      {canSelectMember && members && members.length > 0 && (
        <div className="space-y-2">
          <Label>Member</Label>
          <Select
            value={memberId || ''}
            onValueChange={(v) => form.setValue('member_id', v ?? undefined)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select member" />
            </SelectTrigger>
            <SelectContent>
              {members.map((m) => (
                <SelectItem key={m.id} value={m.id}>
                  {m.member_code} — {m.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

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
          <Label>Method</Label>
          <Select
            value={method}
            onValueChange={(v) => form.setValue('method', v as DepositMethod)}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {depositMethods.map((m) => (
                <SelectItem key={m} value={m}>
                  {m.charAt(0).toUpperCase() + m.slice(1)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>Date</Label>
          <Input
            type="date"
            {...form.register('deposit_date')}
            disabled={isPending}
          />
        </div>
      </div>

      {method === 'cash' ? (
        <div className="space-y-2">
          <Label>Cash Code (optional)</Label>
          <Input
            {...form.register('cash_code')}
            placeholder="e.g., C-001"
            disabled={isPending}
          />
        </div>
      ) : (
        <div className="space-y-2">
          <Label>Transaction No (optional)</Label>
          <Input
            {...form.register('transaction_no')}
            placeholder="e.g., TXN123456"
            disabled={isPending}
          />
        </div>
      )}

      <div className="space-y-2">
        <Label>Note (optional)</Label>
        <Textarea {...form.register('note')} rows={2} disabled={isPending} />
      </div>

      {serverError && (
        <p className="text-sm text-destructive bg-destructive/10 p-2 rounded">
          {serverError}
        </p>
      )}

      <div className="flex gap-2">
        <Button type="submit" disabled={isPending}>
          {isPending ? 'Saving...' : 'Create Deposit'}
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