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
import type { SmsLog } from '@/lib/sms/queries'

const STATUSES = ['queued', 'sent', 'failed']
const TEMPLATES = [
  'notice',
  'loan_disbursed',
  'advance_disbursed',
  'profit_distributed',
]

export function SmsLogViewer({ logs }: { logs: SmsLog[] }) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [expanded, setExpanded] = useState<string | null>(null)

  const currentStatus = searchParams.get('status') || ''
  const currentTemplate = searchParams.get('template') || ''

  const updateFilter = (key: string, value: string | null | undefined) => {
    const params = new URLSearchParams(searchParams.toString())
    if (value) params.set(key, value)
    else params.delete(key)
    router.push(`/sms-log?${params.toString()}`)
  }

  const formatDateTime = (s: string | null) =>
    s
      ? new Date(s).toLocaleString('en-GB', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        })
      : '—'

  const statusVariant = (
    s: string
  ): 'default' | 'secondary' | 'destructive' | 'outline' => {
    if (s === 'sent') return 'default'
    if (s === 'failed') return 'destructive'
    if (s === 'queued') return 'secondary'
    return 'outline'
  }

  return (
    <div className="space-y-4">
      <div className="bg-muted border rounded-md p-3 text-sm">
        <p>
          <strong>Note:</strong> SMS provider not yet configured. All entries
          are queued and will be sent when a provider is added (Step 13+).
        </p>
      </div>

      <div className="flex gap-3 flex-wrap">
        <Select
          value={currentStatus || 'all'}
          onValueChange={(v) => updateFilter('status', v === 'all' ? '' : v)}
        >
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            {STATUSES.map((s) => (
              <SelectItem key={s} value={s}>
                {s}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={currentTemplate || 'all'}
          onValueChange={(v) => updateFilter('template', v === 'all' ? '' : v)}
        >
          <SelectTrigger className="w-56">
            <SelectValue placeholder="Template" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All templates</SelectItem>
            {TEMPLATES.map((t) => (
              <SelectItem key={t} value={t}>
                {t}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {(currentStatus || currentTemplate) && (
          <Button variant="outline" onClick={() => router.push('/sms-log')}>
            Clear filters
          </Button>
        )}
      </div>

      {logs.length === 0 ? (
        <div className="border-2 border-dashed rounded-lg p-12 text-center">
          <p className="text-muted-foreground">No SMS logs found</p>
        </div>
      ) : (
        <div className="border rounded-lg overflow-hidden overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>When</TableHead>
                <TableHead>Member</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Template</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Sent</TableHead>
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
                    <TableCell className="text-sm">
                      {l.member_name || '—'}
                      {l.member_code && (
                        <span className="text-xs text-muted-foreground font-mono ml-1">
                          {l.member_code}
                        </span>
                      )}
                    </TableCell>
                    <TableCell className="text-sm font-mono">
                      {l.to_phone}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-xs">
                        {l.template || '—'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={statusVariant(l.status)}
                        className="capitalize"
                      >
                        {l.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {formatDateTime(l.sent_at)}
                    </TableCell>
                    <TableCell>
                      {l.payload && (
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
                  {expanded === l.id && l.payload && (
                    <TableRow key={`${l.id}-details`}>
                      <TableCell colSpan={7} className="bg-muted/30">
                        <pre className="text-xs bg-background border rounded p-2 overflow-x-auto max-h-64">
                          {JSON.stringify(l.payload, null, 2)}
                        </pre>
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