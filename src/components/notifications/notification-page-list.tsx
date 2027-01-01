'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import { Button, buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import {
  markAllNotificationsReadAction,
  markNotificationReadAction,
} from '@/lib/notifications/actions'
import {
  buildNotificationHref,
  type Notification,
} from '@/lib/notifications/queries'
import type { Profile } from '@/lib/auth/guards'

export function NotificationPageList({
  notifications,
  role,
  currentPage,
  totalPages,
  total,
  onlyUnread,
}: {
  notifications: Notification[]
  role: Profile['role']
  currentPage: number
  totalPages: number
  total: number
  onlyUnread: boolean
}) {
  const router = useRouter()
  const [items, setItems] = useState<Notification[]>(notifications)
  const [isPending, startTransition] = useTransition()

  const unreadCount = items.filter((n) => !n.is_read).length

  const handleClick = async (n: Notification) => {
    if (!n.is_read) {
      await markNotificationReadAction(n.id)
      setItems((prev) =>
        prev.map((x) => (x.id === n.id ? { ...x, is_read: true } : x))
      )
    }
    const href = buildNotificationHref(n, role)
    if (href) {
      router.push(href)
    }
  }

  const handleMarkAll = () => {
    startTransition(async () => {
      const result = await markAllNotificationsReadAction()
      if (result?.error) {
        toast.error(result.error)
      } else {
        setItems((prev) => prev.map((x) => ({ ...x, is_read: true })))
        toast.success('All notifications marked as read')
      }
    })
  }

  const buildPageUrl = (p: number) => {
    const params = new URLSearchParams()
    if (p > 1) params.set('page', String(p))
    if (onlyUnread) params.set('only_unread', '1')
    const q = params.toString()
    return q ? `/notifications?${q}` : '/notifications'
  }

  const buildFilterUrl = (unread: boolean) => {
    const params = new URLSearchParams()
    if (unread) params.set('only_unread', '1')
    const q = params.toString()
    return q ? `/notifications?${q}` : '/notifications'
  }

  const formatDateTime = (s: string) =>
    new Date(s).toLocaleString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })

  const typeVariant = (
    t: string | null
  ): 'default' | 'secondary' | 'destructive' | 'outline' => {
    if (!t) return 'outline'
    if (t.includes('reject')) return 'destructive'
    if (
      t.includes('approve') ||
      t.includes('disburse') ||
      t.includes('distribution')
    )
      return 'default'
    return 'secondary'
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex gap-2">
          <Link
            href={buildFilterUrl(false)}
            className={cn(
              buttonVariants({
                variant: onlyUnread ? 'outline' : 'default',
                size: 'sm',
              })
            )}
          >
            All ({total})
          </Link>
          <Link
            href={buildFilterUrl(true)}
            className={cn(
              buttonVariants({
                variant: onlyUnread ? 'default' : 'outline',
                size: 'sm',
              })
            )}
          >
            Unread
          </Link>
        </div>
        {unreadCount > 0 && (
          <Button
            variant="outline"
            size="sm"
            onClick={handleMarkAll}
            disabled={isPending}
          >
            {isPending ? 'Marking...' : 'Mark all read'}
          </Button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="border-2 border-dashed rounded-lg p-12 text-center">
          <p className="text-muted-foreground">
            {onlyUnread ? 'No unread notifications' : 'No notifications yet'}
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {items.map((n) => {
            const href = buildNotificationHref(n, role)
            const clickable = href !== null || !n.is_read
            return (
              <button
                type="button"
                key={n.id}
                disabled={!clickable}
                onClick={() => clickable && handleClick(n)}
                className={cn(
                  'w-full text-left p-4 border rounded-lg transition-colors flex items-start gap-3',
                  clickable && 'hover:bg-muted/50 cursor-pointer',
                  !n.is_read && 'bg-primary/5 border-primary/20'
                )}
              >
                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge
                      variant={typeVariant(n.type)}
                      className="text-xs capitalize"
                    >
                      {(n.type || 'info').replace('_', ' ')}
                    </Badge>
                    {!n.is_read && (
                      <Badge variant="secondary" className="text-xs">
                        New
                      </Badge>
                    )}
                  </div>
                  <p className="font-medium">{n.title}</p>
                  {n.body && (
                    <p className="text-sm text-muted-foreground">{n.body}</p>
                  )}
                  <p className="text-xs text-muted-foreground">
                    {formatDateTime(n.created_at)}
                  </p>
                </div>
                {!n.is_read && (
                  <span className="h-2.5 w-2.5 rounded-full bg-primary mt-1.5 flex-shrink-0" />
                )}
              </button>
            )
          })}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Page {currentPage} of {totalPages}
          </p>
          <div className="flex gap-2">
            <Link
              href={buildPageUrl(currentPage - 1)}
              className={cn(
                buttonVariants({ variant: 'outline', size: 'sm' }),
                currentPage <= 1 && 'pointer-events-none opacity-50'
              )}
            >
              Previous
            </Link>
            <Link
              href={buildPageUrl(currentPage + 1)}
              className={cn(
                buttonVariants({ variant: 'outline', size: 'sm' }),
                currentPage >= totalPages && 'pointer-events-none opacity-50'
              )}
            >
              Next
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}