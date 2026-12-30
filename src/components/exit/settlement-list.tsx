'use client'

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import type { ExitSettlement } from '@/lib/exit/queries'

export function SettlementList({
  settlements,
}: {
  settlements: ExitSettlement[]
}) {
  const fmt = (n: number) =>
    `৳ ${Number(n).toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`

  const formatDate = (s: string) =>
    new Date(s).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })

  if (settlements.length === 0) {
    return (
      <div className="border-2 border-dashed rounded-lg p-12 text-center">
        <p className="text-muted-foreground">No settlements yet</p>
      </div>
    )
  }

  return (
    <div className="border rounded-lg overflow-hidden overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Member</TableHead>
            <TableHead>Settled On</TableHead>
            <TableHead>Deposits</TableHead>
            <TableHead>Profit</TableHead>
            <TableHead>Net Payable</TableHead>
            <TableHead>Method</TableHead>
            <TableHead>Note</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {settlements.map((s) => (
            <TableRow key={s.id}>
              <TableCell>
                <div className="text-sm">
                  <p className="font-medium">{s.member_name}</p>
                  <p className="text-xs text-muted-foreground font-mono">
                    {s.member_code}
                  </p>
                </div>
              </TableCell>
              <TableCell className="whitespace-nowrap text-sm">
                {formatDate(s.settled_at)}
              </TableCell>
              <TableCell className="text-sm">{fmt(s.total_deposits)}</TableCell>
              <TableCell>
                {s.profit_given ? (
                  <Badge variant="default" className="text-xs">
                    Given {fmt(s.profit_amount)}
                  </Badge>
                ) : (
                  <Badge variant="secondary" className="text-xs">
                    Not given ({fmt(s.past_profit_received)})
                  </Badge>
                )}
              </TableCell>
              <TableCell className="font-medium">{fmt(s.net_payable)}</TableCell>
              <TableCell className="text-sm capitalize">
                {s.settlement_method || '—'}
              </TableCell>
              <TableCell className="text-sm max-w-xs truncate">
                {s.note || '—'}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}