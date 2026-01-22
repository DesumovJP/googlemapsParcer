'use client'

import { useState, useMemo } from 'react'
import { ArrowUpDown, ArrowUp, ArrowDown, ExternalLink, MapPin, Phone, Globe, Copy, Check, Star, CheckCircle2, Instagram, Facebook, Youtube } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { type Lead } from '@/lib/scraper'
import { useLocale } from '@/hooks/useLocale'
import { cn } from '@/lib/utils'

type SortField = 'name' | 'rating' | 'reviews' | 'phone' | 'website' | 'distance'
type SortDirection = 'asc' | 'desc'

// Helper to detect link type and get appropriate styling
function getLinkInfo(url: string): { icon: React.ReactNode; label: string; color: string } {
  const lowerUrl = url.toLowerCase()
  if (lowerUrl.includes('instagram.com')) {
    return { icon: <Instagram className="h-3 w-3" />, label: 'Instagram', color: 'text-pink-400' }
  }
  if (lowerUrl.includes('facebook.com')) {
    return { icon: <Facebook className="h-3 w-3" />, label: 'Facebook', color: 'text-blue-500' }
  }
  if (lowerUrl.includes('youtube.com')) {
    return { icon: <Youtube className="h-3 w-3" />, label: 'YouTube', color: 'text-red-500' }
  }
  if (lowerUrl.includes('tiktok.com')) {
    return { icon: <span className="text-[10px]">TT</span>, label: 'TikTok', color: 'text-foreground' }
  }
  if (lowerUrl.includes('twitter.com') || lowerUrl.includes('x.com')) {
    return { icon: <span className="text-[10px]">X</span>, label: 'Twitter', color: 'text-foreground' }
  }
  if (lowerUrl.includes('linkedin.com')) {
    return { icon: <span className="text-[10px]">in</span>, label: 'LinkedIn', color: 'text-blue-400' }
  }
  // Default - website
  return { icon: <ExternalLink className="h-3 w-3" />, label: 'Сайт', color: 'text-blue-400' }
}

// Component to render multiple links (icons only - for desktop)
function WebsiteLinks({ websites, website, noDataLabel }: { websites?: string[]; website?: string; noDataLabel: string }) {
  const links = websites && websites.length > 0 ? websites : (website ? [website] : [])

  if (links.length === 0) {
    return <Badge className="text-[9px] bg-amber-500/10 text-amber-500 border-amber-500/20 px-1.5 py-0">{noDataLabel}</Badge>
  }

  return (
    <div className="flex flex-wrap gap-1">
      {links.slice(0, 3).map((url, idx) => {
        const { icon, color } = getLinkInfo(url)
        return (
          <a
            key={idx}
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              'inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] bg-secondary/50 hover:bg-secondary transition-colors',
              color
            )}
            title={url}
          >
            {icon}
          </a>
        )
      })}
      {links.length > 3 && (
        <span className="text-[10px] text-muted-foreground">+{links.length - 3}</span>
      )}
    </div>
  )
}

// Helper to get display URL (shortened for readability)
function getDisplayUrl(url: string): string {
  try {
    const urlObj = new URL(url)
    // Remove www. prefix and trailing slash
    let display = urlObj.hostname.replace(/^www\./, '')
    if (urlObj.pathname && urlObj.pathname !== '/') {
      display += urlObj.pathname.replace(/\/$/, '')
    }
    return display
  } catch {
    return url
  }
}

// Component to render full website links (for mobile)
function WebsiteLinksFull({ websites, website, noWebsiteLabel }: { websites?: string[]; website?: string; noWebsiteLabel: string }) {
  const links = websites && websites.length > 0 ? websites : (website ? [website] : [])

  if (links.length === 0) {
    return (
      <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground/40">
        <Globe className="h-3.5 w-3.5 shrink-0" />
        <span>{noWebsiteLabel}</span>
      </div>
    )
  }

  return (
    <div className="space-y-1">
      {links.map((url, idx) => {
        const { icon, color } = getLinkInfo(url)
        return (
          <div key={idx} className="flex items-center gap-1.5">
            <span className={cn('shrink-0', color)}>{icon}</span>
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className={cn('text-[11px] truncate hover:underline', color)}
            >
              {getDisplayUrl(url)}
            </a>
          </div>
        )
      })}
    </div>
  )
}

interface ResultsTableProps {
  leads: Lead[]
  newLeadIndex?: number
  fullHeight?: boolean
  isLeadCompleted?: (lead: Lead) => boolean
  onToggleCompleted?: (lead: Lead) => void
  viewMode?: 'active' | 'completed'
}

