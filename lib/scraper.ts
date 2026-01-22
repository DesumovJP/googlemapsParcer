// Kyiv districts
export const KYIV_DISTRICTS = [
  'Оболонь',
  'Подол',
  'Позняки',
  'Троєщина',
  'Дарниця',
  'Лівобережна',
  'Осокорки',
  'Теремки',
  'Голосіїв',
  'Виноградар',
  'Святошин',
  'Нивки',
  'Шулявка',
  "Лук'янівка",
  'Печерськ',
  'Центр',
  'Борщагівка',
  'Академмістечко',
  'Харківський'
]

// Categories with Ukrainian labels and English search terms for international use
export const CATEGORIES: Record<string, { label: string; searchTerm: string }> = {
  'restaurant': { label: 'ресторани', searchTerm: 'restaurants' },
  'cafe': { label: 'кафе', searchTerm: 'cafe' },
  'bar': { label: 'бари', searchTerm: 'bars' },
  'beauty_salon': { label: 'салони краси', searchTerm: 'beauty salon' },
  'hair_salon': { label: 'перукарні', searchTerm: 'hair salon' },
  'barbershop': { label: 'барбершопи', searchTerm: 'barbershop' },
  'spa': { label: 'спа салони', searchTerm: 'spa' },
  'gym': { label: 'спортзали', searchTerm: 'gym' },
  'fitness': { label: 'фітнес клуби', searchTerm: 'fitness club' },
  'dentist': { label: 'стоматології', searchTerm: 'dentist' },
  'veterinary': { label: 'ветеринарні клініки', searchTerm: 'veterinary clinic' },
  'car_repair': { label: 'автосервіси', searchTerm: 'car repair' },
  'car_wash': { label: 'автомийки', searchTerm: 'car wash' },
  'pharmacy': { label: 'аптеки', searchTerm: 'pharmacy' },
  'flower_shop': { label: 'квіткові магазини', searchTerm: 'flower shop' },
  'pet_shop': { label: 'зоомагазини', searchTerm: 'pet shop' },
  'clothing': { label: 'магазини одягу', searchTerm: 'clothing store' },
  'lawyer': { label: 'юристи', searchTerm: 'lawyer' },
  'accounting': { label: 'бухгалтерські послуги', searchTerm: 'accounting services' },
  'cleaning': { label: 'клінінгові послуги', searchTerm: 'cleaning services' },
  'repair': { label: 'ремонт техніки', searchTerm: 'electronics repair' },
  'pizza': { label: 'піцерії', searchTerm: 'pizza' },
  'sushi': { label: 'суші бари', searchTerm: 'sushi' },
  'bakery': { label: 'пекарні', searchTerm: 'bakery' },
  'coffee': { label: "кав'ярні", searchTerm: 'coffee shop' }
}

// Helper to check if location is Ukrainian
export function isUkrainianLocation(location: string): boolean {
  const ukrainianKeywords = ['україна', 'ukraine', 'київ', 'kyiv', 'львів', 'lviv', 'одеса', 'odesa', 'харків', 'kharkiv', 'дніпро', 'dnipro']
  const lowerLocation = location.toLowerCase()
  return ukrainianKeywords.some(kw => lowerLocation.includes(kw))
}

// Get search term based on location
export function getCategorySearchTerm(categoryKey: string, location: string): string {
  const category = CATEGORIES[categoryKey]
  if (!category) return categoryKey

  // Use Ukrainian for Ukrainian locations, English for international
  return isUkrainianLocation(location) ? category.label : category.searchTerm
}

export interface Lead {
  name: string
  rating: number
  reviews: number
  category: string
  address: string
  phone: string
  website: string
  websites?: string[] // All found links (website, instagram, facebook, etc.)
  mapsUrl: string
  district?: string
  coordinates?: { lat: number; lng: number }
  distance?: number // in km
}

// Haversine formula to calculate distance between two points
export function calculateDistance(
  lat1: number, lng1: number,
  lat2: number, lng2: number
): number {
  const R = 6371 // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180
  const dLng = (lng2 - lng1) * Math.PI / 180
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

// Extract coordinates from Google Maps URL
export function extractCoordsFromUrl(url: string): { lat: number; lng: number } | null {
  try {
    // Pattern 1: @lat,lng,zoom (most common in place URLs)
    const atMatch = url.match(/@(-?\d+\.?\d*),(-?\d+\.?\d*)/)
    if (atMatch) {
      return { lat: parseFloat(atMatch[1]), lng: parseFloat(atMatch[2]) }
    }

    // Pattern 2: !3dlat!4dlng (in data parameters)
    const dMatch = url.match(/!3d(-?\d+\.?\d*)!4d(-?\d+\.?\d*)/)
    if (dMatch) {
      return { lat: parseFloat(dMatch[1]), lng: parseFloat(dMatch[2]) }
    }

    // Pattern 3: ll=lat,lng (query parameter)
    const llMatch = url.match(/[?&]ll=(-?\d+\.?\d*),(-?\d+\.?\d*)/)
    if (llMatch) {
      return { lat: parseFloat(llMatch[1]), lng: parseFloat(llMatch[2]) }
    }

    // Pattern 4: center=lat,lng (query parameter)
    const centerMatch = url.match(/[?&]center=(-?\d+\.?\d*),(-?\d+\.?\d*)/)
    if (centerMatch) {
      return { lat: parseFloat(centerMatch[1]), lng: parseFloat(centerMatch[2]) }
    }

    return null
  } catch {
    return null
  }
}

export interface SearchProgress {
  type: 'start' | 'district' | 'complete' | 'stopped' | 'error'
  message: string
  districtIndex?: number
  totalDistricts?: number
  district?: string
}

export interface SSEMessage {
  type: 'session' | 'log' | 'lead' | 'progress' | 'complete' | 'error'
  sessionId?: string
  message?: string
  lead?: Lead
  totalCount?: number
  totalLeads?: number
  districtIndex?: number
  totalDistricts?: number
  district?: string
}
