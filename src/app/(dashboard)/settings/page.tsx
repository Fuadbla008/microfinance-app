import { requireSuperAdmin } from '@/lib/auth/guards'
import { PlaceholderPage } from '@/components/shared/placeholder-page'

export default async function SettingsPage() {
  await requireSuperAdmin()
  return (
    <PlaceholderPage
      title="Settings"
      description="Somity settings — interest rate, EMI day, advance percentage"
      step="Step 11"
    />
  )
}