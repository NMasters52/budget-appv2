import { useMemo, useState } from 'react'
import { Plus, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { useBillsWithComputed, useBillCategories } from '@/hooks/useBills'
import { formatCurrency } from '@/lib/utils/recurrence'
import type { BillWithComputed, BillFrequency } from '@/lib/utils/recurrence'
import { BillRow } from './BillRow'
import { BillFormModal } from './BillFormModal'
import { BillFilters, type BillFiltersState } from './BillFilters'

export function BillsTable() {
  const { data: bills, isLoading, error } = useBillsWithComputed()
  const existingCategories = useBillCategories()
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [editingBill, setEditingBill] = useState<BillWithComputed | null>(null)
  const [filters, setFilters] = useState<BillFiltersState>({
    category: null,
    activeOnly: false,
  })

  const filteredBills = useMemo(() => {
    if (!bills) return []

    return bills.filter((bill) => {
      if (filters.category && bill.category !== filters.category) return false
      if (filters.activeOnly && !bill.is_active) return false
      return true
    })
  }, [bills, filters])

  // Sort by next_due (overdue first, then by due date)
  const sortedBills = useMemo(() => {
    return [...filteredBills].sort((a, b) => {
      // Active bills first
      if (a.is_active !== b.is_active) return a.is_active ? -1 : 1

      // Then by overdue status
      if (a.is_overdue !== b.is_overdue) return a.is_overdue ? -1 : 1

      // Then by days_until_due
      if (a.days_until_due === null) return 1
      if (b.days_until_due === null) return -1
      return a.days_until_due - b.days_until_due
    })
  }, [filteredBills])

  // Calculate totals
  const totalDue = useMemo(() => {
    return filteredBills
      .filter((b) => b.is_active)
      .reduce((sum, b) => sum + b.amount, 0)
  }, [filteredBills])

  const overdueCount = filteredBills.filter((b) => b.is_overdue).length

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12 text-text-secondary">
        Loading bills...
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center gap-2 py-12 text-negative">
        <AlertCircle className="size-4" />
        Failed to load bills
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h1 className="text-xl font-semibold text-text-primary">Bills</h1>
          {overdueCount > 0 && (
            <span className="flex items-center gap-1 rounded-full bg-negative/10 px-2 py-0.5 text-xs font-medium text-negative">
              <AlertCircle className="size-3" />
              {overdueCount} overdue
            </span>
          )}
        </div>
        <Button onClick={() => setIsAddModalOpen(true)}>
          <Plus className="size-4" />
          Add Bill
        </Button>
      </div>

      {/* Filters */}
      <BillFilters
        filters={filters}
        onFiltersChange={setFilters}
        categories={existingCategories}
      />

      {/* Table */}
      {sortedBills.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-text-secondary">
          <p>No bills found</p>
          <p className="text-sm">Add a bill to get started</p>
        </div>
      ) : (
        <div className="rounded-xl border border-border bg-bg-surface">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead>Frequency</TableHead>
                <TableHead>Next Due</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedBills.map((bill) => (
                <BillRow
                  key={bill.id}
                  bill={bill}
                  onEdit={() => setEditingBill(bill)}
                />
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {/* Footer summary */}
      {sortedBills.length > 0 && (
        <div className="flex items-center justify-between rounded-xl border border-border bg-bg-surface px-4 py-3 text-sm">
          <span className="text-text-secondary">
            {filteredBills.filter((b) => b.is_active).length} active bills
          </span>
          <span className="font-medium text-text-primary">
            Total: {formatCurrency(totalDue)}
          </span>
        </div>
      )}

      {/* Add Modal */}
      <BillFormModal
        open={isAddModalOpen}
        onOpenChange={setIsAddModalOpen}
        existingCategories={existingCategories}
      />

      {/* Edit Modal */}
      {editingBill && (
        <BillFormModal
          open={!!editingBill}
          onOpenChange={(open) => !open && setEditingBill(null)}
          bill={editingBill}
          existingCategories={existingCategories}
        />
      )}
    </div>
  )
}
