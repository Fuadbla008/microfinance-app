import { requireAuth } from '@/lib/auth/guards'
import { PlaceholderPage } from '@/components/shared/placeholder-page'

export default async function DepositsPage() {
  await requireAuth()
  return (
    <PlaceholderPage
      title="Deposits"
      description="View and manage your deposits"
      step="Step 5"
    />
  )
}