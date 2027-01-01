// src/app/(dashboard)/notifications/page.tsx
import { Suspense } from 'react'
import { io } from 'next/cache'
import { getNotifications } from '@/lib/notifications/queries.server'
import { NotificationPageList } from '@/components/notifications/notification-page-list'
import type { Notification } from '@/lib/notifications/types'

async function NotificationsContent() {
  let notifications: Notification[] = []
  let errorMessage: string | null = null

  // Let React handle io()'s prerender suspension; only catch real data errors.
  await io()

  try {
    notifications = await getNotifications()
  } catch (err) {
    console.error('Failed to load notifications:', err)
    errorMessage = err instanceof Error ? err.message : 'Unknown error'
  }

  if (errorMessage) {
    return (
      <div className="rounded-md bg-red-50 border border-red-200 p-4 text-red-700">
        Could not load notifications: {errorMessage}
      </div>
    )
  }

  return <NotificationPageList initialNotifications={notifications} />
}

export default function NotificationsPage() {
  return (
    <div className="p-6">
      <h1 className="text-xl font-semibold mb-4">Notifications</h1>
      <Suspense
        fallback={
          <div className="text-sm text-muted-foreground">
            Loading notifications…
          </div>
        }
      >
        <NotificationsContent />
      </Suspense>
    </div>
  )
}
