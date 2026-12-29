import { z } from 'zod'

export const noticePriorities = ['normal', 'important', 'urgent'] as const
export type NoticePriority = (typeof noticePriorities)[number]

export const createNoticeSchema = z.object({
  title: z.string().min(3, 'Title is required (min 3 chars)').max(200),
  body: z.string().min(5, 'Body is required (min 5 chars)').max(5000),
  priority: z.enum(noticePriorities),
  expires_at: z.string().optional().nullable(),
  send_sms: z.boolean().optional().default(false),
})

export const updateNoticeSchema = createNoticeSchema.extend({
  id: z.string().uuid(),
})

export const deleteNoticeSchema = z.object({
  id: z.string().uuid(),
})

export type CreateNoticeInput = z.infer<typeof createNoticeSchema>
export type UpdateNoticeInput = z.infer<typeof updateNoticeSchema>