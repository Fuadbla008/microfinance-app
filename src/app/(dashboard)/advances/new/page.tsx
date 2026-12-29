import { redirect } from 'next/navigation'
import { requireAuth } from '@/lib/auth/guards'
import { getAdvanceCapacity } from '@/lib/advances/queries'
import { AdvanceRequestForm } from '@/components/advances/advance-request-form'

export default async function NewAdvancePage() {
  const profile = await requireAuth()

  if (profile.role !== 'member') {
    redirect('/advances')
  }

  const capacity = await getAdvanceCapacity(profile.id)

  return (
    <div className="max-w-xl">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Request Advance</h1>
        <p className="text-muted-foreground">
          Request money from your own deposit balance. Admin approval is
          required.
        </p>
      </div>
      <AdvanceRequestForm capacity={capacity} />
    </div>
  )
}