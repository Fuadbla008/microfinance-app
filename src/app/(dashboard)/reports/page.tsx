import { requireAdmin } from '@/lib/auth/guards'
import { PlaceholderPage } from '@/components/shared/placeholder-page'

export default async function ReportsPage() {
  await requireAdmin()
  return (
    <PlaceholderPage
      title="Reports"
      description="Cash book, loan portfolio, defaulter, collection reports"
      step="Step 13"
    />
  )
}