'use client'

import { Phone, Globe, X, CheckCircle2, Inbox } from 'lucide-react'
import { type FilterSettings } from '@/hooks/useLocalStorage'
import { useLocale } from '@/hooks/useLocale'
import { cn } from '@/lib/utils'

type ViewTab = 'active' | 'completed'

interface FilterBarProps {
  filters: FilterSettings
  onFiltersChange: (filters: FilterSettings) => void
  filteredCount: number
  totalCount: number
  viewTab: ViewTab
  onViewTabChange: (tab: ViewTab) => void
  activeCount: number
  completedCount: number
}

export function FilterBar({
  filters,
  onFiltersChange,
  filteredCount,
  totalCount,
  viewTab,
  onViewTabChange,
  activeCount,
  completedCount
}: FilterBarProps) {
  const { t } = useLocale()
  const hasActiveFilters = filters.minReviews > 0 || filters.minRating > 0 || filters.withPhone || filters.withoutWebsite

  const clearFilters = () => {
    onFiltersChange({ minReviews: 0, minRating: 0, withPhone: false, withoutWebsite: false })
  }

  return (
    <div className="flex items-center gap-3 overflow-x-auto scrollbar-hide">
      {/* Tabs - Segmented Control */}
      <div className="flex items-center neo-inset rounded-lg p-1 shrink-0">
        <button
          onClick={() => onViewTabChange('active')}
          className={cn(
            'flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium transition-all',
            viewTab === 'active'
              ? 'neo-btn bg-gradient-to-br from-slate-700 to-slate-800 text-foreground shadow-md'
              : 'text-muted-foreground hover:text-foreground'
          )}
        >
          <Inbox className="h-3.5 w-3.5" />
          <span>{t.new}</span>
          <span className={cn(
            'px-1.5 py-0.5 rounded text-[10px] font-bold tabular-nums',
            viewTab === 'active'
              ? 'bg-primary/20 text-primary'
              : 'bg-white/5 text-muted-foreground'
          )}>
            {activeCount}
          </span>
        </button>
        <button
          onClick={() => onViewTabChange('completed')}
          className={cn(
            'flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium transition-all',
            viewTab === 'completed'
              ? 'neo-btn bg-gradient-to-br from-emerald-600/30 to-emerald-700/30 text-emerald-400 shadow-md'
              : 'text-muted-foreground hover:text-foreground'
          )}
        >
          <CheckCircle2 className="h-3.5 w-3.5" />
          <span>{t.done}</span>
          <span className={cn(
            'px-1.5 py-0.5 rounded text-[10px] font-bold tabular-nums',
            viewTab === 'completed'
              ? 'bg-emerald-500/20 text-emerald-300'
              : 'bg-white/5 text-muted-foreground'
          )}>
            {completedCount}
          </span>
        </button>
      </div>

      {/* Divider */}
      <div className="h-6 w-px bg-border/50 shrink-0 hidden sm:block" />

      {/* Filters */}
      <div className="flex items-center gap-2 shrink-0">
        {/* Min Reviews */}
        <select
          value={filters.minReviews}
          onChange={(e) => onFiltersChange({ ...filters, minReviews: parseInt(e.target.value) })}
          className={cn(
            'h-8 px-2 text-xs rounded-lg neo-inset border-0 outline-none',
            'focus:ring-2 focus:ring-primary/30',
            '[&>option]:bg-slate-800 [&>option]:text-foreground',
            filters.minReviews > 0 ? 'text-primary' : 'text-muted-foreground'
          )}
          title="Мінімум відгуків"
        >
          <option value={0}>{t.reviewsAll}</option>
          <option value={5}>{t.reviews5}</option>
          <option value={10}>{t.reviews10}</option>
          <option value={25}>{t.reviews25}</option>
          <option value={50}>{t.reviews50}</option>
          <option value={100}>{t.reviews100}</option>
        </select>

        {/* Min Rating */}
        <select
          value={filters.minRating}
          onChange={(e) => onFiltersChange({ ...filters, minRating: parseFloat(e.target.value) })}
          className={cn(
            'h-8 px-2 text-xs rounded-lg neo-inset border-0 outline-none',
            'focus:ring-2 focus:ring-primary/30',
            '[&>option]:bg-slate-800 [&>option]:text-foreground',
            filters.minRating > 0 ? 'text-amber-400' : 'text-muted-foreground'
          )}
          title="Мінімальний рейтинг"
        >
          <option value={0}>{t.ratingAll}</option>
          <option value={3}>3.0+ ★</option>
          <option value={3.5}>3.5+ ★</option>
          <option value={4}>4.0+ ★</option>
          <option value={4.5}>4.5+ ★</option>
        </select>

        {/* Toggle: With Phone */}
        <button
          type="button"
          onClick={() => onFiltersChange({ ...filters, withPhone: !filters.withPhone })}
          className={cn(
            'h-8 px-3 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all',
            filters.withPhone
              ? 'neo-btn bg-gradient-to-br from-emerald-600/30 to-emerald-700/30 text-emerald-400'
              : 'neo-inset text-muted-foreground hover:text-foreground'
          )}
          title="Тільки з телефоном"
        >
          <Phone className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">{t.phone}</span>
        </button>

        {/* Toggle: Without Website */}
        <button
          type="button"
          onClick={() => onFiltersChange({ ...filters, withoutWebsite: !filters.withoutWebsite })}
          className={cn(
            'h-8 px-3 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all',
            filters.withoutWebsite
              ? 'neo-btn bg-gradient-to-br from-amber-600/30 to-amber-700/30 text-amber-400'
              : 'neo-inset text-muted-foreground hover:text-foreground'
          )}
          title="Без сайту"
        >
          <Globe className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">{t.noWebsite}</span>
        </button>

        {/* Clear filters */}
        {hasActiveFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="h-8 w-8 rounded-lg neo-inset flex items-center justify-center text-muted-foreground hover:text-destructive transition-colors"
            title="Скинути фільтри"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Results count */}
      <div className="ml-auto flex items-center gap-1.5 shrink-0 px-3 py-1.5 rounded-lg bg-white/[0.02]">
        <span className="text-sm font-bold text-foreground tabular-nums">{filteredCount}</span>
        <span className="text-xs text-muted-foreground">/ {totalCount}</span>
      </div>
    </div>
  )
}
