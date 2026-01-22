'use client'

import { useState, useMemo, useCallback } from 'react'
import { Download, Trash2, Settings, Terminal, Square, ChevronRight, Sparkles, Globe } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { ResultsTable } from '@/components/ResultsTable'
import { FilterBar } from '@/components/FilterBar'
import { SearchPanelModal, type SearchOptions } from '@/components/SearchPanelModal'
import { LogModal } from '@/components/LogModal'
import { useSearch } from '@/hooks/useSearch'
import { usePersistedLeads, usePersistedFilters, useCompletedLeads, getLeadId, type FilterSettings } from '@/hooks/useLocalStorage'
import { useLocale } from '@/hooks/useLocale'
import { type Lead } from '@/lib/scraper'
import { cn } from '@/lib/utils'

type ViewTab = 'active' | 'completed'

export default function Home() {
  const { locale, setLocale, t } = useLocale()
  const [leads, setLeads, clearLeads] = usePersistedLeads()
  const [filters, setFilters] = usePersistedFilters()
  const [completedLeads, setCompletedLeads] = useCompletedLeads()
  const [newLeadIndex, setNewLeadIndex] = useState<number | undefined>()
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [logsOpen, setLogsOpen] = useState(false)
  const [viewTab, setViewTab] = useState<ViewTab>('active')

  const isLeadCompleted = useCallback((lead: Lead) => {
    const leadId = getLeadId(lead)
    return completedLeads.includes(leadId)
  }, [completedLeads])

  const toggleLeadCompleted = useCallback((lead: Lead) => {
    const leadId = getLeadId(lead)
    setCompletedLeads(prev => {
      if (prev.includes(leadId)) {
        return prev.filter(id => id !== leadId)
      } else {
        return [...prev, leadId]
      }
    })
  }, [setCompletedLeads])

  const handleResult = useCallback((lead: Lead) => {
    const leadId = getLeadId(lead)
    if (completedLeads.includes(leadId)) {
      return
    }

    setLeads(prev => {
      const exists = prev.some(l => l.name.toLowerCase() === lead.name.toLowerCase())
      if (exists) return prev
      setNewLeadIndex(prev.length)
      return [...prev, lead]
    })
  }, [setLeads, completedLeads])

  const { isSearching, logs, progress, startSearch, stopSearch, clearLogs } = useSearch({
    onResult: handleResult,
  })

  const { activeLeads, completedLeadsList } = useMemo(() => {
    const active: typeof leads = []
    const completed: typeof leads = []

    leads.forEach(lead => {
      if (isLeadCompleted(lead)) {
        completed.push(lead)
      } else {
        active.push(lead)
      }
    })

    return { activeLeads: active, completedLeadsList: completed }
  }, [leads, isLeadCompleted])

  const filteredLeads = useMemo(() => {
    const sourceLeads = viewTab === 'active' ? activeLeads : completedLeadsList

    return sourceLeads.filter(lead => {
      if (lead.reviews < filters.minReviews) return false
      if (lead.rating < filters.minRating) return false
      if (filters.withPhone && !lead.phone) return false
      const hasRealWebsite = lead.website &&
        lead.website.trim() !== '' &&
        !lead.website.includes('google.com')
      if (filters.withoutWebsite && hasRealWebsite) return false
      return true
    })
  }, [activeLeads, completedLeadsList, viewTab, filters])

  const handleFiltersChange = (newFilters: FilterSettings) => {
    setFilters(newFilters)
  }

  const handleStartSearch = (options: SearchOptions) => {
    clearLeads()
    setSettingsOpen(false)
    startSearch(options.category, options.location, options.districts, options.coordinates, options.radius)
  }

  const handleExportCSV = async () => {
    if (leads.length === 0) return
    try {
      const res = await fetch('/api/export-csv', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ leads: filteredLeads.length > 0 ? filteredLeads : leads })
      })
      const blob = await res.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'leads.csv'
      document.body.appendChild(a)
      a.click()
      a.remove()
      window.URL.revokeObjectURL(url)
    } catch (e) {
      console.error('Export error:', e)
    }
  }

  const lastLogs = logs.slice(-2)

  return (
    <main className="h-screen flex flex-col overflow-hidden">
      {/* Header */}
      <header className="flex items-center justify-between px-4 sm:px-5 py-3 neo-flat border-b border-white/[0.03]">
        <div className="flex items-center gap-3">
          {/* Logo */}
          <div className="w-10 h-10 rounded-xl neo-btn flex items-center justify-center overflow-hidden">
            <img
              src="/logo.jpg"
              alt="Logo"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="hidden sm:block">
            <h1 className="text-sm font-bold leading-none tracking-tight">{t.appName}</h1>
            <p className="text-[11px] text-muted-foreground mt-0.5 flex items-center gap-1">
              <Sparkles className="h-3 w-3" />
              {t.tagline}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          {/* Language Switcher */}
          <div className="flex items-center neo-inset rounded-lg p-0.5">
            <button
              onClick={() => setLocale('uk')}
              className={cn(
                'px-2 py-1 rounded-md text-xs font-medium transition-all',
                locale === 'uk'
                  ? 'neo-btn text-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              UA
            </button>
            <button
              onClick={() => setLocale('en')}
              className={cn(
                'px-2 py-1 rounded-md text-xs font-medium transition-all',
                locale === 'en'
                  ? 'neo-btn text-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              EN
            </button>
          </div>

          <Button
            size="sm"
            onClick={handleExportCSV}
            disabled={leads.length === 0}
            className={cn(
              'h-9 neo-btn border-0 font-medium',
              leads.length > 0
                ? 'bg-gradient-to-br from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-white shadow-lg shadow-emerald-500/25'
                : 'bg-secondary text-muted-foreground'
            )}
            title={t.export}
          >
            <Download className="h-4 w-4 sm:mr-2" />
            <span className="text-xs hidden sm:inline">{t.export}</span>
          </Button>
          <button
            onClick={() => leads.length > 0 && confirm(t.clearAll) && clearLeads()}
            disabled={leads.length === 0}
            className={cn(
              'h-9 w-9 rounded-xl neo-btn flex items-center justify-center btn-icon',
              leads.length > 0
                ? 'text-muted-foreground hover:text-destructive'
                : 'text-muted-foreground/30 cursor-not-allowed'
            )}
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Control Panel: Search + Logs */}
      <div className="grid grid-cols-2 gap-3 px-4 py-3">
        {/* Search Card */}
        <Dialog open={settingsOpen} onOpenChange={setSettingsOpen}>
          <DialogTrigger asChild>
            <button className={cn(
              'card-neo card-neo-hover p-3 text-left w-full',
              isSearching && 'neo-glow-emerald'
            )}>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className={cn(
                    'w-8 h-8 rounded-lg flex items-center justify-center',
                    isSearching
                      ? 'bg-emerald-500/20 text-emerald-400'
                      : 'bg-primary/10 text-primary'
                  )}>
                    <Settings className={cn('h-4 w-4', isSearching && 'animate-spin')} style={{ animationDuration: '3s' }} />
                  </div>
                  <span className="text-sm font-semibold">{t.search}</span>
                </div>
                <ChevronRight className={cn(
                  'h-4 w-4',
                  isSearching ? 'text-emerald-400' : 'text-muted-foreground'
                )} />
              </div>

              {isSearching ? (
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                    </span>
                    <span className="text-xs text-emerald-400 font-medium">{t.searching}</span>
                  </div>
                  {progress && (
                    <div className="space-y-1">
                      <div className="progress-neo h-1.5">
                        <div
                          className="progress-neo-bar h-full transition-all duration-300"
                          style={{ width: `${progress.percent}%` }}
                        />
                      </div>
                      <p className="text-[10px] text-muted-foreground truncate">
                        {progress.currentDistrict} • {progress.percent}%
                      </p>
                    </div>
                  )}
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={(e) => { e.stopPropagation(); stopSearch(); }}
                    className="w-full h-7 text-xs mt-1"
                  >
                    <Square className="h-3 w-3 mr-1.5" />
                    {t.stop}
                  </Button>
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">
                  {t.configureSearch}
                </p>
              )}
            </button>
          </DialogTrigger>
          <DialogContent className="max-w-md card-neo border-white/[0.03]">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5 text-primary" />
                {t.searchSettings}
              </DialogTitle>
            </DialogHeader>
            <SearchPanelModal onStart={handleStartSearch} />
          </DialogContent>
        </Dialog>

        {/* Logs Card */}
        <Dialog open={logsOpen} onOpenChange={setLogsOpen}>
          <DialogTrigger asChild>
            <button className="card-neo card-neo-hover p-3 text-left w-full">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center">
                    <Terminal className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <span className="text-sm font-semibold">{t.log}</span>
                  {isSearching && (
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                    </span>
                  )}
                </div>
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              </div>
              <div className="space-y-0.5 min-h-[32px]">
                {lastLogs.length > 0 ? lastLogs.map((log) => (
                  <p
                    key={log.id}
                    className={cn(
                      'text-[10px] font-mono truncate',
                      log.type === 'success' && 'text-emerald-400',
                      log.type === 'error' && 'text-red-400',
                      log.type === 'warning' && 'text-amber-400',
                      log.type === 'info' && 'text-muted-foreground'
                    )}
                  >
                    {log.message}
                  </p>
                )) : (
                  <p className="text-[10px] text-muted-foreground/50">
                    {t.logsWillAppear}
                  </p>
                )}
              </div>
            </button>
          </DialogTrigger>
          <DialogContent className="max-w-3xl h-[70vh] card-neo border-white/[0.03] flex flex-col">
            <DialogHeader className="flex-shrink-0 flex flex-row items-center justify-between">
              <DialogTitle className="flex items-center gap-2">
                <Terminal className="h-5 w-5 text-primary" />
                {t.parserLog}
              </DialogTitle>
              <Button
                variant="outline"
                size="sm"
                onClick={clearLogs}
                className="h-7 text-xs neo-btn border-0"
              >
                {t.clear}
              </Button>
            </DialogHeader>
            <div className="flex-1 min-h-0 mt-3">
              <LogModal logs={logs} />
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filter Bar */}
      <div className="px-4 py-2 neo-flat border-y border-white/[0.03]">
        <FilterBar
          filters={filters}
          onFiltersChange={handleFiltersChange}
          filteredCount={filteredLeads.length}
          totalCount={viewTab === 'active' ? activeLeads.length : completedLeadsList.length}
          viewTab={viewTab}
          onViewTabChange={setViewTab}
          activeCount={activeLeads.length}
          completedCount={completedLeadsList.length}
        />
      </div>

      {/* Results Table */}
      <div className="flex-1 overflow-hidden">
        <ResultsTable
          leads={filteredLeads}
          newLeadIndex={newLeadIndex}
          fullHeight
          isLeadCompleted={isLeadCompleted}
          onToggleCompleted={toggleLeadCompleted}
          viewMode={viewTab}
        />
      </div>
    </main>
  )
}
