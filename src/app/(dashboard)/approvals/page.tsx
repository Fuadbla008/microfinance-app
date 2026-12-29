import { requireAdmin } from '@/lib/auth/guards'
import { listPendingLoanRequests } from '@/lib/loans/queries'
import { listPendingAdvanceRequests } from '@/lib/advances/queries'
import { PendingLoansTable } from '@/components/loans/pending-loans-table'
import { PendingAdvancesTable } from '@/components/advances/pending-advances-table'

export default async function ApprovalsPage() {
  await requireAdmin()
  const [pendingLoans, pendingAdvances] = await Promise.all([
    listPendingLoanRequests(),
    listPendingAdvanceRequests(),
  ])

  const requestedLoans = pendingLoans.filter((l) => l.status === 'requested')
  const approvedLoans = pendingLoans.filter((l) => l.status === 'approved')

  const requestedAdvances = pendingAdvances.filter(
    (a) => a.status === 'requested'
  )
  const approvedAdvances = pendingAdvances.filter(
    (a) => a.status === 'approved'
  )

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Approvals</h1>
        <p className="text-muted-foreground">
          Pending loan and advance requests
        </p>
      </div>

      <section>
        <h2 className="text-xl font-semibold mb-3">
          Advance Requests ({requestedAdvances.length})
        </h2>
        <PendingAdvancesTable advances={requestedAdvances} />

        {approvedAdvances.length > 0 && (
          <>
            <h3 className="text-lg font-semibold mt-6 mb-3">
              Approved Advances — awaiting disbursement (
              {approvedAdvances.length})
            </h3>
            <p className="text-sm text-muted-foreground mb-3">
              Open each advance to disburse
            </p>
            <PendingAdvancesTable advances={approvedAdvances} />
          </>
        )}
      </section>

      <section>
        <h2 className="text-xl font-semibold mb-3">
          Loan Requests ({requestedLoans.length})
        </h2>
        <PendingLoansTable loans={requestedLoans} />

        {approvedLoans.length > 0 && (
          <>
            <h3 className="text-lg font-semibold mt-6 mb-3">
              Approved Loans — awaiting EMI setup / disbursement (
              {approvedLoans.length})
            </h3>
            <p className="text-sm text-muted-foreground mb-3">
              Open each loan to setup EMI or disburse
            </p>
            <PendingLoansTable loans={approvedLoans} />
          </>
        )}
      </section>
    </div>
  )
}