function CopyButton({ text, className }: { text: string; className?: string }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation()
    await navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <button
      onClick={handleCopy}
      className={cn('p-1 rounded hover:bg-secondary transition-colors', className)}
    >
      {copied ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3 text-muted-foreground" />}
    </button>
  )
}

// Mobile card component - improved structure
function LeadCard({ lead, index, isNew, isCompleted, onToggleCompleted, t }: {
  lead: Lead
  index: number
  isNew: boolean
  isCompleted: boolean
  onToggleCompleted?: () => void
  t: { m: string; km: string; noPhone: string; noWebsiteShort: string; processed: string; process: string; returnToActive: string }
}) {
  const handleToggle = () => {
    if (isCompleted) {
      if (confirm(t.returnToActive)) {
        onToggleCompleted?.()
      }
    } else {
      onToggleCompleted?.()
    }
  }

  return (
    <div
      className={cn(
        'card-neo p-4 transition-all',
        isNew && 'neo-glow-primary animate-highlight',
        isCompleted && 'opacity-60'
      )}
    >
      {/* Header: Name + Rating + Distance */}
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] text-muted-foreground/40 font-mono">#{index + 1}</span>
            <h3 className="font-medium text-sm truncate">{lead.name}</h3>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {/* Distance */}
          {lead.distance !== undefined && (
            <span className="text-[10px] text-primary font-medium px-1.5 py-0.5 bg-primary/10 rounded">
              {lead.distance < 1
                ? `${Math.round(lead.distance * 1000)} ${t.m}`
                : `${lead.distance.toFixed(1)} ${t.km}`}
            </span>
          )}
          {/* Rating */}
          <div className="flex items-center gap-0.5">
            <Star className="h-3 w-3 text-amber-400 fill-amber-400" />
            <span className="text-xs font-semibold">{(lead.rating || 0).toFixed(1)}</span>
            <span className="text-[9px] text-muted-foreground">({lead.reviews || 0})</span>
          </div>
        </div>
      </div>

      {/* Address - clickable to open Google Maps */}
      {lead.address && (
        <a
          href={lead.mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="block text-[11px] text-muted-foreground mb-2 hover:text-primary transition-colors truncate"
        >
          {lead.address}
        </a>
      )}

      {/* Phone */}
      <div className="mb-2">
        {lead.phone ? (
          <div className="flex items-center gap-1">
            <a href={`tel:${lead.phone}`} className="text-xs text-emerald-400 font-medium">
              {lead.phone}
            </a>
            <CopyButton text={lead.phone} />
          </div>
        ) : (
          <span className="text-xs text-muted-foreground/40">{t.noPhone}</span>
        )}
      </div>

      {/* Websites - full links */}
      <div className="mb-3">
        <WebsiteLinksFull websites={lead.websites} website={lead.website} noWebsiteLabel={t.noWebsiteShort} />
      </div>

      {/* Actions */}
      <div className="flex items-center justify-end pt-3 mt-3 border-t border-white/[0.03]">
        {onToggleCompleted && (
          <button
            onClick={handleToggle}
            className={cn(
              'flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium transition-all',
              isCompleted
                ? 'neo-btn bg-gradient-to-br from-emerald-600/30 to-emerald-700/30 text-emerald-400'
                : 'neo-inset text-muted-foreground hover:text-primary'
            )}
          >
            <CheckCircle2 className="h-4 w-4" />
            {isCompleted ? t.processed : t.process}
          </button>
        )}
      </div>
    </div>
  )
}

