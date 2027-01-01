// src/components/notifications/notification-page-list.tsx
'use client'

import { useState, useTransition } from 'react'
import { getNotificationsClient } from '@/lib/notifications/queries.client'
import { markNotificationReadAction } from '@/lib/notifications/actions'
import type { Notification } from '@/lib/notifications/types'

interface Props {
  initialNotifications: Notification[]
}

export function NotificationPageList({ initialNotifications }: Props) {
  const [notifications, setNotifications] = useState<Notification[]>(initialNotifications)
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  const unreadCount = notifications.filter((n) => !n.is_read).length

  function handleRefresh() {
    setError(null)
    startTransition(async () => {
      try {
        const fresh = await getNotificationsClient()
        setNotifications(fresh)
      } catch (err) {
        console.error('Refresh failed:', err)
        setError(err instanceof Error ? err.message : 'Refresh failed')
      }
    })
  }

  function handleMarkAsRead(id: string) {
    // optimistic UI update
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, is_read: true } : n))
    )
    startTransition(async () => {
      const result = await markNotificationReadAction(id)
      if (result?.error) {
        setError(result.error)
        setNotifications((prev) =>
          prev.map((n) => (n.id === id ? { ...n, is_read: false } : n))
        )
      }
    })
  }

  if (notifications.length === 0) {
    return (
      <div className="rounded-md border border-dashed border-gray-300 p-8 text-center text-gray-500">
        <p className="text-sm">No notifications yet.</p>
        <button
          onClick={handleRefresh}
          disabled={isPending}
          className="mt-4 rounded-md border px-3 py-1.5 text-sm hover:bg-gray-50 disabled:opacity-50"
        >
          {isPending ? 'Loading…' : 'Refresh'}
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-600">
          {unreadCount > 0 ? (
            <>
              <span className="font-medium text-gray-900">{unreadCount}</span> unread
            </>
          ) : (
            'All caught up'
          )}
        </p>
        <button
          onClick={handleRefresh}
          disabled={isPending}
          className="rounded-md border px-3 py-1.5 text-sm hover:bg-gray-50 disabled:opacity-50"
        >
          {isPending ? 'Loading…' : 'Refresh'}
        </button>
      </div>

      {/* Error banner */}
      {error && (
        <div className="rounded-md bg-red-50 border border-red-200 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* List */}
      <ul className="divide-y divide-gray-200 rounded-lg border border-gray-200 bg-white">
        {notifications.map((n) => (
          <li
            key={n.id}
            className={`flex items-start gap-3 p-4 ${
              n.is_read ? 'opacity-70' : 'bg-blue-50/40'
            }`}
          >
            {/* Unread dot */}
            <span
              className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                n.is_read ? 'bg-transparent' : 'bg-blue-500'
              }`}
              aria-hidden="true"
            />

            <div className="min-w-0 flex-1">
              <p className={`text-sm ${n.is_read ? 'font-normal' : 'font-semibold'}`}>
                {n.title}
              </p>
              {n.body && (
                <p className="mt-0.5 text-sm text-gray-600">{n.body}</p>
              )}
              <p className="mt-1 text-xs text-gray-400">
                {formatRelativeTime(n.created_at)}
              </p>
            </div>

            {!n.is_read && (
              <button
                onClick={() => handleMarkAsRead(n.id)}
                className="shrink-0 rounded-md border px-2.5 py-1 text-xs text-gray-600 hover:bg-gray-50"
              >
                Mark read
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}

// ছোট helper — আপনার utils-এ থাকলে সেখান থেকে ইমপোর্ট করুন
function formatRelativeTime(iso: string): string {
  const then = new Date(iso).getTime()
  const now = Date.now()
  const diffSec = Math.round((now - then) / 1000)

  if (diffSec < 60) return 'just now'
  const diffMin = Math.round(diffSec / 60)
  if (diffMin < 60) return `${diffMin}m ago`
  const diffHr = Math.round(diffMin / 60)
  if (diffHr < 24) return `${diffHr}h ago`
  const diffDay = Math.round(diffHr / 24)
  if (diffDay < 7) return `${diffDay}d ago`

  return new Date(iso).toLocaleDateString()
}