'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { Bell } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import {
  markAllNotificationsReadAction,
  markNotificationReadAction,
} from '@/lib/notices/actions'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import type { Notification } from '@/lib/notices/queries'

export function NotificationBell() {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [open, setOpen] = useState(false)

  const fetchNotifications = useCallback(async () => {
    const supabase = createClient()
    const { data } = await supabase
      .from('notifications')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(10)
    if (data) setNotifications(data as Notification[])
  }, [])

  useEffect(() => {
    fetchNotifications()
    const id = setInterval(fetchNotifications, 30000)
    return () => clearInterval(id)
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
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="icon" className="relative">
          <Bell className="h-4 w-4" />
          {unread > 0 && (
            <span className="absolute -top-1 -right-1 h-4 min-w-[16px] px-1 rounded-full bg-destructive text-destructive-foreground text-[10px] font-bold flex items-center justify-center">
              {unread > 9 ? '9+' : unread}
            </span>
          )}
        </Button>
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
            {notifications.map((n) => {
              const refLink =
                n.ref_table === 'notices' && n.ref_id
                  ? `/notices/${n.ref_id}`
                  : null
              return refLink ? (
                <DropdownMenuItem
                  key={n.id}
                  asChild
                  onSelect={() => handleClickNotification(n)}
                >
                  <Link
                    href={refLink}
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
                  </Link>
                </DropdownMenuItem>
              ) : (
                <DropdownMenuItem
                  key={n.id}
                  onSelect={() => handleClickNotification(n)}
                  className={!n.is_read ? 'bg-muted/40' : ''}
                >
                  <div className="flex flex-col items-start gap-0.5">
                    <span className="text-sm font-medium leading-tight">
                      {n.title}
                    </span>
                    <span className="text-[10px] text-muted-foreground">
                      {formatTime(n.created_at)}
                    </span>
                  </div>
                </DropdownMenuItem>
              )
            })}
          </div>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}