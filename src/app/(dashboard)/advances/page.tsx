import { requireAuth } from '@/lib/auth/guards'
import { PlaceholderPage } from '@/components/shared/placeholder-page'

export default async function AdvancesPage() {
  await requireAuth()
  return (
    <PlaceholderPage
      title="Advances"
      description="Request advances from your deposit"
      step="Step 9"
    />
  )
}