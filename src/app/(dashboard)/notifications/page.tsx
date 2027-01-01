import { requireAuth } from '@/lib/auth/guards'
import { listNotificationsPaginated } from '@/lib/notifications/queries'
import { NotificationPageList } from '@/components/notifications/notification-page-list'

export default async function NotificationsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; only_unread?: string }>
}) {
  const profile = await requireAuth()
  const sp = await searchParams
  const page = Math.max(1, parseInt(sp.page || '1', 10) || 1)
  const onlyUnread = sp.only_unread === '1'
  const limit = 20
  const offset = (page - 1) * limit

  const { notifications, total } = await listNotificationsPaginated(
    profile.id,
    { limit, offset, onlyUnread }
  )

  const totalPages = Math.max(1, Math.ceil(total / limit))

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Notifications</h1>
        <p className="text-muted-foreground">
          All your notifications from the somity
        </p>
      </div>

      <NotificationPageList
        key={`p-${page}-u-${onlyUnread ? '1' : '0'}`}
        notifications={notifications}
        role={profile.role}
        currentPage={page}
        totalPages={totalPages}
        total={total}
        onlyUnread={onlyUnread}
      />
    </div>
  )
}