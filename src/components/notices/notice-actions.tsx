'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { toast } from 'sonner'
import { Pencil, Trash2 } from 'lucide-react'
import { deleteNoticeAction } from '@/lib/notices/actions'
import { Button, buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

export function NoticeActions({
  noticeId,
  canEdit,
  canDelete,
}: {
  noticeId: string
  canEdit: boolean
  canDelete: boolean
}) {
  const router = useRouter()
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [isPending, startTransition] = useTransition()

  const onDelete = () => {
    startTransition(async () => {
      const result = await deleteNoticeAction({ id: noticeId })
      if (result?.error) {
        toast.error(result.error)
      } else {
        toast.success('Notice deleted')
        setConfirmDelete(false)
        router.push('/notices')
        router.refresh()
      }
    })
  }

  return (
    <div className="flex gap-2">
      {canEdit && (
        <Link
          href={`/notices/${noticeId}/edit`}
          className={cn(buttonVariants({ variant: 'outline', size: 'sm' }))}
        >
          <Pencil className="h-3.5 w-3.5 mr-1" /> Edit
        </Link>
      )}
      {canDelete && (
        <Button
          variant="destructive"
          size="sm"
          onClick={() => setConfirmDelete(true)}
        >
          <Trash2 className="h-3.5 w-3.5 mr-1" /> Delete
        </Button>
      )}

      <Dialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-destructive">Delete Notice</DialogTitle>
            <DialogDescription>
              This will remove the notice and all its read receipts.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setConfirmDelete(false)}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button variant="destructive" onClick={onDelete} disabled={isPending}>
              {isPending ? 'Deleting...' : 'Delete'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}