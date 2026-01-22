'use client'

import { type Lead } from '@/lib/scraper'

interface StatsCardsProps {
  leads: Lead[]
  districtsSearched: number
}

export function StatsCards({ leads, districtsSearched }: StatsCardsProps) {
  const stats = {
    total: leads.length,
    withPhone: leads.filter(l => l.phone).length,
    withoutWebsite: leads.filter(l => !l.website).length,
    districts: districtsSearched
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
      <div className="stat-card">
        <div className="text-2xl md:text-3xl font-bold text-primary">{stats.total}</div>
        <div className="text-xs text-muted-foreground uppercase tracking-wide">Всього</div>
      </div>
      <div className="stat-card">
        <div className="text-2xl md:text-3xl font-bold text-emerald-400">{stats.withPhone}</div>
        <div className="text-xs text-muted-foreground uppercase tracking-wide">З телефоном</div>
      </div>
      <div className="stat-card">
        <div className="text-2xl md:text-3xl font-bold text-amber-400">{stats.withoutWebsite}</div>
        <div className="text-xs text-muted-foreground uppercase tracking-wide">Без сайту</div>
      </div>
      <div className="stat-card">
        <div className="text-2xl md:text-3xl font-bold text-blue-400">{stats.districts}</div>
        <div className="text-xs text-muted-foreground uppercase tracking-wide">Районів</div>
      </div>
    </div>
  )
}
