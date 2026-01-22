'use client'

import { useState, useCallback, useRef, useEffect } from 'react'
import { type Lead } from '@/lib/scraper'

export interface LogMessage {
  id: number
  timestamp: Date
  message: string
  type: 'info' | 'success' | 'error' | 'warning'
}

export interface SearchProgress {
  districtIndex: number
  totalDistricts: number
  currentDistrict: string
  percent: number
}

export interface UseSearchOptions {
  onResult?: (lead: Lead) => void
  onComplete?: (totalLeads: number) => void
  onError?: (error: string) => void
}

export function useSearch(options: UseSearchOptions = {}) {
  const [isSearching, setIsSearching] = useState(false)
  const [sessionId, setSessionId] = useState<string | null>(null)
  const [logs, setLogs] = useState<LogMessage[]>([
    { id: 0, timestamp: new Date(), message: 'Готовий до роботи.', type: 'info' }
  ])
  const [progress, setProgress] = useState<SearchProgress | null>(null)
  const [districtsSearched, setDistrictsSearched] = useState(0)

  const eventSourceRef = useRef<EventSource | null>(null)
  const logIdRef = useRef(1)

  // Clean up on unmount
  useEffect(() => {
    return () => {
      if (eventSourceRef.current) {
        eventSourceRef.current.close()
      }
    }
  }, [])

  const addLog = useCallback((message: string, type: LogMessage['type'] = 'info') => {
    setLogs(prev => [
      ...prev,
      {
        id: logIdRef.current++,
        timestamp: new Date(),
        message,
        type
      }
    ])
  }, [])

  const clearLogs = useCallback(() => {
    logIdRef.current = 1
    setLogs([{ id: 0, timestamp: new Date(), message: 'Консоль очищено', type: 'info' }])
  }, [])

  const getLogType = (message: string): LogMessage['type'] => {
    if (message.includes('ДОДАНО') || message.includes('Завершено')) return 'success'
    if (message.includes('ПОМИЛКА') || message.includes('Помилка')) return 'error'
    if (message.includes('Пропущено') || message.includes('Зупинено')) return 'warning'
    return 'info'
  }

  const startSearch = useCallback((
    category: string,
    city: string,
    districts: string[],
    coordinates?: { lat: number; lng: number } | null,
    radius?: number
  ) => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close()
    }

    setIsSearching(true)
    setProgress(null)
    setDistrictsSearched(0)
    addLog('Старт пошуку...', 'info')

    const params = new URLSearchParams({
      category,
      city,
      districts: JSON.stringify(districts)
    })

    // Add radius for filtering by distance
    if (radius) {
      params.set('radius', radius.toString())
    }

    // Add coordinates if searching by map point
    if (coordinates) {
      params.set('lat', coordinates.lat.toString())
      params.set('lng', coordinates.lng.toString())
    }

    const eventSource = new EventSource(`/api/search/stream?${params}`)
    eventSourceRef.current = eventSource

    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data)

        switch (data.type) {
          case 'session':
            setSessionId(data.sessionId)
            break

          case 'log':
            addLog(data.message, getLogType(data.message))
            break

          case 'lead':
            options.onResult?.(data.lead)
            break

          case 'progress':
            if (data.districtIndex !== undefined) {
              const percent = Math.round(((data.districtIndex + 1) / data.totalDistricts) * 100)
              setProgress({
                districtIndex: data.districtIndex,
                totalDistricts: data.totalDistricts,
                currentDistrict: data.district || '',
                percent
              })
              setDistrictsSearched(data.districtIndex + 1)
            }
            break

          case 'complete':
            addLog(`ЗАВЕРШЕНО! Знайдено ${data.totalLeads} лідів`, 'success')
            setIsSearching(false)
            setProgress(prev => prev ? { ...prev, percent: 100 } : null)
            options.onComplete?.(data.totalLeads)
            eventSource.close()
            break

          case 'error':
            addLog(`ПОМИЛКА: ${data.message}`, 'error')
            setIsSearching(false)
            options.onError?.(data.message)
            eventSource.close()
            break
        }
      } catch (e) {
        console.error('Error parsing SSE message:', e)
      }
    }

    eventSource.onerror = () => {
      addLog("З'єднання втрачено", 'error')
      setIsSearching(false)
      eventSource.close()
    }
  }, [addLog, options])

  const stopSearch = useCallback(async () => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close()
      eventSourceRef.current = null
    }

    if (sessionId) {
      try {
        await fetch('/api/search/stop', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sessionId })
        })
      } catch (e) {
        console.error('Error stopping search:', e)
      }
    }

    addLog('Зупинено користувачем', 'warning')
    setIsSearching(false)
    setSessionId(null)
  }, [sessionId, addLog])

  return {
    isSearching,
    logs,
    progress,
    districtsSearched,
    startSearch,
    stopSearch,
    clearLogs,
    addLog
  }
}
