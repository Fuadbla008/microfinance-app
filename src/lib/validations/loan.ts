import { z } from 'zod'

export const loanInterestTypes = ['flat', 'reducing'] as const
export const emiFrequencies = ['monthly', 'weekly'] as const
export const loanPaymentMethods = [
  'cash',
  'bkash',
  'nagad',
  'rocket',
  'bank',
] as const

export type LoanInterestType = (typeof loanInterestTypes)[number]
export type EmiFrequency = (typeof emiFrequencies)[number]
export type LoanPaymentMethod = (typeof loanPaymentMethods)[number]

export const createLoanRequestSchema = z.object({
  amount: z.number().positive('Amount must be positive'),
  purpose: z.string().min(3, 'Purpose is required').max(500),
})

export const approveLoanSchema = z.object({
  id: z.string().uuid(),
})

export const rejectLoanSchema = z.object({
  id: z.string().uuid(),
  reason: z.string().min(3, 'Reason is required'),
})

export const setupEmiSchema = z.object({
  id: z.string().uuid(),
  interest_type: z.enum(loanInterestTypes),
  interest_rate: z.number().min(0).max(100),
  duration_months: z.number().int().positive().max(120),
  emi_frequency: z.enum(emiFrequencies),
  start_date: z.string().min(1, 'Start date is required'),
})

export const disburseLoanSchema = z.object({
  id: z.string().uuid(),
  method: z.enum(loanPaymentMethods),
  cash_code: z.string().optional().nullable(),
  transaction_no: z.string().optional().nullable(),
})

export const loanPaymentSchema = z.object({
  loan_id: z.string().uuid(),
  installment_id: z.string().uuid(),
  amount: z.number().positive('Amount must be positive'),
  method: z.enum(loanPaymentMethods),
  cash_code: z.string().optional().nullable(),
  transaction_no: z.string().optional().nullable(),
  payment_date: z.string().min(1, 'Date is required'),
  note: z.string().optional().nullable(),
})

export type CreateLoanRequestInput = z.infer<typeof createLoanRequestSchema>
export type SetupEmiInput = z.infer<typeof setupEmiSchema>
export type DisburseLoanInput = z.infer<typeof disburseLoanSchema>
export type LoanPaymentInput = z.infer<typeof loanPaymentSchema>