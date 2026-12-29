'use client'

import Link from 'next/link'
import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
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
import {
  distributeProfitAction,
  deleteProfitEntryAction,
} from '@/lib/profits/actions'
import type { ProfitEntryWithMeta } from '@/lib/profits/queries'
import type { Profile } from '@/lib/auth/guards'

export function ProfitTable({
  entries,
  currentUser,
}: {
  entries: ProfitEntryWithMeta[]
  currentUser: Profile
}) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [distributeTarget, setDistributeTarget] =
    useState<ProfitEntryWithMeta | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<ProfitEntryWithMeta | null>(
    null
  )

  const isSuperAdmin = currentUser.role === 'super_admin'
  const isMember = currentUser.role === 'member'

  const fmt = (n: number) =>
    `৳ ${Number(n).toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`

  const formatDate = (s: string | null) =>
    s
      ? new Date(s).toLocaleDateString('en-GB', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        })
      : '—'

  const handleDistribute = () => {
    if (!distributeTarget) return
    startTransition(async () => {
      const r = await distributeProfitAction({ id: distributeTarget.id })
      if (r?.error) {
        toast.error(r.error)
      } else {
        toast.success('Profit distributed')
        setDistributeTarget(null)
        router.refresh()
      }
    })
  }

  const handleDelete = () => {
    if (!deleteTarget) return
    startTransition(async () => {
      const r = await deleteProfitEntryAction({
        id: deleteTarget.id,
        reason: 'Deleted by super admin',
      })
      if (r?.error) {
        toast.error(r.error)
      } else {
        toast.success('Profit entry deleted')
        setDeleteTarget(null)
        router.refresh()
      }
    })
  }

  if (entries.length === 0) {
    return (
      <div className="border-2 border-dashed rounded-lg p-12 text-center">
        <p className="text-muted-foreground">No profit entries yet</p>
      </div>
    )
  }

  return (
    <>
      <div className="border rounded-lg overflow-hidden overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Period</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Entered By</TableHead>
              <TableHead>Distributed</TableHead>
              {isMember && <TableHead>My Share</TableHead>}
              <TableHead></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {entries.map((e) => (
              <TableRow key={e.id}>
                <TableCell className="font-medium">{e.period}</TableCell>
                <TableCell className="font-medium">{fmt(e.amount)}</TableCell>
                <TableCell>
                  <Badge
                    variant={e.status === 'distributed' ? 'default' : 'secondary'}
                    className="capitalize"
                  >
                    {e.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-sm">{e.entered_by_name}</TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {formatDate(e.distributed_at)}
                </TableCell>
                {isMember && (
                  <TableCell className="font-medium text-green-600">
                    {e.my_share != null ? fmt(e.my_share) : '—'}
                  </TableCell>
                )}
                <TableCell>
                  <div className="flex gap-2">
                    <Link
                      href={`/profits/${e.id}`}
                      className={cn(
                        buttonVariants({ variant: 'outline', size: 'sm' })
                      )}
                    >
                      View
                    </Link>
                    {isSuperAdmin && e.status === 'pooled' && (
                      <>
                        <Button
                          size="sm"
                          onClick={() => setDistributeTarget(e)}
                          disabled={isPending}
                        >
                          Distribute
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => setDeleteTarget(e)}
                          disabled={isPending}
                        >
                          Delete
                        </Button>
                      </>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Distribute dialog */}
      <Dialog
        open={!!distributeTarget}
        onOpenChange={(o) => !o && setDistributeTarget(null)}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Confirm Profit Distribution</DialogTitle>
            <DialogDescription>
              This will distribute the profit pool across all active members
              with deposit balance, weighted by deposit ratio. This action
              cannot be undone.
            </DialogDescription>
          </DialogHeader>
          {distributeTarget && (
            <div className="bg-muted p-3 rounded text-sm space-y-1">
              <p>
                <strong>Period:</strong> {distributeTarget.period}
              </p>
              <p>
                <strong>Amount:</strong> {fmt(distributeTarget.amount)}
              </p>
            </div>
          )}
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDistributeTarget(null)}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button onClick={handleDistribute} disabled={isPending}>
              {isPending ? 'Distributing...' : 'Confirm Distribution'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete dialog */}
      <Dialog
        open={!!deleteTarget}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-destructive">
              Delete Profit Entry
            </DialogTitle>
            <DialogDescription>
              This will permanently remove this pooled profit entry. It has not
              been distributed yet, so no member balance will be affected.
            </DialogDescription>
          </DialogHeader>
          {deleteTarget && (
            <div className="bg-muted p-3 rounded text-sm space-y-1">
              <p>
                <strong>Period:</strong> {deleteTarget.period}
              </p>
              <p>
                <strong>Amount:</strong> {fmt(deleteTarget.amount)}
              </p>
            </div>
          )}
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteTarget(null)}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={isPending}
            >
              {isPending ? 'Deleting...' : 'Delete'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}