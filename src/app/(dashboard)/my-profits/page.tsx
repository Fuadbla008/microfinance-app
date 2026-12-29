import { requireAuth } from '@/lib/auth/guards'
import { listProfitEntries } from '@/lib/profits/queries'
import { createClient } from '@/lib/supabase/server'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import Link from 'next/link'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export default async function MyProfitsPage() {
  const profile = await requireAuth()
  const entries = await listProfitEntries(profile)
  const supabase = await createClient()

  const { data: myDistributions } = await supabase
    .from('profit_distributions')
    .select('id, amount, profit_entry_id, created_at')
    .eq('member_id', profile.id)
    .order('created_at', { ascending: false })

  const entryMap = Object.fromEntries(entries.map((e) => [e.id, e]))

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

  const totalProfit = (myDistributions || []).reduce(
    (s, d) => s + Number(d.amount),
    0
  )

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">My Profit</h1>
        <p className="text-muted-foreground">
          Profit shares distributed to you
        </p>
      </div>

      <Card className="bg-primary/5 border-primary/20">
        <CardHeader>
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Total Profit Received
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-bold text-green-600">
            {fmt(totalProfit)}
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            Across {(myDistributions || []).length} distribution(s)
          </p>
        </CardContent>
      </Card>

      {myDistributions && myDistributions.length > 0 ? (
        <div className="border rounded-lg overflow-hidden overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Period</TableHead>
                <TableHead>Distributed On</TableHead>
                <TableHead>My Share</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {myDistributions.map((d) => {
                const entry = entryMap[d.profit_entry_id]
                return (
                  <TableRow key={d.id}>
                    <TableCell className="font-medium">
                      {entry?.period || '—'}
                    </TableCell>
                    <TableCell className="text-sm">
                      {formatDate(d.created_at)}
                    </TableCell>
                    <TableCell className="font-medium text-green-600">
                      + {fmt(Number(d.amount))}
                    </TableCell>
                    <TableCell>
                      <Link
                        href={`/my-profits/${d.profit_entry_id}`}
                        className={cn(
                          buttonVariants({ variant: 'outline', size: 'sm' })
                        )}
                      >
                        View
                      </Link>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </div>
      ) : (
        <div className="border-2 border-dashed rounded-lg p-12 text-center">
          <p className="text-muted-foreground">
            No profit distributions yet
          </p>
        </div>
      )}
    </div>
  )
}