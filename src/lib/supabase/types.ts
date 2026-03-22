// Database types - manually created from schema

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      households: {
        Row: {
          id: string
          name: string
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          created_at?: string
        }
      }
      profiles: {
        Row: {
          id: string
          household_id: string
          display_name: string | null
          email: string | null
          created_at: string
        }
        Insert: {
          id: string
          household_id: string
          display_name?: string | null
          email?: string | null
          created_at?: string
        }
        Update: {
          household_id?: string
          display_name?: string | null
          email?: string | null
        }
      }
      accounts: {
        Row: {
          id: string
          household_id: string
          name: string
          type: 'checking' | 'savings' | 'credit'
          last_four: string | null
          created_at: string
        }
        Insert: {
          id?: string
          household_id: string
          name: string
          type: 'checking' | 'savings' | 'credit'
          last_four?: string | null
          created_at?: string
        }
        Update: {
          name?: string
          type?: 'checking' | 'savings' | 'credit'
          last_four?: string | null
        }
      }
      bills: {
        Row: {
          id: string
          household_id: string
          title: string
          amount: number
          frequency: 'weekly' | 'biweekly' | 'monthly' | 'annual'
          anchor_day: number | null
          last_paid: string | null
          category: string | null
          is_active: boolean
          created_at: string
        }
        Insert: {
          id?: string
          household_id: string
          title: string
          amount: number
          frequency: 'weekly' | 'biweekly' | 'monthly' | 'annual'
          anchor_day?: number | null
          last_paid?: string | null
          category?: string | null
          is_active?: boolean
          created_at?: string
        }
        Update: {
          title?: string
          amount?: number
          frequency?: 'weekly' | 'biweekly' | 'monthly' | 'annual'
          anchor_day?: number | null
          last_paid?: string | null
          category?: string | null
          is_active?: boolean
        }
      }
      transactions: {
        Row: {
          id: string
          household_id: string
          account_id: string
          date: string
          amount: number
          direction: 'debit' | 'credit'
          merchant: string
          category: string | null
          created_at: string
        }
        Insert: {
          id?: string
          household_id: string
          account_id: string
          date: string
          amount: number
          direction: 'debit' | 'credit'
          merchant: string
          category?: string | null
          created_at?: string
        }
        Update: {
          account_id?: string
          date?: string
          amount?: number
          direction?: 'debit' | 'credit'
          merchant?: string
          category?: string | null
        }
      }
      bill_payments: {
        Row: {
          id: string
          bill_id: string
          household_id: string
          paid_on: string
          amount_paid: number
          transaction_id: string | null
          created_at: string
        }
        Insert: {
          id?: string
          bill_id: string
          household_id: string
          paid_on: string
          amount_paid: number
          transaction_id?: string | null
          created_at?: string
        }
        Update: {
          paid_on?: string
          amount_paid?: number
          transaction_id?: string | null
        }
      }
    }
  }
}

// Convenience type aliases
export type Household = Database['public']['Tables']['households']['Row']
export type Profile = Database['public']['Tables']['profiles']['Row']
export type Account = Database['public']['Tables']['accounts']['Row']
export type Bill = Database['public']['Tables']['bills']['Row']
export type Transaction = Database['public']['Tables']['transactions']['Row']
export type BillPayment = Database['public']['Tables']['bill_payments']['Row']

export type BillInsert = Database['public']['Tables']['bills']['Insert']
export type BillUpdate = Database['public']['Tables']['bills']['Update']
