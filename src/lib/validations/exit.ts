import { z } from 'zod'

export const exitPaymentMethods = [
  'cash',
  'bkash',
  'nagad',
  'rocket',
  'bank',
] as const
export type ExitPaymentMethod = (typeof exitPaymentMethods)[number]

export const createExitSettlementSchema = z.object({
  member_id: z.string().uuid(),
  profit_given: z.boolean(),
  method: z.enum(exitPaymentMethods),
  cash_code: z.string().optional().nullable(),
  transaction_no: z.string().optional().nullable(),
  note: z.string().optional().nullable(),
})

export type CreateExitSettlementInput = z.infer<
  typeof createExitSettlementSchema
>