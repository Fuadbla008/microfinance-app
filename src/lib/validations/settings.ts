import { z } from 'zod'

export const loanInterestTypes = ['flat', 'reducing'] as const
export type LoanInterestType = (typeof loanInterestTypes)[number]

export const updateSettingsSchema = z.object({
  somity_name: z.string().min(2, 'Min 2 chars').max(100),
  currency: z.string().min(1).max(10),
  loan_interest_rate: z.number().min(0).max(100),
  loan_interest_type: z.enum(loanInterestTypes),
  late_fine_amount: z.number().min(0),
  advance_max_percent: z.number().min(0).max(100),
  emi_day: z.number().int().min(1).max(28),
})

export type UpdateSettingsInput = z.infer<typeof updateSettingsSchema>