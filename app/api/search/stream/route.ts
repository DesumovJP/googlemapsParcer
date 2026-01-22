import { NextRequest } from 'next/server'
import { CATEGORIES, getCategorySearchTerm, calculateDistance, extractCoordsFromUrl, type Lead } from '@/lib/scraper'
import { activeSessions, generateSessionId } from '@/lib/sessions'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// Get city center coordinates from Nominatim
async function getCityCoordinates(city: string): Promise<{ lat: number; lng: number } | null> {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(city)}&limit=1`,
      {
        headers: {
          'User-Agent': 'MapsParser/1.0',
          'Accept-Language': 'en',
        },
      }
    )
    const data = await response.json()
    if (data && data.length > 0) {
      return {
        lat: parseFloat(data[0].lat),
        lng: parseFloat(data[0].lon),
      }
    }
    return null
  } catch {
    return null
  }
}

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const category = searchParams.get('category')
  const city = searchParams.get('city')
  const districtsParam = searchParams.get('districts')

  // Coordinates for map-based search
  const lat = searchParams.get('lat')
  const lng = searchParams.get('lng')
  const radius = searchParams.get('radius')

  let searchCoordinates = lat && lng ? {
    lat: parseFloat(lat),
    lng: parseFloat(lng)
  } : null
  const searchRadius = radius ? parseFloat(radius) : 2

  if (!category) {
    return new Response(JSON.stringify({ error: 'Вкажіть категорію' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  if (!city) {
    return new Response(JSON.stringify({ error: 'Вкажіть локацію' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  // Parse districts - default to empty (search by city only)
  let selectedDistricts: string[] = ['']
  if (districtsParam) {
    try {
      selectedDistricts = JSON.parse(districtsParam)
      // Filter out empty strings if there are actual districts
      const nonEmpty = selectedDistricts.filter(d => d.trim() !== '')
      if (nonEmpty.length > 0) {
        selectedDistricts = nonEmpty
      }
    } catch {
      selectedDistricts = districtsParam.split(',').map(d => d.trim()).filter(d => d !== '')
      if (selectedDistricts.length === 0) {
        selectedDistricts = ['']
      }
    }
  }

  // If no map coordinates, get city center for distance calculation
  if (!searchCoordinates && city) {
    const cityCoords = await getCityCoordinates(city)
    if (cityCoords) {
      searchCoordinates = cityCoords
    }
  }

  // Generate session ID
  const sessionId = generateSessionId()

  // Create encoder for SSE
  const encoder = new TextEncoder()

  // Dynamic import of the scraper module
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const scraperModule = await import('../../../../scraper.js') as { GoogleMapsScraper: any }
  const GoogleMapsScraper = scraperModule.GoogleMapsScraper

  // Create a readable stream for SSE
  const stream = new ReadableStream({
    async start(controller) {
      // Helper to send SSE message
      const sendMessage = (data: Record<string, unknown>) => {
        try {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(data)}\n\n`))
        } catch {
          // Stream might be closed
        }
      }

      // Create scraper instance
      const scraper = new GoogleMapsScraper()
      activeSessions.set(sessionId, scraper)

      // Send session ID
      sendMessage({ type: 'session', sessionId })

      // Track leads that pass the radius filter
      let filteredCount = 0

      // Callbacks
      const onResult = (lead: Lead, totalCount: number) => {
        // Extract coordinates from Google Maps URL
        if (lead.mapsUrl) {
          const coords = extractCoordsFromUrl(lead.mapsUrl)
          if (coords) {
            lead.coordinates = coords

            // Calculate distance if we have search coordinates
            if (searchCoordinates) {
              lead.distance = calculateDistance(
                searchCoordinates.lat, searchCoordinates.lng,
                coords.lat, coords.lng
              )

              // Filter by radius if specified
              if (searchRadius > 0 && lead.distance > searchRadius) {
                return // Skip leads outside the radius
              }
            }
          }
        }

        filteredCount++
        sendMessage({ type: 'lead', lead, totalCount: filteredCount })
      }

      const onProgress = (progress: Record<string, unknown>) => {
        sendMessage({ type: 'progress', ...progress })
      }

      const onComplete = (allLeads: Lead[]) => {
        sendMessage({ type: 'complete', totalLeads: allLeads.length })
        activeSessions.delete(sessionId)
        controller.close()
      }

      const onLog = (message: string) => {
        sendMessage({ type: 'log', message })
      }

      // Get category search term based on location (Ukrainian or English)
      const categorySearchTerm = getCategorySearchTerm(category, city)
      const categoryLabel = CATEGORIES[category]?.label || category

      try {
        await scraper.search(
          {
            category,
            categoryName: categorySearchTerm,
            categoryLabel,
            city,
            districts: selectedDistricts,
            coordinates: searchCoordinates,
            radius: searchRadius,
          },
          onResult,
          onProgress,
          onComplete,
          onLog
        )
      } catch (error) {
        sendMessage({ type: 'error', message: (error as Error).message })
        activeSessions.delete(sessionId)
        controller.close()
      }
    },
    cancel() {
      // Handle client disconnect
      const scraper = activeSessions.get(sessionId)
      if (scraper) {
        scraper.stop()
        activeSessions.delete(sessionId)
      }
    },
  })

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no',
    },
  })
}
