import { requireAdmin } from '@/lib/auth/guards'
import { PlaceholderPage } from '@/components/shared/placeholder-page'

export default async function ProfitsPage() {
  await requireAdmin()
  return (
    <PlaceholderPage
      title="Profit"
      description="Monthly profit entries and year-end distribution"
      step="Step 10"
    />
  )
}