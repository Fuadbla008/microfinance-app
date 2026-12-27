import { requireAuth } from '@/lib/auth/guards'
import { PlaceholderPage } from '@/components/shared/placeholder-page'

export default async function NoticesPage() {
  await requireAuth()
  return (
    <PlaceholderPage
      title="Notices"
      description="Announcements from the somity"
      step="Step 7"
    />
  )
}