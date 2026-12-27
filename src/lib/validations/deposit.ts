import { z } from 'zod'

export const depositMethods = ['cash', 'bkash', 'nagad', 'rocket', 'bank'] as const

export const createDepositSchema = z.object({
  member_id: z.string().uuid().optional(),
  amount: z.number().positive('Amount must be positive'),
  method: z.enum(depositMethods),
  deposit_date: z.string().min(1, 'Date is required'),
  cash_code: z.string().optional().nullable(),
  transaction_no: z.string().optional().nullable(),
  note: z.string().optional().nullable(),
})

export const updateDepositSchema = z.object({
  id: z.string().uuid(),
  amount: z.number().positive('Amount must be positive'),
  method: z.enum(depositMethods),
  deposit_date: z.string().min(1),
  cash_code: z.string().optional().nullable(),
  transaction_no: z.string().optional().nullable(),
  note: z.string().optional().nullable(),
  reason: z.string().optional().nullable(),
})

export const deleteDepositSchema = z.object({
  id: z.string().uuid(),
  reason: z.string().min(3, 'Reason is required (min 3 characters)'),
})

export type CreateDepositInput = z.infer<typeof createDepositSchema>
export type UpdateDepositInput = z.infer<typeof updateDepositSchema>
export type DeleteDepositInput = z.infer<typeof deleteDepositSchema>