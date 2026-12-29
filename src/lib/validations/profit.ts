import { z } from 'zod'

export const profitPeriodTypes = ['monthly', 'yearly'] as const
export type ProfitPeriodType = (typeof profitPeriodTypes)[number]

export const createProfitSchema = z.object({
  amount: z.number().positive('Amount must be positive'),
  period_type: z.enum(profitPeriodTypes),
  period: z.string().min(4, 'Period is required (min 4 chars)').max(50),
  note: z.string().optional().nullable(),
})

export const distributeProfitSchema = z.object({
  id: z.string().uuid(),
})

export const deleteProfitSchema = z.object({
  id: z.string().uuid(),
  reason: z.string().min(3, 'Reason required (min 3 chars)'),
})

export type CreateProfitInput = z.infer<typeof createProfitSchema>