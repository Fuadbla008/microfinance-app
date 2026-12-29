'use client'

import Link from 'next/link'
import { Badge } from '@/components/ui/badge'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { NoticeWithMeta } from '@/lib/notices/queries'

export function NoticeList({ notices }: { notices: NoticeWithMeta[] }) {
  if (notices.length === 0) {
    return (
      <div className="border-2 border-dashed rounded-lg p-12 text-center">
        <p className="text-muted-foreground">No notices yet</p>
      </div>
    )
  }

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
    <div className="space-y-3">
      {notices.map((n) => (
        <Link
          key={n.id}
          href={`/notices/${n.id}`}
          className="block border rounded-lg p-4 hover:bg-muted/50 transition-colors relative"
        >
          {!n.is_read && (
            <span className="absolute top-4 right-4 h-2.5 w-2.5 rounded-full bg-primary" />
          )}
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <Badge variant={priorityVariant(n.priority)}>{n.priority}</Badge>
            {!n.is_read && (
              <Badge variant="secondary" className="text-xs">
                Unread
              </Badge>
            )}
            {n.send_sms && (
              <Badge variant="outline" className="text-xs">
                SMS
              </Badge>
            )}
          </div>
          <h3 className="text-lg font-semibold mb-1">{n.title}</h3>
          <p className="text-sm text-muted-foreground line-clamp-2 mb-2">
            {n.body}
          </p>
          <div className="text-xs text-muted-foreground flex items-center gap-3 flex-wrap">
            <span>By {n.author_name}</span>
            <span>—</span>
            <span>{formatDateTime(n.published_at)}</span>
            <span>—</span>
            <span>
              {n.read_count}/{n.total_members} read
            </span>
          </div>
        </Link>
      ))}
    </div>
  )
}