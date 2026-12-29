import { requireAdmin } from '@/lib/auth/guards'
import { listPendingLoanRequests } from '@/lib/loans/queries'
import { PendingLoansTable } from '@/components/loans/pending-loans-table'

export default async function ApprovalsPage() {
  await requireAdmin()
  const pending = await listPendingLoanRequests()

  const requested = pending.filter((l) => l.status === 'requested')
  const approved = pending.filter((l) => l.status === 'approved')

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Approvals</h1>
        <p className="text-muted-foreground">
          Pending loan requests and approved loans awaiting EMI setup /
          disbursement
        </p>
      </div>

      <div>
        <h2 className="text-xl font-semibold mb-3">
          Loan Requests ({requested.length})
        </h2>
        <PendingLoansTable loans={requested} />
      </div>

      {approved.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold mb-3">
            Approved — awaiting EMI setup / disbursement ({approved.length})
          </h2>
          <p className="text-sm text-muted-foreground mb-3">
            Open each loan to setup EMI or disburse
          </p>
          <PendingLoansTable loans={approved} />
        </div>
      )}
    </div>
  )
}