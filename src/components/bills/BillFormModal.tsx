import { useState, useEffect } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { BILL_CATEGORIES, FREQUENCY_LABELS, type BillFrequency } from '@/lib/utils/recurrence'
import { useCreateBill, useUpdateBill } from '@/hooks/useBills'
import { toast } from 'sonner'
import type { Bill, BillFrequency as DbBillFrequency } from '@/lib/supabase/types'

interface BillFormModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  bill?: Bill | null
  existingCategories?: string[]
}

interface FormData {
  title: string
  amount: string
  frequency: BillFrequency
  anchor_day: string
  category: string
  is_active: boolean
}

const FREQUENCY_OPTIONS = Object.entries(FREQUENCY_LABELS).map(
  ([value, label]) => ({ value, label })
) as { value: BillFrequency; label: string }[]

export function BillFormModal({
  open,
  onOpenChange,
  bill,
  existingCategories = [],
}: BillFormModalProps) {
  const createBill = useCreateBill()
  const updateBill = useUpdateBill()

  const isEditing = !!bill

  const allCategories = [...new Set([...BILL_CATEGORIES, ...existingCategories])].sort()

  const [formData, setFormData] = useState<FormData>({
    title: '',
    amount: '',
    frequency: 'monthly',
    anchor_day: '1',
    category: '',
    is_active: true,
  })

  const [errors, setErrors] = useState<Partial<Record<keyof FormData, string>>>({})

  // Populate form when editing
  useEffect(() => {
    if (bill) {
      setFormData({
        title: bill.title,
        amount: bill.amount.toString(),
        frequency: bill.frequency as BillFrequency,
        anchor_day: bill.anchor_day?.toString() ?? '1',
        category: bill.category ?? '',
        is_active: bill.is_active,
      })
    } else {
      setFormData({
        title: '',
        amount: '',
        frequency: 'monthly',
        anchor_day: '1',
        category: '',
        is_active: true,
      })
    }
    setErrors({})
  }, [bill, open])

  const validate = (): boolean => {
    const newErrors: Partial<Record<keyof FormData, string>> = {}

    if (!formData.title.trim()) {
      newErrors.title = 'Title is required'
    }

    const amount = parseFloat(formData.amount)
    if (isNaN(amount) || amount <= 0) {
      newErrors.amount = 'Amount must be a positive number'
    }

    const anchorDay = parseInt(formData.anchor_day)
    if (isNaN(anchorDay) || anchorDay < 1 || anchorDay > 31) {
      newErrors.anchor_day = 'Day must be between 1 and 31'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async () => {
    if (!validate()) return

    const payload = {
      title: formData.title.trim(),
      amount: parseFloat(formData.amount),
      frequency: formData.frequency as DbBillFrequency,
      anchor_day: parseInt(formData.anchor_day),
      category: formData.category || null,
      is_active: formData.is_active,
    }

    if (isEditing && bill) {
      updateBill.mutate(
        { id: bill.id, data: payload },
        {
          onSuccess: () => {
            toast.success('Bill updated')
            onOpenChange(false)
          },
          onError: () => toast.error('Failed to update bill'),
        }
      )
    } else {
      createBill.mutate(payload, {
        onSuccess: () => {
          toast.success('Bill created')
          onOpenChange(false)
        },
        onError: () => toast.error('Failed to create bill'),
      })
    }
  }

  const isLoading = createBill.isPending || updateBill.isPending

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Edit Bill' : 'Add Bill'}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? 'Update the details of this recurring bill.'
              : 'Add a new recurring bill to track.'}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Title */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-text-primary">
              Title
            </label>
            <Input
              value={formData.title}
              onChange={(e) =>
                setFormData({ ...formData, title: e.target.value })
              }
              placeholder="e.g. Rent, Netflix"
            />
            {errors.title && (
              <p className="text-xs text-negative">{errors.title}</p>
            )}
          </div>

          {/* Amount */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-text-primary">
              Amount
            </label>
            <Input
              type="number"
              step="0.01"
              min="0"
              value={formData.amount}
              onChange={(e) =>
                setFormData({ ...formData, amount: e.target.value })
              }
              placeholder="0.00"
            />
            {errors.amount && (
              <p className="text-xs text-negative">{errors.amount}</p>
            )}
          </div>

          {/* Frequency */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-text-primary">
              Frequency
            </label>
            <Select
              value={formData.frequency}
              onValueChange={(value: BillFrequency) =>
                setFormData({ ...formData, frequency: value })
              }
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {FREQUENCY_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Anchor Day */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-text-primary">
              Day of Month
            </label>
            <Input
              type="number"
              min="1"
              max="31"
              value={formData.anchor_day}
              onChange={(e) =>
                setFormData({ ...formData, anchor_day: e.target.value })
              }
              placeholder="1-31"
            />
            {errors.anchor_day && (
              <p className="text-xs text-negative">{errors.anchor_day}</p>
            )}
            <p className="text-xs text-text-secondary">
              The day of the month this bill is typically due
            </p>
          </div>

          {/* Category */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-text-primary">
              Category
            </label>
            <Select
              value={formData.category}
              onValueChange={(value) =>
                setFormData({ ...formData, category: value === '__none__' ? '' : value })
              }
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select a category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="__none__">No category</SelectItem>
                {allCategories.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Active status */}
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="is_active"
              checked={formData.is_active}
              onChange={(e) =>
                setFormData({ ...formData, is_active: e.target.checked })
              }
              className="size-4 rounded border-input"
            />
            <label htmlFor="is_active" className="text-sm text-text-primary">
              Active (show in bill tracking)
            </label>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={isLoading}>
            {isLoading ? 'Saving...' : isEditing ? 'Save Changes' : 'Add Bill'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
