import { notFound } from 'next/navigation'
import { requireAdmin } from '@/lib/auth/guards'
import { getNoticeDetail } from '@/lib/notices/queries'
import { NoticeForm } from '@/components/notices/notice-form'
import type { NoticePriority } from '@/lib/validations/notice'

export default async function EditNoticePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const profile = await requireAdmin()
  const { id } = await params
  const notice = await getNoticeDetail(id, profile.id)
  if (!notice) notFound()

  return (
    <div className="max-w-2xl">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Edit Notice</h1>
        <p className="text-muted-foreground">
          Update the notice content. Existing read receipts remain unchanged.
        </p>
      </div>
      <NoticeForm
        mode="edit"
        notice={{
          id: notice.id,
          title: notice.title,
          body: notice.body,
          priority: notice.priority as NoticePriority,
          expires_at: notice.expires_at,
        }}
      />
    </div>
  )
}