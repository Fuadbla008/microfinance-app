'use client'

import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table'
import type { AuditLog } from '@/lib/notices/queries'

export function AuditLogViewer({
    logs,
    actions,
    entityTypes,
    showMemberFilter,
}: {
    logs: AuditLog[]
    actions: string[]
    entityTypes: string[]
    showMemberFilter: boolean
}) {
    const router = useRouter()
    const searchParams = useSearchParams()
    const [expanded, setExpanded] = useState<string | null>(null)

    const currentAction = searchParams.get('action') || ''
    const currentEntity = searchParams.get('entity_type') || ''

    const updateFilter = (key: string, value: string | null | undefined) => {
        const params = new URLSearchParams(searchParams.toString())
        if (value) params.set(key, value)
        else params.delete(key)
        router.push(`/audit-log?${params.toString()}`)
    }

    const formatDateTime = (s: string) =>
        new Date(s).toLocaleString('en-GB', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        })

    const actionVariant = (a: string) =>
        a === 'delete'
            ? 'destructive'
            : a === 'edit'
                ? 'secondary'
                : a === 'void'
                    ? 'destructive'
                    : 'outline'

    return (
        <div className="space-y-4">
            <div className="flex gap-3 flex-wrap">
                <Select
                    value={currentAction || 'all'}
                    onValueChange={(v) => updateFilter('action', v === 'all' ? '' : v)}
                >
                    <SelectTrigger className="w-40">
                        <SelectValue placeholder="Action" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All actions</SelectItem>
                        {actions.map((a) => (
                            <SelectItem key={a} value={a}>
                                {a}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>

                <Select
                    value={currentEntity || 'all'}
                    onValueChange={(v) =>
                        updateFilter('entity_type', v === 'all' ? '' : v)
                    }
                >
                    <SelectTrigger className="w-48">
                        <SelectValue placeholder="Entity" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All entities</SelectItem>
                        {entityTypes.map((e) => (
                            <SelectItem key={e} value={e}>
                                {e}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>

                {(currentAction || currentEntity) && (
                    <Button variant="outline" onClick={() => router.push('/audit-log')}>
                        Clear filters
                    </Button>
                )}
            </div>

            {logs.length === 0 ? (
                <div className="border-2 border-dashed rounded-lg p-12 text-center">
                    <p className="text-muted-foreground">No audit logs found</p>
                </div>
            ) : (
                <div className="border rounded-lg overflow-hidden overflow-x-auto">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>When</TableHead>
                                <TableHead>Action</TableHead>
                                <TableHead>Entity</TableHead>
                                {showMemberFilter && <TableHead>Member</TableHead>}
                                <TableHead>By</TableHead>
                                <TableHead>Reason</TableHead>
                                <TableHead></TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {logs.map((l) => (
                                <>
                                    <TableRow key={l.id}>
                                        <TableCell className="whitespace-nowrap text-sm">
                                            {formatDateTime(l.created_at)}
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant={actionVariant(l.action)}>
                                                {l.action}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-sm">{l.entity_type}</TableCell>
                                        {showMemberFilter && (
                                            <TableCell className="text-sm">
                                                {l.member_name || '—'}
                                                {l.member_code && (
                                                    <span className="text-xs text-muted-foreground font-mono ml-1">
                                                        {l.member_code}
                                                    </span>
                                                )}
                                            </TableCell>
                                        )}
                                        <TableCell className="text-sm">
                                            {l.actor_role?.replace('_', ' ') || 'system'}
                                        </TableCell>
                                        <TableCell className="max-w-xs truncate text-sm">
                                            {l.reason || '—'}
                                        </TableCell>
                                        <TableCell>
                                            {(l.old_data || l.new_data) && (
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    onClick={() =>
                                                        setExpanded(expanded === l.id ? null : l.id)
                                                    }
                                                >
                                                    {expanded === l.id ? 'Hide' : 'Details'}
                                                </Button>
                                            )}
                                        </TableCell>
                                    </TableRow>
                                    {expanded === l.id && (
                                        <TableRow key={`${l.id}-details`}>
                                            <TableCell
                                                colSpan={showMemberFilter ? 7 : 6}
                                                className="bg-muted/30"
                                            >
                                                <div className="grid gap-4 md:grid-cols-2 py-2">
                                                    <div>
                                                        <p className="text-xs font-medium text-muted-foreground mb-1">
                                                            BEFORE
                                                        </p>
                                                        <pre className="text-xs bg-background border rounded p-2 overflow-x-auto max-h-64">
                                                            {l.old_data
                                                                ? JSON.stringify(l.old_data, null, 2)
                                                                : '—'}
                                                        </pre>
                                                    </div>
                                                    <div>
                                                        <p className="text-xs font-medium text-muted-foreground mb-1">
                                                            AFTER
                                                        </p>
                                                        <pre className="text-xs bg-background border rounded p-2 overflow-x-auto max-h-64">
                                                            {l.new_data
                                                                ? JSON.stringify(l.new_data, null, 2)
                                                                : '—'}
                                                        </pre>
                                                    </div>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            )}
        </div>
    )
}