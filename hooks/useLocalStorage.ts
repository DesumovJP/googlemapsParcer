'use client'

import { useState, useEffect, useCallback } from 'react'

export function useLocalStorage<T>(key: string, initialValue: T): [T, (value: T | ((prev: T) => T)) => void, () => void] {
  // State to store our value
  // Pass initial state function to useState so logic is only executed once
  const [storedValue, setStoredValue] = useState<T>(initialValue)
  const [isInitialized, setIsInitialized] = useState(false)

  // Load from localStorage on mount
  useEffect(() => {
    if (typeof window === 'undefined') return

    try {
      const item = window.localStorage.getItem(key)
      if (item) {
        setStoredValue(JSON.parse(item))
      }
    } catch (error) {
      console.warn(`Error reading localStorage key "${key}":`, error)
    }
    setIsInitialized(true)
  }, [key])

  // Return a wrapped version of useState's setter function that
  // persists the new value to localStorage
  const setValue = useCallback((value: T | ((prev: T) => T)) => {
    try {
      // Allow value to be a function so we have same API as useState
      setStoredValue((prev) => {
        const valueToStore = value instanceof Function ? value(prev) : value

        // Save to localStorage
        if (typeof window !== 'undefined') {
          window.localStorage.setItem(key, JSON.stringify(valueToStore))
        }

        return valueToStore
      })
    } catch (error) {
      console.warn(`Error setting localStorage key "${key}":`, error)
    }
  }, [key])

  // Clear the stored value
  const clearValue = useCallback(() => {
    try {
      if (typeof window !== 'undefined') {
        window.localStorage.removeItem(key)
      }
      setStoredValue(initialValue)
    } catch (error) {
      console.warn(`Error clearing localStorage key "${key}":`, error)
    }
  }, [key, initialValue])

  // Only return stored value after initialization to prevent hydration mismatch
  const returnValue = isInitialized ? storedValue : initialValue

  return [returnValue, setValue, clearValue]
}

// Specific hook for leads persistence
export interface StoredLead {
  name: string
  rating: number
  reviews: number
  category: string
  address: string
  phone: string
  website: string
  websites?: string[]
  mapsUrl: string
  district?: string
  coordinates?: { lat: number; lng: number }
  distance?: number
}

export function usePersistedLeads() {
  return useLocalStorage<StoredLead[]>('gmaps-parser-leads', [])
}

// Hook for filter settings persistence
export interface FilterSettings {
  minReviews: number
  minRating: number
  withPhone: boolean
  withoutWebsite: boolean
}

export function usePersistedFilters() {
  return useLocalStorage<FilterSettings>('gmaps-parser-filters', {
    minReviews: 0,
    minRating: 0,
    withPhone: false,
    withoutWebsite: false,
  })
}

// Hook for completed/processed leads - these won't show in future searches
export function useCompletedLeads() {
  return useLocalStorage<string[]>('gmaps-parser-completed', [])
}

// Helper to create a unique lead ID
export function getLeadId(lead: { name: string; phone?: string; mapsUrl?: string }): string {
  // Use name + phone or name + mapsUrl as unique identifier
  const identifier = lead.phone || lead.mapsUrl || ''
  return `${lead.name.toLowerCase().trim()}|${identifier}`.replace(/\s+/g, '')
}