export function ResultsTable({ leads, newLeadIndex, fullHeight, isLeadCompleted, onToggleCompleted, viewMode = 'active' }: ResultsTableProps) {
  const { t } = useLocale()
  const [sortField, setSortField] = useState<SortField>('name')
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc')

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc')
    } else {
      setSortField(field)
      setSortDirection('asc')
    }
  }

  const sortedLeads = useMemo(() => {
    return [...leads].sort((a, b) => {
      let aVal: string | number
      let bVal: string | number

      switch (sortField) {
        case 'name':
          aVal = a.name.toLowerCase()
          bVal = b.name.toLowerCase()
          break
        case 'rating':
          aVal = a.rating || 0
          bVal = b.rating || 0
          break
        case 'reviews':
          aVal = a.reviews || 0
          bVal = b.reviews || 0
          break
        case 'phone':
          aVal = a.phone ? 1 : 0
          bVal = b.phone ? 1 : 0
          break
        case 'website':
          aVal = a.website ? 0 : 1
          bVal = b.website ? 0 : 1
          break
        case 'distance':
          aVal = a.distance ?? 9999
          bVal = b.distance ?? 9999
          break
        default:
          return 0
      }

      if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1
      if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1
      return 0
    })
  }, [leads, sortField, sortDirection])

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return <ArrowUpDown className="h-3 w-3 ml-1 opacity-30" />
    return sortDirection === 'asc'
      ? <ArrowUp className="h-3 w-3 ml-1 text-primary" />
      : <ArrowDown className="h-3 w-3 ml-1 text-primary" />
  }

  const SortableHeader = ({ field, children, className }: { field: SortField, children: React.ReactNode, className?: string }) => (
    <th
      className={cn(
        'px-3 py-2 text-left text-[11px] font-medium text-muted-foreground uppercase tracking-wider cursor-pointer select-none hover:text-primary transition-colors whitespace-nowrap bg-card/80 backdrop-blur-sm',
        sortField === field && 'text-primary',
        className
      )}
      onClick={() => handleSort(field)}
    >
      <span className="flex items-center">
        {children}
        <SortIcon field={field} />
      </span>
    </th>
  )

  // Mobile sort button
  const SortButton = ({ field, label }: { field: SortField; label: string }) => (
    <button
      onClick={() => handleSort(field)}
      className={cn(
        'px-3 py-1.5 rounded-lg text-[11px] font-medium transition-all shrink-0',
        sortField === field
          ? 'neo-btn text-primary shadow-sm'
          : 'neo-inset text-muted-foreground hover:text-foreground'
      )}
    >
      {label}
      {sortField === field && (
        <span className="ml-1">{sortDirection === 'asc' ? '↑' : '↓'}</span>
      )}
    </button>
  )

  if (leads.length === 0) {
    return (
      <div className={cn('flex items-center justify-center', fullHeight ? 'h-full' : 'py-16')}>
        <div className="text-center px-6">
          <div className="empty-state-icon mx-auto mb-5">
            {viewMode === 'completed' ? (
              <CheckCircle2 className="h-10 w-10 text-muted-foreground/20" />
            ) : (
              <MapPin className="h-10 w-10 text-muted-foreground/20" />
            )}
          </div>
          <h3 className="text-base font-semibold text-foreground mb-2">
            {viewMode === 'completed' ? t.noProcessed : t.emptyYet}
          </h3>
          <p className="text-sm text-muted-foreground max-w-[280px] mx-auto">
            {viewMode === 'completed'
              ? t.markAsProcessed
              : t.clickSearchToFind}
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className={cn('overflow-auto', fullHeight ? 'h-full' : 'max-h-[500px]')}>
      {/* Mobile: Card Layout */}
      <div className="md:hidden">
        {/* Sort buttons */}
        <div className="sticky top-0 z-10 glass border-b border-white/[0.03] px-4 py-2.5 flex items-center gap-2 overflow-x-auto scrollbar-hide">
          <span className="text-[10px] text-muted-foreground shrink-0 font-medium">{t.sorting}</span>
          <SortButton field="name" label={t.name} />
          <SortButton field="rating" label={t.rating} />
          <SortButton field="distance" label={t.distance} />
          <SortButton field="phone" label={t.phone} />
        </div>

        {/* Cards */}
        <div className="p-4 space-y-3">
          {sortedLeads.map((lead, idx) => (
            <LeadCard
              key={`${lead.name}-${lead.mapsUrl}-${idx}`}
              lead={lead}
              index={idx}
              isNew={leads.indexOf(lead) === newLeadIndex}
              isCompleted={isLeadCompleted?.(lead) ?? false}
              onToggleCompleted={onToggleCompleted ? () => onToggleCompleted(lead) : undefined}
              t={{ m: t.m, km: t.km, noPhone: t.noPhone, noWebsiteShort: t.noWebsiteShort, processed: t.processed, process: t.process, returnToActive: t.returnToActive }}
            />
          ))}
        </div>
      </div>

      {/* Desktop: Table Layout */}
      <table className="w-full hidden md:table">
        <thead className="sticky top-0 z-10">
          <tr className="border-b border-border">
            <th className="px-3 py-2 text-left text-[11px] font-medium text-muted-foreground uppercase tracking-wider bg-card/80 backdrop-blur-sm w-10">
              #
            </th>
            <SortableHeader field="name">{t.name}</SortableHeader>
            <SortableHeader field="phone">
              <Phone className="h-3 w-3 mr-1" />
              {t.phone}
            </SortableHeader>
            <SortableHeader field="website" className="hidden lg:table-cell">
              <Globe className="h-3 w-3 mr-1" />
              {t.website}
            </SortableHeader>
            <SortableHeader field="rating">
              <Star className="h-3 w-3 mr-1" />
              {t.rating}
            </SortableHeader>
            <SortableHeader field="reviews" className="hidden lg:table-cell">{t.reviews}</SortableHeader>
            <th className="px-3 py-2 text-right text-[11px] font-medium text-muted-foreground uppercase tracking-wider bg-card/80 backdrop-blur-sm">
              {t.actions}
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border/50">
          {sortedLeads.map((lead, idx) => {
            const isNew = leads.indexOf(lead) === newLeadIndex
            const isCompleted = isLeadCompleted?.(lead) ?? false
            return (
              <tr
                key={`${lead.name}-${lead.mapsUrl}-${idx}`}
                className={cn(
                  'group transition-colors',
                  isNew && 'animate-highlight',
                  idx % 2 === 0 ? 'bg-transparent' : 'bg-secondary/10',
                  'hover:bg-primary/5',
                  isCompleted && 'opacity-50 bg-emerald-500/5'
                )}
              >
                {/* # */}
                <td className="px-3 py-2.5 text-[10px] text-muted-foreground/50 font-mono">
                  {idx + 1}
                </td>

                {/* Name + Address + Distance */}
                <td className="px-3 py-2.5 max-w-[280px]">
                  <div className="font-medium text-sm truncate">{lead.name}</div>
                  <div className="flex items-center gap-2 mt-0.5">
                    {lead.distance !== undefined && (
                      <span className="text-[10px] text-primary font-medium shrink-0">
                        {lead.distance < 1
                          ? `${Math.round(lead.distance * 1000)} ${t.m}`
                          : `${lead.distance.toFixed(1)} ${t.km}`}
                      </span>
                    )}
                    {lead.address && (
                      <a
                        href={lead.mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[10px] text-muted-foreground/70 truncate hover:text-primary transition-colors"
                      >
                        {lead.address}
                      </a>
                    )}
                  </div>
                </td>

                {/* Phone */}
                <td className="px-3 py-2.5">
                  {lead.phone ? (
                    <div className="flex items-center gap-1 group/phone">
                      <a href={`tel:${lead.phone}`} className="text-emerald-400 hover:text-emerald-300 text-xs font-medium">
                        {lead.phone}
                      </a>
                      <CopyButton text={lead.phone} className="opacity-0 group-hover/phone:opacity-100" />
                    </div>
                  ) : (
                    <span className="text-muted-foreground/30 text-xs">—</span>
                  )}
                </td>

                {/* Website(s) - full links */}
                <td className="px-3 py-2.5 hidden lg:table-cell max-w-[200px]">
                  <WebsiteLinksFull websites={lead.websites} website={lead.website} noWebsiteLabel={t.noWebsiteShort} />
                </td>

                {/* Rating */}
                <td className="px-3 py-2.5">
                  <div className="flex items-center gap-1">
                    <span className={cn(
                      'text-xs font-semibold',
                      (lead.rating || 0) >= 4.5 ? 'text-emerald-400' :
                      (lead.rating || 0) >= 4.0 ? 'text-lime-400' :
                      (lead.rating || 0) >= 3.5 ? 'text-amber-400' :
                      'text-muted-foreground'
                    )}>
                      {(lead.rating || 0).toFixed(1)}
                    </span>
                    <Star className="h-3 w-3 text-amber-400 fill-amber-400" />
                  </div>
                  <div className="text-[10px] text-muted-foreground/50 lg:hidden">
                    {lead.reviews || 0} {t.rev}
                  </div>
                </td>

                {/* Reviews */}
                <td className="px-3 py-2.5 hidden lg:table-cell">
                  <span className={cn(
                    'text-xs',
                    (lead.reviews || 0) >= 100 ? 'text-foreground font-medium' :
                    (lead.reviews || 0) >= 50 ? 'text-foreground/80' :
                    'text-muted-foreground'
                  )}>
                    {lead.reviews || 0}
                  </span>
                </td>

                {/* Actions (complete button only) */}
                <td className="px-3 py-2.5">
                  <div className="flex items-center justify-end">
                    {onToggleCompleted && (
                      <button
                        onClick={() => {
                          if (isCompleted) {
                            if (confirm(t.returnToActive)) {
                              onToggleCompleted(lead)
                            }
                          } else {
                            onToggleCompleted(lead)
                          }
                        }}
                        className={cn(
                          'flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium transition-colors',
                          isCompleted
                            ? 'bg-emerald-500/20 text-emerald-400'
                            : 'bg-secondary/70 text-muted-foreground hover:bg-secondary hover:text-foreground'
                        )}
                        title={isCompleted ? t.clickToReturn : t.markAsProcessedTitle}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span className="hidden xl:inline">{isCompleted ? t.processed : t.process}</span>
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
