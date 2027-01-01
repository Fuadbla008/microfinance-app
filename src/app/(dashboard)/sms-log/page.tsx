import { requireAdmin } from '@/lib/auth/guards'
import { listSmsLog } from '@/lib/sms/queries'
import { SmsLogViewer } from '@/components/sms/sms-log-viewer'

export default async function SmsLogPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; template?: string }>
}) {
  await requireAdmin()
  const sp = await searchParams

  const logs = await listSmsLog({
    status: sp.status,
    template: sp.template,
  })

  const queued = logs.filter((l) => l.status === 'queued').length
  const sent = logs.filter((l) => l.status === 'sent').length
  const failed = logs.filter((l) => l.status === 'failed').length

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">SMS Log</h1>
        <p className="text-muted-foreground">
          Queued and sent SMS notifications
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="border rounded-lg p-4">
          <p className="text-xs text-muted-foreground uppercase">Queued</p>
          <p className="text-2xl font-bold text-orange-600">{queued}</p>
        </div>
        <div className="border rounded-lg p-4">
          <p className="text-xs text-muted-foreground uppercase">Sent</p>
          <p className="text-2xl font-bold text-green-600">{sent}</p>
        </div>
        <div className="border rounded-lg p-4">
          <p className="text-xs text-muted-foreground uppercase">Failed</p>
          <p className="text-2xl font-bold text-destructive">{failed}</p>
        </div>
      </div>

      <SmsLogViewer logs={logs} />
    </div>
  )
}