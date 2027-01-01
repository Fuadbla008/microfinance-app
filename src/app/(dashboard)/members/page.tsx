import { requireAdmin } from '@/lib/auth/guards'
import { listAllMembersForAdmin } from '@/lib/reports/queries'
import { MemberTable } from '@/components/members/member-table'

export default async function MembersPage() {
  await requireAdmin()
  const members = await listAllMembersForAdmin()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Members</h1>
        <p className="text-muted-foreground">
          All members of the somity
        </p>
      </div>

      <MemberTable members={members} />
    </div>
  )
}