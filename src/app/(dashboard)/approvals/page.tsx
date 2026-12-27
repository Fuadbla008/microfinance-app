import { requireAdmin } from '@/lib/auth/guards'
import { PlaceholderPage } from '@/components/shared/placeholder-page'

export default async function ApprovalsPage() {
  await requireAdmin()
  return (
    <PlaceholderPage
      title="Approvals"
      description="Pending loan, advance, and correction requests"
      step="Step 8"
    />
  )
}