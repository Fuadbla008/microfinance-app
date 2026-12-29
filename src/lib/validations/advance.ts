import { z } from 'zod'

export const advancePaymentMethods = [
  'cash',
  'bkash',
  'nagad',
  'rocket',
  'bank',
] as const

export type AdvancePaymentMethod = (typeof advancePaymentMethods)[number]

export const createAdvanceRequestSchema = z.object({
  amount: z.number().positive('Amount must be positive'),
  reason: z.string().min(3, 'Reason is required (min 3 chars)').max(500),
})

export const advanceRejectSchema = z.object({
  id: z.string().uuid(),
  reason: z.string().min(3, 'Reason is required'),
})

export const disburseAdvanceSchema = z.object({
  id: z.string().uuid(),
  method: z.enum(advancePaymentMethods),
  cash_code: z.string().optional().nullable(),
  transaction_no: z.string().optional().nullable(),
})

export const repayAdvanceSchema = z.object({
  advance_id: z.string().uuid(),
  amount: z.number().positive('Amount must be positive'),
  method: z.enum(advancePaymentMethods),
  cash_code: z.string().optional().nullable(),
  transaction_no: z.string().optional().nullable(),
  payment_date: z.string().min(1, 'Date is required'),
  note: z.string().optional().nullable(),
})

export type CreateAdvanceRequestInput = z.infer<typeof createAdvanceRequestSchema>
export type DisburseAdvanceInput = z.infer<typeof disburseAdvanceSchema>
export type RepayAdvanceInput = z.infer<typeof repayAdvanceSchema>