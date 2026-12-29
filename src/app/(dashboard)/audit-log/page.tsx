import { requireAdmin } from '@/lib/auth/guards'
import { listAuditLogs } from '@/lib/notices/queries'
import { AuditLogViewer } from '@/components/audit/audit-log-viewer'

const ACTIONS = ['create', 'edit', 'delete', 'approve', 'reject', 'void']
const ENTITY_TYPES = ['deposits', 'loans', 'advances', 'profiles']

export default async function AuditLogPage({
  searchParams,
}: {
  searchParams: Promise<{
    action?: string
    entity_type?: string
    member_id?: string
  }>
}) {
  await requireAdmin()
  const sp = await searchParams

  const logs = await listAuditLogs({
    action: sp.action,
    entity_type: sp.entity_type,
    member_id: sp.member_id,
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Audit Log</h1>
        <p className="text-muted-foreground">
          Complete history of all edits and deletions across the system
        </p>
      </div>

      <AuditLogViewer
        logs={logs}
        actions={ACTIONS}
        entityTypes={ENTITY_TYPES}
        showMemberFilter
      />
    </div>
  )
}