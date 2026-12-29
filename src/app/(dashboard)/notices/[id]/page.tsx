import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { requireAuth } from '@/lib/auth/guards'
import {
  getNoticeDetail,
  markNoticeReadInDb,
} from '@/lib/notices/queries'
import { NoticeActions } from '@/components/notices/notice-actions'
import { Badge } from '@/components/ui/badge'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export default async function NoticeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const profile = await requireAuth()
  const { id } = await params
  const notice = await getNoticeDetail(id, profile.id)
  if (!notice) notFound()

  // Auto-mark as read (idempotent)
  if (!notice.is_read) {
    await markNoticeReadInDb(id, profile.id)
  }

  const isAdmin =
    profile.role === 'admin' || profile.role === 'super_admin'
  const isSuperAdmin = profile.role === 'super_admin'

  const formatDateTime = (s: string) =>
    new Date(s).toLocaleString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })

  const priorityVariant = (p: string) =>
    p === 'urgent'
      ? 'destructive'
      : p === 'important'
      ? 'default'
      : 'outline'

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center justify-between">
        <Link
          href="/notices"
          className={cn(buttonVariants({ variant: 'outline', size: 'sm' }))}
        >
          <ArrowLeft className="h-4 w-4 mr-1" /> Back to Notices
        </Link>
        <NoticeActions
          noticeId={notice.id}
          canEdit={isAdmin}
          canDelete={isSuperAdmin}
        />
      </div>

      <div>
        <div className="flex items-center gap-2 mb-3 flex-wrap">
          <Badge variant={priorityVariant(notice.priority)}>
            {notice.priority}
          </Badge>
          {notice.send_sms && (
            <Badge variant="outline" className="text-xs">
              SMS sent
            </Badge>
          )}
          {notice.expires_at && (
            <Badge variant="outline" className="text-xs">
              Expires: {formatDateTime(notice.expires_at)}
            </Badge>
          )}
        </div>

        <h1 className="text-3xl font-bold">{notice.title}</h1>
        <div className="text-sm text-muted-foreground mt-2 flex items-center gap-2 flex-wrap">
          <span>By {notice.author_name}</span>
          <span>—</span>
          <span>{formatDateTime(notice.published_at)}</span>
          <span>—</span>
          <span>
            {notice.read_count}/{notice.total_members} members read
          </span>
        </div>
      </div>

      <div className="border rounded-lg p-6 bg-card whitespace-pre-wrap">
        {notice.body}
      </div>
    </div>
  )
}