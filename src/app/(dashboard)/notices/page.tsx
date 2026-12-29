import Link from 'next/link'
import { Plus } from 'lucide-react'
import { requireAuth } from '@/lib/auth/guards'
import { listNotices } from '@/lib/notices/queries'
import { NoticeList } from '@/components/notices/notice-list'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export default async function NoticesPage() {
  const profile = await requireAuth()
  const notices = await listNotices(profile.id)
  const isAdmin =
    profile.role === 'admin' || profile.role === 'super_admin'

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Notices</h1>
          <p className="text-muted-foreground">
            Announcements from the somity
          </p>
        </div>
        {isAdmin && (
          <Link href="/notices/new" className={cn(buttonVariants())}>
            <Plus className="h-4 w-4 mr-1" /> New Notice
          </Link>
        )}
      </div>

      <NoticeList notices={notices} />
    </div>
  )
}