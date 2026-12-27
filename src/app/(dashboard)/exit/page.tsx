import { requireSuperAdmin } from '@/lib/auth/guards'
import { PlaceholderPage } from '@/components/shared/placeholder-page'

export default async function ExitPage() {
  await requireSuperAdmin()
  return (
    <PlaceholderPage
      title="Exit Members"
      description="Process member exit settlements"
      step="Step 11"
    />
  )
}