'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import {
  createNoticeSchema,
  noticePriorities,
  type CreateNoticeInput,
  type NoticePriority,
} from '@/lib/validations/notice'
import {
  createNoticeAction,
  updateNoticeAction,
} from '@/lib/notices/actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

export type NoticeFormMode =
  | { mode: 'create' }
  | {
      mode: 'edit'
      notice: {
        id: string
        title: string
        body: string
        priority: NoticePriority
        expires_at: string | null
      }
    }

export function NoticeForm(props: NoticeFormMode) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [serverError, setServerError] = useState<string | null>(null)

  const defaultValues: CreateNoticeInput =
    props.mode === 'edit'
      ? {
          title: props.notice.title,
          body: props.notice.body,
          priority: props.notice.priority,
          expires_at: props.notice.expires_at || '',
          send_sms: false,
        }
      : {
          title: '',
          body: '',
          priority: 'normal',
          expires_at: '',
          send_sms: false,
        }

  const form = useForm<CreateNoticeInput>({
    resolver: zodResolver(createNoticeSchema),
    defaultValues,
  })

  const onSubmit = (values: CreateNoticeInput) => {
    setServerError(null)
    startTransition(async () => {
      const result =
        props.mode === 'edit'
          ? await updateNoticeAction({ id: props.notice.id, ...values })
          : await createNoticeAction(values)

      if (result?.error) {
        setServerError(result.error)
      } else {
        toast.success(
          props.mode === 'edit' ? 'Notice updated' : 'Notice published'
        )
        router.push('/notices')
        router.refresh()
      }
    })
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-2">
        <Label>Title</Label>
        <Input {...form.register('title')} disabled={isPending} />
        {form.formState.errors.title && (
          <p className="text-sm text-destructive">
            {form.formState.errors.title.message}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label>Body</Label>
        <Textarea
          {...form.register('body')}
          rows={6}
          disabled={isPending}
          placeholder="Write the notice content..."
        />
        {form.formState.errors.body && (
          <p className="text-sm text-destructive">
            {form.formState.errors.body.message}
          </p>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label>Priority</Label>
          <Select
            value={form.watch('priority')}
            onValueChange={(v) => form.setValue('priority', v as NoticePriority)}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {noticePriorities.map((p) => (
                <SelectItem key={p} value={p}>
                  {p.charAt(0).toUpperCase() + p.slice(1)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>Expires (optional)</Label>
          <Input
            type="datetime-local"
            {...form.register('expires_at')}
            disabled={isPending}
          />
        </div>
      </div>

      {props.mode === 'create' && (
        <div className="flex items-center gap-2 bg-muted/50 border rounded-md p-3">
          <input
            type="checkbox"
            id="send_sms"
            {...form.register('send_sms')}
            className="h-4 w-4"
            disabled={isPending}
          />
          <label htmlFor="send_sms" className="text-sm">
            Also queue SMS to all active members (will be sent when SMS provider
            is integrated)
          </label>
        </div>
      )}

      {serverError && (
        <p className="text-sm text-destructive bg-destructive/10 p-2 rounded">
          {serverError}
        </p>
      )}

      <div className="flex gap-2">
        <Button type="submit" disabled={isPending}>
          {isPending
            ? 'Saving...'
            : props.mode === 'edit'
            ? 'Save changes'
            : 'Publish Notice'}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => router.back()}
          disabled={isPending}
        >
          Cancel
        </Button>
      </div>
    </form>
  )
}