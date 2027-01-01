import Link from 'next/link'
import { requireAdmin } from '@/lib/auth/guards'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export default async function ReportsPage() {
  await requireAdmin()

  const reports = [
    {
      title: 'Cash Book',
      description: 'All money movements with running balance',
      href: '/reports/cash-book',
    },
    {
      title: 'Loan Portfolio',
      description: 'Active loans with outstanding amounts',
      href: '/reports/loan-portfolio',
    },
    {
      title: 'Defaulters',
      description: 'Members with overdue installments',
      href: '/reports/defaulters',
    },
    {
      title: 'Collection Summary',
      description: 'Monthly deposits, loan payments, advance repayments',
      href: '/reports/collections',
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Reports</h1>
        <p className="text-muted-foreground">
          Financial and operational reports
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {reports.map((r) => (
          <Card key={r.href}>
            <CardHeader>
              <CardTitle>{r.title}</CardTitle>
              <CardDescription>{r.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <Link
                href={r.href}
                className={cn(buttonVariants({ variant: 'outline', size: 'sm' }))}
              >
                Open Report
              </Link>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}