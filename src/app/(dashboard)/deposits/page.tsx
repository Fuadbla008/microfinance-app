import Link from 'next/link'
import { Plus } from 'lucide-react'
import { requireAuth } from '@/lib/auth/guards'
import { listDeposits, getBalanceBreakdown } from '@/lib/deposits/queries'
import { BalanceCard } from '@/components/deposits/balance-card'
import { DepositTable } from '@/components/deposits/deposit-table'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export default async function DepositsPage() {
  const profile = await requireAuth()
  const { deposits, profileMap } = await listDeposits(profile)
  const breakdown = await getBalanceBreakdown(profile.id)

  const isAdmin = profile.role === 'admin' || profile.role === 'super_admin'

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Deposits</h1>
          <p className="text-muted-foreground">
            {isAdmin ? "All members' deposits" : 'Your deposit history'}
          </p>
        </div>
        <Link href="/deposits/new" className={cn(buttonVariants())}>
          <Plus className="h-4 w-4 mr-1" /> New Deposit
        </Link>
      </div>

      <BalanceCard breakdown={breakdown} />

      <DepositTable
        deposits={deposits}
        profileMap={profileMap}
        currentUser={profile}
      />
    </div>
  )
}