import { requireAdmin } from '@/lib/auth/guards'
import { ExpenseForm } from '@/components/expenses/expense-form'

export default async function NewExpensePage() {
  await requireAdmin()

  return (
    <div className="max-w-xl">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">New Expense</h1>
        <p className="text-muted-foreground">
          The amount will be split equally across all active members.
        </p>
      </div>
      <ExpenseForm />
    </div>
  )
}