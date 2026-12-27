import { requireAuth } from '@/lib/auth/guards'
import { PlaceholderPage } from '@/components/shared/placeholder-page'

export default async function HistoryPage() {
  await requireAuth()
  return (
    <PlaceholderPage
      title="My History"
      description="Full transaction history and audit trail"
      step="Step 5"
    />
  )
}