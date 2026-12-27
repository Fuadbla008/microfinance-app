import { requireAuth } from '@/lib/auth/guards'
import { PlaceholderPage } from '@/components/shared/placeholder-page'

export default async function LoansPage() {
  await requireAuth()
  return (
    <PlaceholderPage
      title="Loans"
      description="Request and manage your loans"
      step="Step 8"
    />
  )
}