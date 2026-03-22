import { useState } from 'react'
import { Pencil, Trash2, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { TableCell, TableRow } from '@/components/ui/table'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  formatCurrency,
  formatDate,
  formatDaysUntil,
  FREQUENCY_LABELS,
  type BillWithComputed,
  type BillFrequency,
} from '@/lib/utils/recurrence'
import { useMarkBillPaid, useDeleteBill } from '@/hooks/useBills'
import { toast } from 'sonner'

interface BillRowProps {
  bill: BillWithComputed
  onEdit: () => void
}

export function BillRow({ bill, onEdit }: BillRowProps) {
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const markPaid = useMarkBillPaid()
  const deleteBill = useDeleteBill()

  const handleMarkPaid = () => {
    markPaid.mutate(
      { billId: bill.id, amountPaid: bill.amount },
      {
        onSuccess: () => toast.success('Bill marked as paid'),
        onError: () => toast.error('Failed to mark bill as paid'),
      }
    )
  }

  const handleDelete = (hardDelete: boolean) => {
    deleteBill.mutate(
      { id: bill.id, hardDelete },
      {
        onSuccess: () => {
          toast.success(hardDelete ? 'Bill deleted' : 'Bill deactivated')
          setShowDeleteDialog(false)
        },
        onError: () => toast.error('Failed to delete bill'),
      }
    )
  }

  return (
    <>
      <TableRow className={!bill.is_active ? 'opacity-50' : ''}>
        <TableCell className="font-medium text-text-primary">
          {bill.title}
        </TableCell>
        <TableCell className="text-right font-mono">
          {formatCurrency(bill.amount)}
        </TableCell>
        <TableCell className="text-text-secondary">
          {FREQUENCY_LABELS[bill.frequency as BillFrequency]}
        </TableCell>
        <TableCell>
          <div className="flex flex-col gap-0.5">
            <span className={bill.is_overdue ? 'text-negative' : 'text-text-primary'}>
              {formatDate(bill.next_due)}
            </span>
            <span
              className={`text-xs ${
                bill.is_overdue
                  ? 'text-negative'
                  : bill.days_until_due !== null && bill.days_until_due <= 3
                    ? 'text-warning'
                    : 'text-text-secondary'
              }`}
            >
              {formatDaysUntil(bill.days_until_due)}
            </span>
          </div>
        </TableCell>
        <TableCell>
          {bill.category ? (
            <Badge variant="secondary" className="text-xs">
              {bill.category}
            </Badge>
          ) : (
            <span className="text-text-secondary">-</span>
          )}
        </TableCell>
        <TableCell>
          {bill.is_active ? (
            <Badge variant="default" className="bg-brand/10 text-brand">
              Active
            </Badge>
          ) : (
            <Badge variant="secondary" className="bg-muted text-text-secondary">
              Inactive
            </Badge>
          )}
        </TableCell>
        <TableCell className="text-right">
          <div className="flex items-center justify-end gap-1">
            {bill.is_active && (
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={handleMarkPaid}
                disabled={markPaid.isPending}
                title="Mark as paid"
              >
                <Check className="size-4 text-brand" />
              </Button>
            )}
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={onEdit}
              title="Edit bill"
            >
              <Pencil className="size-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => setShowDeleteDialog(true)}
              title="Delete bill"
            >
              <Trash2 className="size-4 text-negative" />
            </Button>
          </div>
        </TableCell>
      </TableRow>

      {/* Delete Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Bill</DialogTitle>
            <DialogDescription>
              What would you like to do with "{bill.title}"?
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2 py-4 text-sm">
            <p className="text-text-secondary">
              <strong>Deactivate</strong> - Keep the bill but mark it as inactive.
              Payment history is preserved.
            </p>
            <p className="text-text-secondary">
              <strong>Delete permanently</strong> - Remove the bill and all its
              payment history. This cannot be undone.
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDeleteDialog(false)}>
              Cancel
            </Button>
            <Button
              variant="secondary"
              onClick={() => handleDelete(false)}
              disabled={deleteBill.isPending}
            >
              Deactivate
            </Button>
            <Button
              variant="destructive"
              onClick={() => handleDelete(true)}
              disabled={deleteBill.isPending}
            >
              Delete Permanently
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
