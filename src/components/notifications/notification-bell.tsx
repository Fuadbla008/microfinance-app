'use client'

import { useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Bell } from 'lucide-react'
import {
  markAllNotificationsReadAction,
  markNotificationReadAction,
} from '@/lib/notifications/actions'
import { getNotificationsClient } from '@/lib/notifications/queries.client'
import { buildNotificationHref } from '@/lib/notifications/queries'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import type { Notification } from '@/lib/notifications/queries'
import type { Profile } from '@/lib/auth/guards'

export function NotificationBell({ profile }: { profile: Profile }) {
  const router = useRouter()
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [open, setOpen] = useState(false)

  const fetchNotifications = useCallback(async () => {
    try {
      const data = await getNotificationsClient()
      setNotifications(data.slice(0, 10))
    } catch {
      // Keep the last known notifications if polling fails
    }
  }, [])

  useEffect(() => {
    const initial = setTimeout(() => {
      void fetchNotifications()
    }, 0)
    const id = setInterval(fetchNotifications, 30000)
    return () => {
      clearTimeout(initial)
      clearInterval(id)
    }
  }, [fetchNotifications])

  const unread = notifications.filter((n) => !n.is_read).length

  const handleClickNotification = async (n: Notification) => {
    if (!n.is_read) {
      await markNotificationReadAction(n.id)
      setNotifications((prev) =>
        prev.map((x) => (x.id === n.id ? { ...x, is_read: true } : x))
      )
    }
    setOpen(false)
    const href = buildNotificationHref(n, profile.role)
    if (href) {
      router.push(href)
    }
  }

  const handleMarkAll = async () => {
    const result = await markAllNotificationsReadAction()
    if (!result?.error) {
      setNotifications((prev) =>
        prev.map((x) => ({ ...x, is_read: true }))
      )
    }
  }

  const formatTime = (s: string) =>
    new Date(s).toLocaleString('en-GB', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    })

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger
        className="relative inline-flex h-9 w-9 items-center justify-center rounded-md border border-input bg-background text-sm font-medium ring-offset-background transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50"
        aria-label="Notifications"
      >
        <Bell className="h-4 w-4" />
        {unread > 0 && (
          <span className="absolute -top-1 -right-1 h-4 min-w-[16px] px-1 rounded-full bg-destructive text-destructive-foreground text-[10px] font-bold flex items-center justify-center">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <div className="flex items-center justify-between px-2 py-1.5">
          <DropdownMenuLabel className="p-0">Notifications</DropdownMenuLabel>
          {unread > 0 && (
            <Button
              variant="ghost"
              size="sm"
              className="h-6 text-xs"
              onClick={handleMarkAll}
            >
              Mark all read
            </Button>
          )}
        </div>
        <DropdownMenuSeparator />
        {notifications.length === 0 ? (
          <div className="py-6 text-center text-sm text-muted-foreground">
            No notifications
          </div>
        ) : (
          <div className="max-h-96 overflow-y-auto">
            {notifications.map((n) => (
              <DropdownMenuItem
                key={n.id}
                onSelect={() => handleClickNotification(n)}
                className={`flex flex-col items-start gap-0.5 cursor-pointer ${
                  !n.is_read ? 'bg-muted/40' : ''
                }`}
              >
                <span className="text-sm font-medium leading-tight">
                  {n.title}
                </span>
                {n.body && (
                  <span className="text-xs text-muted-foreground line-clamp-2">
                    {n.body}
                  </span>
                )}
                <span className="text-[10px] text-muted-foreground mt-0.5">
                  {formatTime(n.created_at)}
                </span>
              </DropdownMenuItem>
            ))}
          </div>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onSelect={() => {
            setOpen(false)
            router.push('/notifications')
          }}
          className="justify-center cursor-pointer text-sm font-medium"
        >
          View all notifications
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}