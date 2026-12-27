'use client'

import { useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import {
  approveUserAction,
  rejectUserAction,
  updateUserRoleAction,
} from '@/lib/auth/actions'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import type { Profile } from '@/lib/auth/guards'

export function UserManagementTable({ profiles }: { profiles: Profile[] }) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  const handleApprove = (userId: string, role: 'member' | 'admin') => {
    startTransition(async () => {
      const result = await approveUserAction(userId, role)
      if (result.error) {
        toast.error(result.error)
      } else {
        toast.success('User approved')
        router.refresh()
      }
    })
  }

  const handleReject = (userId: string) => {
    startTransition(async () => {
      const result = await rejectUserAction(userId)
      if (result.error) toast.error(result.error)
      else {
        toast.success('User rejected')
        router.refresh()
      }
    })
  }

  const handleRoleChange = (userId: string, role: 'member' | 'admin') => {
    startTransition(async () => {
      const result = await updateUserRoleAction(userId, role)
      if (result.error) toast.error(result.error)
      else {
        toast.success('Role updated')
        router.refresh()
      }
    })
  }

  return (
    <div className="border rounded-lg overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Member Code</TableHead>
            <TableHead>Name</TableHead>
            <TableHead>Phone</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Role</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {profiles.length === 0 && (
            <TableRow>
              <TableCell
                colSpan={7}
                className="text-center text-muted-foreground py-8"
              >
                No users found
              </TableCell>
            </TableRow>
          )}

          {profiles.map((profile) => (
            <TableRow key={profile.id}>
              <TableCell className="font-mono text-sm">
                {profile.member_code || '—'}
              </TableCell>
              <TableCell>{profile.name}</TableCell>
              <TableCell>{profile.phone}</TableCell>
              <TableCell>{profile.email}</TableCell>
              <TableCell>
                <Badge
                  variant={
                    profile.role === 'super_admin'
                      ? 'default'
                      : profile.role === 'admin'
                      ? 'secondary'
                      : 'outline'
                  }
                >
                  {profile.role.replace('_', ' ')}
                </Badge>
              </TableCell>
              <TableCell>
                <Badge
                  variant={
                    profile.status === 'active'
                      ? 'default'
                      : profile.status === 'pending'
                      ? 'secondary'
                      : profile.status === 'rejected'
                      ? 'destructive'
                      : 'outline'
                  }
                >
                  {profile.status}
                </Badge>
              </TableCell>
              <TableCell>
                {profile.status === 'pending' && (
                  <div className="flex gap-2">
                    <Select
                      onValueChange={(role) =>
                        handleApprove(profile.id, role as 'member' | 'admin')
                      }
                      disabled={isPending}
                    >
                      <SelectTrigger className="w-36">
                        <SelectValue placeholder="Approve as..." />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="member">Member</SelectItem>
                        <SelectItem value="admin">Admin</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleReject(profile.id)}
                      disabled={isPending}
                    >
                      Reject
                    </Button>
                  </div>
                )}

                {profile.status === 'active' &&
                  profile.role !== 'super_admin' && (
                    <Select
                      value={profile.role}
                      onValueChange={(role) =>
                        handleRoleChange(
                          profile.id,
                          role as 'member' | 'admin'
                        )
                      }
                      disabled={isPending}
                    >
                      <SelectTrigger className="w-32">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="member">Member</SelectItem>
                        <SelectItem value="admin">Admin</SelectItem>
                      </SelectContent>
                    </Select>
                  )}

                {profile.role === 'super_admin' && (
                  <span className="text-xs text-muted-foreground">
                    Protected
                  </span>
                )}

                {(profile.status === 'rejected' ||
                  profile.status === 'exited') && (
                  <span className="text-xs text-muted-foreground">—</span>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}