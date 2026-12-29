import Link from 'next/link'
import { Plus } from 'lucide-react'
import { requireAuth } from '@/lib/auth/guards'
import { listExpenses } from '@/lib/expenses/queries'
import { ExpenseTable } from '@/components/expenses/expense-table'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

export default async function ExpensesPage() {
  const profile = await requireAuth()
  const expenses = await listExpenses(profile.id)
  const isAdmin =
    profile.role === 'admin' || profile.role === 'super_admin'

  const fmt = (n: number) =>
    `৳ ${Number(n).toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`

  const totalExpense = expenses.reduce((s, e) => s + e.amount, 0)
  const myTotal = expenses.reduce((s, e) => s + (e.my_share ?? 0), 0)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Expenses</h1>
          <p className="text-muted-foreground">
            Somity expenses — auto-split equally among all active members
          </p>
        </div>
        {isAdmin && (
          <Link href="/expenses/new" className={cn(buttonVariants())}>
            <Plus className="h-4 w-4 mr-1" /> New Expense
          </Link>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Expenses
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{fmt(totalExpense)}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Your Total Share
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-destructive">
              - {fmt(myTotal)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Expense Count
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{expenses.length}</p>
          </CardContent>
        </Card>
      </div>

      <ExpenseTable expenses={expenses} />
    </div>
  )
}