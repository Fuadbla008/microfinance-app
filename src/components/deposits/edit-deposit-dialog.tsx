'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import {
  updateDepositSchema,
  depositMethods,
  type UpdateDepositInput,
} from '@/lib/validations/deposit'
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
import { updateDepositAction } from '@/lib/deposits/actions'
import type { Deposit } from '@/lib/deposits/queries'

type DepositMethod = (typeof depositMethods)[number]

export function EditDepositDialog({
  deposit,
  isAdmin,
  open,
  onOpenChange,
}: {
  deposit: Deposit
  isAdmin: boolean
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [serverError, setServerError] = useState<string | null>(null)

  const form = useForm<UpdateDepositInput>({
    resolver: zodResolver(updateDepositSchema),
    defaultValues: {
      id: deposit.id,
      amount: deposit.amount,
      method: deposit.method,
      deposit_date: deposit.deposit_date,
      cash_code: deposit.cash_code ?? '',
      transaction_no: deposit.transaction_no ?? '',
      note: deposit.note ?? '',
      reason: '',
    },
  })

  const method = form.watch('method')

  const onSubmit = (values: UpdateDepositInput) => {
    setServerError(null)
    startTransition(async () => {
      const result = await updateDepositAction({
        ...values,
        cash_code: values.cash_code || null,
        transaction_no: values.transaction_no || null,
        note: values.note || null,
        reason: values.reason || null,
      })

      if (result?.error) {
        setServerError(result.error)
      } else {
        toast.success('Deposit updated')
        onOpenChange(false)
        router.refresh()
      }
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Deposit</DialogTitle>
          <DialogDescription>
            {isAdmin
              ? 'As admin, provide a reason for the edit — it will be logged'
              : 'You can only edit within 30 minutes of creation'}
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
          </div>

          <div className="grid gap-4 grid-cols-2">
            <div className="space-y-2">
              <Label>Method</Label>
              <Select
                value={method}
                onValueChange={(v) =>
                  form.setValue('method', v as DepositMethod)
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {depositMethods.map((m) => (
                    <SelectItem key={m} value={m}>
                      {m}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Date</Label>
              <Input type="date" {...form.register('deposit_date')} />
            </div>
          </div>

          {method === 'cash' ? (
            <div className="space-y-2">
              <Label>Cash Code</Label>
              <Input {...form.register('cash_code')} />
            </div>
          ) : (
            <div className="space-y-2">
              <Label>Transaction No</Label>
              <Input {...form.register('transaction_no')} />
            </div>
          )}

          <div className="space-y-2">
            <Label>Note</Label>
            <Textarea {...form.register('note')} rows={2} />
          </div>

          {isAdmin && (
            <div className="space-y-2">
              <Label>Reason for edit *</Label>
              <Textarea
                {...form.register('reason')}
                placeholder="Explain why this edit is being made"
                rows={2}
                required
              />
            </div>
          )}

          {serverError && (
            <p className="text-sm text-destructive bg-destructive/10 p-2 rounded">
              {serverError}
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
              {isPending ? 'Saving...' : 'Save changes'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}