'use client'

import { useState, useEffect, useCallback } from 'react'
import { Play, Info } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { LocationAutocomplete } from '@/components/LocationAutocomplete'
import { MapPicker } from '@/components/MapPicker'
import { useLocale } from '@/hooks/useLocale'

export interface SearchOptions {
  category: string
  location: string
  districts: string[]
  coordinates?: { lat: number; lng: number } | null
  radius?: number
}

interface SearchPanelModalProps {
  onStart: (options: SearchOptions) => void
}

// Get coordinates for a location using Nominatim
async function getLocationCoordinates(location: string): Promise<{ lat: number; lng: number } | null> {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(location)}&limit=1`,
      { headers: { 'User-Agent': 'MapsParser/1.0', 'Accept-Language': 'en' } }
    )
    const data = await response.json()
    if (data && data.length > 0) {
      return { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) }
    }
    return null
  } catch {
    return null
  }
}

export function SearchPanelModal({ onStart }: SearchPanelModalProps) {
  const { t } = useLocale()
  const [categories, setCategories] = useState<Record<string, string>>({})
  const [selectedCategory, setSelectedCategory] = useState('')
  const [location, setLocation] = useState('')
  const [coordinates, setCoordinates] = useState<{ lat: number; lng: number } | null>(null)
  const [mapCenter, setMapCenter] = useState<{ lat: number; lng: number } | null>(null)
  const [radius, setRadius] = useState(2)

  useEffect(() => {
    fetch('/api/categories')
      .then(res => res.json())
      .then(data => {
        setCategories(data)
        if (Object.keys(data).length > 0) {
          setSelectedCategory(Object.keys(data)[0])
        }
      })
      .catch(() => setCategories({ restaurant: 'ресторани' }))
  }, [])

  // When location changes, update map center
  const handleLocationChange = useCallback(async (newLocation: string) => {
    setLocation(newLocation)
    if (newLocation.trim()) {
      const coords = await getLocationCoordinates(newLocation)
      if (coords) {
        setMapCenter(coords)
        // Don't set coordinates - let user click for precision
      }
    }
  }, [])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!location.trim()) {
      alert(t.enterLocation)
      return
    }

    onStart({
      category: selectedCategory,
      location,
      districts: [''],
      coordinates, // Will be null if user didn't click on map
      radius
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Category */}
      <div>
        <label className="text-xs text-muted-foreground mb-1.5 block">{t.businessCategory}</label>
        <Select value={selectedCategory} onValueChange={setSelectedCategory}>
          <SelectTrigger className="h-9">
            <SelectValue placeholder={t.selectCategory} />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(categories).map(([key, value]) => (
              <SelectItem key={key} value={key}>{value}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Location input */}
      <div>
        <label className="text-xs text-muted-foreground mb-1.5 block">
          {t.location} <span className="text-muted-foreground/50">{t.locationHint}</span>
        </label>
        <LocationAutocomplete
          value={location}
          onChange={handleLocationChange}
          placeholder="Amsterdam, London, New York..."
        />
      </div>

      {/* Map for precise point */}
      <div>
        <label className="text-xs text-muted-foreground mb-1.5 block">
          {t.searchPoint} <span className="text-muted-foreground/50">{t.optional}</span>
        </label>
        <MapPicker
          coordinates={coordinates}
          radius={radius}
          mapCenter={mapCenter}
          onCoordinatesChange={setCoordinates}
          onRadiusChange={setRadius}
        />
        <p className="text-[10px] text-muted-foreground mt-2 flex items-start gap-1">
          <Info className="h-3 w-3 mt-0.5 flex-shrink-0" />
          {coordinates
            ? t.distanceFromPoint
            : t.clickMapHint
          }
        </p>
      </div>

      <Button type="submit" className="w-full">
        <Play className="h-4 w-4 mr-2" />
        {t.startSearch}
      </Button>
    </form>
  )
}
