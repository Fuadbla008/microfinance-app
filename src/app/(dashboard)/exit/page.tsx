import { requireSuperAdmin } from '@/lib/auth/guards'
import {
  listActiveMembersForExit,
  listExitSettlements,
} from '@/lib/exit/queries'
import { ExitMemberList } from '@/components/exit/exit-member-list'
import { SettlementList } from '@/components/exit/settlement-list'

export default async function ExitPage() {
  await requireSuperAdmin()

  const [members, settlements] = await Promise.all([
    listActiveMembersForExit(),
    listExitSettlements(),
  ])

  const blockers = members.filter((m) => m.has_blockers).length

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Exit Members</h1>
        <p className="text-muted-foreground">
          Process member exit settlements
        </p>
      </div>

      <section>
        <h2 className="text-xl font-semibold mb-3">
          Active Members ({members.length})
        </h2>
        {blockers > 0 && (
          <div className="bg-muted border rounded-md p-3 text-sm mb-3">
            <p>
              <strong>{blockers}</strong> member(s) have outstanding advance or
              loan — settle those first before exiting.
            </p>
          </div>
        )}
        <ExitMemberList members={members} />
      </section>

      <section>
        <h2 className="text-xl font-semibold mb-3">
          Past Settlements ({settlements.length})
        </h2>
        <SettlementList settlements={settlements} />
      </section>
    </div>
  )
}