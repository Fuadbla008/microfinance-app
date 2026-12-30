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
import { Badge } from '@/components/ui/badge'
import {
  exitPaymentMethods,
  type ExitPaymentMethod,
} from '@/lib/validations/exit'
import { createExitSettlementAction } from '@/lib/exit/actions'
import type { ExitPreview } from '@/lib/exit/queries'

export function ExitDialog({
  member,
  open,
  onOpenChange,
}: {
  member: ExitPreview
  open: boolean
  onOpenChange: (o: boolean) => void
}) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [profitGiven, setProfitGiven] = useState(true)
  const [method, setMethod] = useState<ExitPaymentMethod>('cash')
  const [cashCode, setCashCode] = useState('')
  const [transactionNo, setTransactionNo] = useState('')
  const [note, setNote] = useState('')
  const [error, setError] = useState<string | null>(null)

  const fmt = (n: number) =>
    `৳ ${Number(n).toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`

  const netPayable = profitGiven
    ? member.net_payable_with_profit
    : member.net_payable_without_profit

  const onSubmit = () => {
    if (member.has_blockers) {
      setError('Cannot settle — member has outstanding advance or loan')
      return
    }
    setError(null)
    startTransition(async () => {
      const result = await createExitSettlementAction({
        member_id: member.id,
        profit_given: profitGiven,
        method,
        cash_code: method === 'cash' ? cashCode || null : null,
        transaction_no: method !== 'cash' ? transactionNo || null : null,
        note: note || null,
      })
      if (result?.error) {
        setError(result.error)
      } else {
        toast.success('Member exited and settled')
        onOpenChange(false)
        router.refresh()
      }
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Exit Settlement — {member.name}</DialogTitle>
          <DialogDescription>
            <span className="font-mono">{member.member_code}</span> · This
            action cannot be undone
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Breakdown */}
          <div className="border rounded-md divide-y">
            <Row label="Total Deposits" value={fmt(member.total_deposits)} positive />
            <Row
              label="Past Profit Received"
              value={fmt(member.past_profit)}
              positive
              muted={!profitGiven}
            />
            <Row
              label="Expense Share"
              value={`- ${fmt(member.total_expense_share)}`}
              negative
            />
            {member.advance_outstanding > 0 && (
              <Row
                label="Advance Outstanding"
                value={`- ${fmt(member.advance_outstanding)}`}
                negative
              />
            )}
            {member.loan_outstanding > 0 && (
              <Row
                label="Loan Outstanding"
                value={`- ${fmt(member.loan_outstanding)}`}
                negative
              />
            )}
            <div className="p-3 bg-primary/5 flex items-center justify-between">
              <span className="font-semibold">Net Payable</span>
              <span className="text-xl font-bold">{fmt(netPayable)}</span>
            </div>
          </div>

          {/* Blockers warning */}
          {member.has_blockers && (
            <div className="bg-destructive/10 text-destructive p-3 rounded text-sm">
              <strong>Cannot settle:</strong> Member has outstanding advance
              ({fmt(member.advance_outstanding)}) or loan (
              {fmt(member.loan_outstanding)}). Settle those first.
            </div>
          )}

          {/* Profit toggle */}
          {member.past_profit > 0 && (
            <div className="border rounded-md p-3 space-y-2">
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="profit_given"
                  checked={profitGiven}
                  onChange={(e) => setProfitGiven(e.target.checked)}
                  className="h-4 w-4"
                  disabled={isPending}
                />
                <label htmlFor="profit_given" className="text-sm font-medium">
                  Give profit ({fmt(member.past_profit)})
                </label>
              </div>
              {!profitGiven && (
                <div className="bg-orange-50 border border-orange-200 rounded p-2 text-xs text-orange-800">
                  Profit will NOT be given. A pooled profit entry of{' '}
                  {fmt(member.past_profit)} will be created for redistribution
                  among remaining members (you can distribute it from the
                  Profit page).
                </div>
              )}
            </div>
          )}

          {/* Settlement method */}
          <div className="border-t pt-4 space-y-3">
            <p className="text-sm font-medium">Settlement Payment</p>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Method</Label>
                <Select
                  value={method}
                  onValueChange={(v) => {
                    if (v === 'cash' || v === 'bkash' || v === 'nagad' || v === 'rocket' || v === 'bank') {
                      setMethod(v)
                    }
                  }}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {exitPaymentMethods.map((m) => (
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
                  <Input
                    value={cashCode}
                    onChange={(e) => setCashCode(e.target.value)}
                    disabled={isPending}
                  />
                </div>
              ) : (
                <div className="space-y-2">
                  <Label>Transaction No (optional)</Label>
                  <Input
                    value={transactionNo}
                    onChange={(e) => setTransactionNo(e.target.value)}
                    disabled={isPending}
                  />
                </div>
              )}
            </div>
            <div className="space-y-2">
              <Label>Note (optional)</Label>
              <Textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={2}
                disabled={isPending}
              />
            </div>
          </div>

          {error && (
            <p className="text-sm text-destructive bg-destructive/10 p-2 rounded">
              {error}
            </p>
          )}

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={onSubmit}
              disabled={isPending || member.has_blockers}
            >
              {isPending ? 'Processing...' : 'Confirm Exit & Settle'}
            </Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function Row({
  label,
  value,
  positive,
  negative,
  muted,
}: {
  label: string
  value: string
  positive?: boolean
  negative?: boolean
  muted?: boolean
}) {
  return (
    <div className={`flex items-center justify-between p-3 text-sm ${muted ? 'opacity-50' : ''}`}>
      <span className="text-muted-foreground">{label}</span>
      <span
        className={`font-medium ${
          positive
            ? 'text-green-600'
            : negative
            ? 'text-destructive'
            : ''
        }`}
      >
        {value}
      </span>
    </div>
  )
}