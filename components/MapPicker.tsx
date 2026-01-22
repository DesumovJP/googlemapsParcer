'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { MapPin, Navigation, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

interface MapPickerProps {
  coordinates: { lat: number; lng: number } | null
  radius: number
  mapCenter?: { lat: number; lng: number } | null
  onCoordinatesChange: (coords: { lat: number; lng: number } | null) => void
  onRadiusChange: (radius: number) => void
}

export function MapPicker({ coordinates, radius, mapCenter, onCoordinatesChange, onRadiusChange }: MapPickerProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const mapInstanceRef = useRef<L.Map | null>(null)
  const markerRef = useRef<L.Marker | null>(null)
  const circleRef = useRef<L.Circle | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isMapReady, setIsMapReady] = useState(false)

  // Stable callback for coordinates change
  const handleMapClick = useCallback((lat: number, lng: number) => {
    onCoordinatesChange({ lat, lng })
  }, [onCoordinatesChange])

  // Load Leaflet dynamically
  useEffect(() => {
    let mounted = true

    const loadLeaflet = async () => {
      // Add Leaflet CSS
      if (!document.getElementById('leaflet-css')) {
        const link = document.createElement('link')
        link.id = 'leaflet-css'
        link.rel = 'stylesheet'
        link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'
        document.head.appendChild(link)
      }

      // Load Leaflet JS
      const L = (await import('leaflet')).default

      if (!mounted || !mapRef.current) return

      // Check if map already initialized on this container
      if (mapInstanceRef.current) return

      // Fix default marker icons
      delete (L.Icon.Default.prototype as { _getIconUrl?: unknown })._getIconUrl
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
        iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
        shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
      })

      // Default center (Amsterdam)
      const defaultCenter: [number, number] = coordinates
        ? [coordinates.lat, coordinates.lng]
        : [52.3676, 4.9041]

      const newMap = L.map(mapRef.current).setView(defaultCenter, 13)
      mapInstanceRef.current = newMap

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap'
      }).addTo(newMap)

      // Add marker if coordinates exist
      if (coordinates) {
        const newMarker = L.marker([coordinates.lat, coordinates.lng]).addTo(newMap)
        markerRef.current = newMarker

        const newCircle = L.circle([coordinates.lat, coordinates.lng], {
          radius: radius * 1000, // km to m
          color: '#2196f3',
          fillColor: '#2196f3',
          fillOpacity: 0.1
        }).addTo(newMap)
        circleRef.current = newCircle
      }

      // Click to set marker
      newMap.on('click', (e: L.LeafletMouseEvent) => {
        handleMapClick(e.latlng.lat, e.latlng.lng)
      })

      if (mounted) {
        setIsLoading(false)
        setIsMapReady(true)
      }
    }

    loadLeaflet()

    return () => {
      mounted = false
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove()
        mapInstanceRef.current = null
        markerRef.current = null
        circleRef.current = null
      }
    }
  }, [handleMapClick])

  // Update marker and circle when coordinates change
  useEffect(() => {
    if (!isMapReady || !mapInstanceRef.current) return

    const map = mapInstanceRef.current

    const updateMarker = async () => {
      const L = (await import('leaflet')).default

      // Remove old marker and circle
      if (markerRef.current) {
        map.removeLayer(markerRef.current)
        markerRef.current = null
      }
      if (circleRef.current) {
        map.removeLayer(circleRef.current)
        circleRef.current = null
      }

      if (coordinates) {
        // Add new marker
        const newMarker = L.marker([coordinates.lat, coordinates.lng]).addTo(map)
        markerRef.current = newMarker

        // Add new circle
        const newCircle = L.circle([coordinates.lat, coordinates.lng], {
          radius: radius * 1000,
          color: '#2196f3',
          fillColor: '#2196f3',
          fillOpacity: 0.1
        }).addTo(map)
        circleRef.current = newCircle

        // Center map on new coordinates
        map.setView([coordinates.lat, coordinates.lng], map.getZoom())
      }
    }

    updateMarker()
  }, [coordinates, isMapReady, radius])

  // Update circle radius
  useEffect(() => {
    if (circleRef.current && coordinates) {
      circleRef.current.setRadius(radius * 1000)
    }
  }, [radius, coordinates])

  // Pan map when mapCenter changes (from location input)
  useEffect(() => {
    if (mapCenter && isMapReady && mapInstanceRef.current) {
      mapInstanceRef.current.setView([mapCenter.lat, mapCenter.lng], 13)
    }
  }, [mapCenter, isMapReady])

  // Get current location
  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      alert('Геолокація не підтримується вашим браузером')
      return
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords
        onCoordinatesChange({ lat: latitude, lng: longitude })
        if (mapInstanceRef.current) {
          mapInstanceRef.current.setView([latitude, longitude], 14)
        }
      },
      (error) => {
        switch (error.code) {
          case error.PERMISSION_DENIED:
            alert('Доступ до геолокації заблоковано. Дозвольте доступ в налаштуваннях браузера.')
            break
          case error.POSITION_UNAVAILABLE:
            alert('Інформація про місцезнаходження недоступна')
            break
          case error.TIMEOUT:
            alert('Час очікування геолокації вичерпано')
            break
          default:
            alert('Не вдалося отримати геолокацію')
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    )
  }

  const handleClear = () => {
    onCoordinatesChange(null)
  }

  return (
    <div className="space-y-3">
      {/* Controls */}
      <div className="flex items-center gap-2 flex-wrap">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleGetLocation}
          className="h-8 text-xs"
        >
          <Navigation className="h-3.5 w-3.5 mr-1" />
          Моя локація
        </Button>

        {coordinates && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleClear}
            className="h-8 text-xs text-muted-foreground"
          >
            <X className="h-3.5 w-3.5 mr-1" />
            Скинути
          </Button>
        )}

        {/* Radius input */}
        <div className="flex items-center gap-1.5 ml-auto">
          <span className="text-xs text-muted-foreground">Радіус:</span>
          <Input
            type="number"
            value={radius}
            onChange={(e) => onRadiusChange(Math.max(0.5, parseFloat(e.target.value) || 1))}
            min={0.5}
            max={50}
            step={0.5}
            className="w-16 h-7 text-xs"
          />
          <span className="text-xs text-muted-foreground">км</span>
        </div>
      </div>

      {/* Coordinates display */}
      {coordinates && (
        <div className="flex items-center gap-2 text-xs text-muted-foreground bg-secondary/50 rounded-md px-2 py-1">
          <MapPin className="h-3.5 w-3.5 text-primary" />
          <span>{coordinates.lat.toFixed(5)}, {coordinates.lng.toFixed(5)}</span>
        </div>
      )}

      {/* Map */}
      <div className="relative rounded-lg overflow-hidden border border-border">
        <div
          ref={mapRef}
          className="h-[200px] w-full bg-secondary/50"
        />
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-secondary/80">
            <span className="text-xs text-muted-foreground">Завантаження карти...</span>
          </div>
        )}
        {!coordinates && !isLoading && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <span className="text-xs text-muted-foreground bg-background/80 px-2 py-1 rounded">
              Клікніть на карту щоб обрати точку
            </span>
          </div>
        )}
      </div>
    </div>
  )
}
