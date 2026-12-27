import { requireAdmin } from '@/lib/auth/guards'
import { PlaceholderPage } from '@/components/shared/placeholder-page'

export default async function ExpensesPage() {
  await requireAdmin()
  return (
    <PlaceholderPage
      title="Expenses"
      description="Somity expenses — auto-split across all members"
      step="Step 6"
    />
  )
}