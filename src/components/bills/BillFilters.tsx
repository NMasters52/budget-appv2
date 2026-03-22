import { X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { BILL_CATEGORIES } from '@/lib/utils/recurrence'

export interface BillFiltersState {
  category: string | null
  activeOnly: boolean
}

interface BillFiltersProps {
  filters: BillFiltersState
  onFiltersChange: (filters: BillFiltersState) => void
  categories: string[]
}

export function BillFilters({
  filters,
  onFiltersChange,
  categories,
}: BillFiltersProps) {
  const allCategories = [...new Set([...BILL_CATEGORIES, ...categories])].sort()

  const hasActiveFilters = filters.category !== null || filters.activeOnly

  const clearFilters = () => {
    onFiltersChange({ category: null, activeOnly: false })
  }

  return (
    <div className="flex items-center gap-2">
      {/* Category filter */}
      <Select
        value={filters.category ?? '__all__'}
        onValueChange={(value) =>
          onFiltersChange({
            ...filters,
            category: value === '__all__' ? null : value,
          })
        }
      >
        <SelectTrigger className="w-40">
          <SelectValue placeholder="All categories" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="__all__">All categories</SelectItem>
          {allCategories.map((cat) => (
            <SelectItem key={cat} value={cat}>
              {cat}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Active only toggle */}
      <Button
        variant={filters.activeOnly ? 'default' : 'outline'}
        size="sm"
        onClick={() =>
          onFiltersChange({ ...filters, activeOnly: !filters.activeOnly })
        }
      >
        Active only
      </Button>

      {/* Clear filters */}
      {hasActiveFilters && (
        <Button variant="ghost" size="sm" onClick={clearFilters}>
          <X className="size-4" />
          Clear
        </Button>
      )}
    </div>
  )
}
