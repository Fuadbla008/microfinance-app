import { requireAdmin } from '@/lib/auth/guards'
import { PlaceholderPage } from '@/components/shared/placeholder-page'

export default async function MembersPage() {
  await requireAdmin()
  return (
    <PlaceholderPage
      title="Members"
      description="Manage all somity members"
      step="Step 8"
    />
  )
}