import { requireAuth } from '@/lib/auth/guards'
import { LoanRequestForm } from '@/components/loans/loan-request-form'

export default async function NewLoanPage() {
  const profile = await requireAuth()

  if (profile.role !== 'member') {
    const { redirect } = await import('next/navigation')
    redirect('/loans')
  }

  return (
    <div className="max-w-xl">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Request Loan</h1>
        <p className="text-muted-foreground">
          Submit a loan request. The admin will review and approve it.
        </p>
      </div>
      <LoanRequestForm />
    </div>
  )
}