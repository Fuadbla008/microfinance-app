import { z } from 'zod'

export const expenseCategories = [
  'Office Rent',
  'Utilities',
  'Refreshments',
  'Travel',
  'Meeting',
  'Stationery',
  'Repairs',
  'Other',
] as const

export type ExpenseCategory = (typeof expenseCategories)[number]

export const createExpenseSchema = z.object({
  amount: z.number().positive('Amount must be positive'),
  category: z.string().min(1, 'Category is required'),
  reason: z.string().min(3, 'Reason is required (min 3 characters)'),
  expense_date: z.string().min(1, 'Date is required'),
})

export type CreateExpenseInput = z.infer<typeof createExpenseSchema>