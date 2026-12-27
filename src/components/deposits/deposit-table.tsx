'use client'

import { useEffect, useState } from 'react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Countdown } from './countdown'
import { EditDepositDialog } from './edit-deposit-dialog'
import { DeleteDepositDialog } from './delete-deposit-dialog'
import type { Deposit, ProfileMapEntry } from '@/lib/deposits/queries'
import type { Profile } from '@/lib/auth/guards'

export function DepositTable({
  deposits,
  profileMap,
  currentUser,
}: {
  deposits: Deposit[]
  profileMap: Record<string, ProfileMapEntry>
  currentUser: Profile
}) {
  const [editDeposit, setEditDeposit] = useState<Deposit | null>(null)
  const [deleteDeposit, setDeleteDeposit] = useState<Deposit | null>(null)
  const [now, setNow] = useState<number>(() => Date.now())

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])

  const isAdmin = currentUser.role === 'admin' || currentUser.role === 'super_admin'
  const isSuperAdmin = currentUser.role === 'super_admin'

  const fmt = (n: number) =>
    `৳ ${Number(n).toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`

  const formatDate = (s: string) =>
    new Date(s).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })

  if (deposits.length === 0) {
    return (
      <div className="border-2 border-dashed rounded-lg p-12 text-center">
        <p className="text-muted-foreground">No deposits yet</p>
      </div>
    )
  }

  return (
    <>
      <div className="border rounded-lg overflow-hidden overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              {isAdmin && <TableHead>Member</TableHead>}
              <TableHead>Date</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Method</TableHead>
              <TableHead>Reference</TableHead>
              <TableHead>Note</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {deposits.map((d) => {
              const editableUntil = new Date(d.editable_until).getTime()
              const withinWindow = editableUntil > now
              const isOwn = d.member_id === currentUser.id
              const canEdit = isAdmin || (isOwn && withinWindow)
              const canDelete = isSuperAdmin
              const member = profileMap[d.member_id]

              return (
                <TableRow key={d.id}>
                  {isAdmin && (
                    <TableCell>
                      <div className="text-sm">
                        <p className="font-medium">{member?.name ?? '—'}</p>
                        <p className="text-xs text-muted-foreground font-mono">
                          {member?.member_code}
                        </p>
                      </div>
                    </TableCell>
                  )}
                  <TableCell>{formatDate(d.deposit_date)}</TableCell>
                  <TableCell className="font-medium">{fmt(d.amount)}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="capitalize">
                      {d.method}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {d.method === 'cash'
                      ? d.cash_code || '—'
                      : d.transaction_no || '—'}
                  </TableCell>
                  <TableCell className="max-w-xs truncate text-sm">
                    {d.note || '—'}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2 flex-wrap">
                      {isOwn && withinWindow && (
                        <Countdown target={d.editable_until} />
                      )}
                      {canEdit && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setEditDeposit(d)}
                        >
                          Edit
                        </Button>
                      )}
                      {canDelete && (
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => setDeleteDeposit(d)}
                        >
                          Delete
                        </Button>
                      )}
                      {!canEdit && isOwn && !withinWindow && (
                        <span className="text-xs text-muted-foreground">
                          Locked
                        </span>
                      )}
                      {d.edit_count > 0 && (
                        <Badge variant="secondary" className="text-xs">
                          edited {d.edit_count}x
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>

      {editDeposit && (
        <EditDepositDialog
          deposit={editDeposit}
          isAdmin={isAdmin}
          open={!!editDeposit}
          onOpenChange={(o) => !o && setEditDeposit(null)}
        />
      )}

      {deleteDeposit && (
        <DeleteDepositDialog
          deposit={deleteDeposit}
          open={!!deleteDeposit}
          onOpenChange={(o) => !o && setDeleteDeposit(null)}
        />
      )}
    </>
  )
}