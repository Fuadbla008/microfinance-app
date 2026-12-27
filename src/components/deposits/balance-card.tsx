import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { BalanceBreakdown } from '@/lib/deposits/queries'

export function BalanceCard({
  breakdown,
}: {
  breakdown: BalanceBreakdown | null
}) {
  if (!breakdown) return null

  const fmt = (n: number) =>
    `৳ ${Number(n).toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`

  return (
    <div className="grid gap-4 md:grid-cols-3">
      <Card className="md:col-span-1 bg-primary/5 border-primary/20">
        <CardHeader>
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Deposit Balance
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-bold">
            {fmt(breakdown.deposit_balance)}
          </p>
          <p className="text-xs text-muted-foreground mt-2">
            Available for advance: {fmt(breakdown.deposit_balance * 0.9)}
          </p>
        </CardContent>
      </Card>

      <Card className="md:col-span-2">
        <CardHeader>
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Breakdown
          </CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
          <Row label="Deposits" value={fmt(breakdown.total_deposits)} tone="positive" />
          <Row label="Profit" value={fmt(breakdown.total_profit)} tone="positive" />
          <Row
            label="Expense Share"
            value={`- ${fmt(breakdown.total_expense_share)}`}
            tone="negative"
          />
          <Row
            label="Advance Outstanding"
            value={fmt(breakdown.total_advance_outstanding)}
          />
          <Row
            label="Loan Outstanding"
            value={fmt(breakdown.total_loan_outstanding)}
          />
        </CardContent>
      </Card>
    </div>
  )
}

function Row({
  label,
  value,
  tone,
}: {
  label: string
  value: string
  tone?: 'positive' | 'negative'
}) {
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p
        className={`font-semibold ${
          tone === 'positive'
            ? 'text-green-600'
            : tone === 'negative'
            ? 'text-destructive'
            : ''
        }`}
      >
        {value}
      </p>
    </div>
  )
}