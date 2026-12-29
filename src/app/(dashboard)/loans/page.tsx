import Link from 'next/link'
import { Plus } from 'lucide-react'
import { requireAuth } from '@/lib/auth/guards'
import { listLoans } from '@/lib/loans/queries'
import { LoanTable } from '@/components/loans/loan-table'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export default async function LoansPage() {
  const profile = await requireAuth()
  const loans = await listLoans(profile)
  const isAdmin =
    profile.role === 'admin' || profile.role === 'super_admin'

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Loans</h1>
          <p className="text-muted-foreground">
            {isAdmin
              ? "All members' loans"
              : 'Your loans and loan requests'}
          </p>
        </div>
        {!isAdmin && (
          <Link href="/loans/new" className={cn(buttonVariants())}>
            <Plus className="h-4 w-4 mr-1" /> Request Loan
          </Link>
        )}
      </div>

      <LoanTable loans={loans} currentUser={profile} />
    </div>
  )
}