import { requireAdmin } from '@/lib/auth/guards'
import { ProfitForm } from '@/components/profits/profit-form'

export default async function NewProfitPage() {
  await requireAdmin()

  return (
    <div className="max-w-xl">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">New Profit Entry</h1>
        <p className="text-muted-foreground">
          Add profit to the pool. Distribution happens separately when Super
          Admin confirms.
        </p>
      </div>
      <ProfitForm />
    </div>
  )
}