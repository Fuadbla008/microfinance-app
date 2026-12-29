import { requireAdmin } from '@/lib/auth/guards'
import { NoticeForm } from '@/components/notices/notice-form'

export default async function NewNoticePage() {
  await requireAdmin()

  return (
    <div className="max-w-2xl">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">New Notice</h1>
        <p className="text-muted-foreground">
          Publish an announcement for all members. They&apos;ll receive an
          in-app notification automatically.
        </p>
      </div>
      <NoticeForm mode="create" />
    </div>
  )
}