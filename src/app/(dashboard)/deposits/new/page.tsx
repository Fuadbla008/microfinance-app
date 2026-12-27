import { requireAuth } from '@/lib/auth/guards'
import { getActiveMembers } from '@/lib/deposits/queries'
import { DepositForm } from '@/components/deposits/deposit-form'

export default async function NewDepositPage() {
  const profile = await requireAuth()
  const isAdmin = profile.role === 'admin' || profile.role === 'super_admin'
  const members = isAdmin ? await getActiveMembers() : undefined

  return (
    <div className="max-w-xl">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">New Deposit</h1>
        <p className="text-muted-foreground">
          {isAdmin
            ? 'Record a deposit for any member'
            : 'Record your deposit'}
        </p>
      </div>
      <DepositForm
        canSelectMember={isAdmin}
        members={members}
        defaultMemberId={profile.id}
      />
    </div>
  )
}