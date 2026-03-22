import type { Bill } from '@/lib/supabase/types'

export type BillFrequency = 'weekly' | 'biweekly' | 'monthly' | 'annual'

export interface BillWithComputed extends Bill {
  next_due: Date | null
  is_overdue: boolean
  days_until_due: number | null
}

/**
 * Compute the next due date from last_paid + frequency + anchor_day
 * This is NEVER stored in the database - always computed at render time
 */
export function computeNextDue(
  lastPaid: Date | null,
  frequency: BillFrequency,
  anchorDay: number | null
): Date | null {
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  // If never paid, next due is based on anchor_day in current/next month
  if (!lastPaid) {
    return getNextAnchorDate(today, anchorDay ?? 1)
  }

  const last = new Date(lastPaid)
  last.setHours(0, 0, 0, 0)

  switch (frequency) {
    case 'weekly': {
      const next = addDays(last, 7)
      // If next is still in the past, keep adding weeks
      while (next <= today) {
        next.setDate(next.getDate() + 7)
      }
      return next
    }

    case 'biweekly': {
      const next = addDays(last, 14)
      while (next <= today) {
        next.setDate(next.getDate() + 14)
      }
      return next
    }

    case 'monthly': {
      const dayOfMonth = anchorDay ?? last.getDate()
      let next = new Date(last)
      next.setMonth(next.getMonth() + 1)
      next.setDate(Math.min(dayOfMonth, getDaysInMonth(next)))

      while (next <= today) {
        next.setMonth(next.getMonth() + 1)
        next.setDate(Math.min(dayOfMonth, getDaysInMonth(next)))
      }
      return next
    }

    case 'annual': {
      const dayOfMonth = anchorDay ?? last.getDate()
      let next = new Date(last)
      next.setFullYear(next.getFullYear() + 1)
      next.setDate(Math.min(dayOfMonth, getDaysInMonth(next)))

      while (next <= today) {
        next.setFullYear(next.getFullYear() + 1)
        next.setDate(Math.min(dayOfMonth, getDaysInMonth(next)))
      }
      return next
    }

    default:
      return null
  }
}

export function addDays(date: Date, days: number): Date {
  const result = new Date(date)
  result.setDate(result.getDate() + days)
  return result
}

export function getDaysInMonth(date: Date): number {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate()
}

export function getNextAnchorDate(from: Date, anchorDay: number): Date {
  const result = new Date(from)
  result.setDate(Math.min(anchorDay, getDaysInMonth(result)))

  if (result <= from) {
    result.setMonth(result.getMonth() + 1)
    result.setDate(Math.min(anchorDay, getDaysInMonth(result)))
  }
  return result
}

export function computeBillWithComputed(bill: Bill): BillWithComputed {
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const lastPaid = bill.last_paid ? new Date(bill.last_paid) : null
  const nextDue = computeNextDue(lastPaid, bill.frequency, bill.anchor_day)

  const isOverdue = nextDue ? nextDue < today : false
  const daysUntilDue = nextDue
    ? Math.ceil((nextDue.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
    : null

  return {
    ...bill,
    next_due: nextDue,
    is_overdue: isOverdue,
    days_until_due: daysUntilDue,
  }
}

export function formatDaysUntil(days: number | null): string {
  if (days === null) return 'Never paid'
  if (days < 0) return `${Math.abs(days)}d overdue`
  if (days === 0) return 'Due today'
  if (days === 1) return 'Due tomorrow'
  return `Due in ${days}d`
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount)
}

export function formatDate(date: Date | null): string {
  if (!date) return '-'
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  })
}

export const BILL_CATEGORIES = [
  'Housing',
  'Utilities',
  'Insurance',
  'Transportation',
  'Subscriptions',
  'Healthcare',
  'Education',
  'Entertainment',
  'Debt',
  'Savings',
  'Other',
] as const

export const FREQUENCY_LABELS: Record<BillFrequency, string> = {
  weekly: 'Weekly',
  biweekly: 'Bi-weekly',
  monthly: 'Monthly',
  annual: 'Annual',
}
