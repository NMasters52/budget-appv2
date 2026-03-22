import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase/client'
import { useAuth } from './useAuth'
import type { Bill, BillInsert, BillUpdate, Profile } from '@/lib/supabase/types'
import { computeBillWithComputed, type BillWithComputed } from '@/lib/utils/recurrence'

const BILLS_QUERY_KEY = ['bills']

// Fetch the current user's profile with household_id
async function fetchProfile(userId: string): Promise<Profile> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single()

  if (error) throw error
  return data
}

// Fetch all bills for the household
export function useBills() {
  const { user } = useAuth()

  return useQuery({
    queryKey: BILLS_QUERY_KEY,
    queryFn: async (): Promise<Bill[]> => {
      if (!user) throw new Error('Not authenticated')

      const { data, error } = await supabase
        .from('bills')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error
      return data
    },
    enabled: !!user,
  })
}

// Fetch bills with computed fields (next_due, is_overdue, days_until_due)
export function useBillsWithComputed() {
  const { data: bills, ...rest } = useBills()

  const billsWithComputed: BillWithComputed[] | undefined = bills?.map(computeBillWithComputed)

  return { data: billsWithComputed, ...rest }
}

// Create a new bill
export function useCreateBill() {
  const queryClient = useQueryClient()
  const { user } = useAuth()

  return useMutation({
    mutationFn: async (formData: Omit<BillInsert, 'household_id'>) => {
      if (!user) throw new Error('Not authenticated')

      // Get household_id from user's profile
      const profile = await fetchProfile(user.id)
      if (!profile.household_id) throw new Error('No household found')

      const { data, error } = await supabase
        .from('bills')
        .insert({
          ...formData,
          household_id: profile.household_id,
        })
        .select()
        .single()

      if (error) throw error
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: BILLS_QUERY_KEY })
    },
  })
}

// Update an existing bill
export function useUpdateBill() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: BillUpdate }) => {
      const { data: result, error } = await supabase
        .from('bills')
        .update(data)
        .eq('id', id)
        .select()
        .single()

      if (error) throw error
      return result
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: BILLS_QUERY_KEY })
    },
  })
}

// Mark bill as paid (creates bill_payment + updates last_paid)
export function useMarkBillPaid() {
  const queryClient = useQueryClient()
  const { user } = useAuth()

  return useMutation({
    mutationFn: async ({
      billId,
      amountPaid,
      paidOn = new Date(),
    }: {
      billId: string
      amountPaid: number
      paidOn?: Date
    }) => {
      if (!user) throw new Error('Not authenticated')

      const paidDate = paidOn.toISOString().split('T')[0]

      // Get household_id
      const profile = await fetchProfile(user.id)
      if (!profile.household_id) throw new Error('No household found')

      // Insert bill_payment record
      const { error: paymentError } = await supabase.from('bill_payments').insert({
        bill_id: billId,
        household_id: profile.household_id,
        paid_on: paidDate,
        amount_paid: amountPaid,
      })

      if (paymentError) throw paymentError

      // Update last_paid on the bill
      const { error: billError } = await supabase
        .from('bills')
        .update({ last_paid: paidDate })
        .eq('id', billId)

      if (billError) throw billError
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: BILLS_QUERY_KEY })
    },
  })
}

// Soft delete (deactivate) or hard delete
export function useDeleteBill() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ id, hardDelete = false }: { id: string; hardDelete?: boolean }) => {
      if (hardDelete) {
        const { error } = await supabase.from('bills').delete().eq('id', id)

        if (error) throw error
      } else {
        const { error } = await supabase.from('bills').update({ is_active: false }).eq('id', id)

        if (error) throw error
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: BILLS_QUERY_KEY })
    },
  })
}

// Get unique categories from existing bills
export function useBillCategories() {
  const { data: bills } = useBills()

  if (!bills) return []

  const categories = new Set<string>()
  bills.forEach((bill) => {
    if (bill.category) categories.add(bill.category)
  })

  return Array.from(categories).sort()
}
