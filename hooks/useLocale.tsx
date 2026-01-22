'use client'

import { createContext, useContext, useState, useEffect, ReactNode } from 'react'

type Locale = 'uk' | 'en'

const translations = {
  uk: {
    // Header
    appName: 'LeadHunter',
    tagline: 'Знаходь клієнтів швидше',
    export: 'Експорт',

    // Search panel
    search: 'Пошук',
    searchSettings: 'Налаштування пошуку',
    configureSearch: 'Налаштуйте параметри пошуку',
    searching: 'Пошук виконується...',
    stop: 'Зупинити',
    startSearch: 'Почати пошук',

    // Search form
    businessCategory: 'Категорія бізнесу',
    selectCategory: 'Виберіть',
    location: 'Локація',
    locationHint: '(місто, країна)',
    searchPoint: 'Точка пошуку',
    optional: '(опціонально)',
    distanceFromPoint: 'Відстань рахується від обраної точки',
    clickMapHint: 'Клікніть на карту для точного вибору, або буде використано центр міста',

    // Log
    log: 'Лог',
    parserLog: 'Лог парсера',
    clear: 'Очистити',
    logsWillAppear: 'Логи з\'являться тут...',

    // Filters
    new: 'Нові',
    done: 'Готові',
    reviewsAll: 'Відгуки: всі',
    reviews5: '5+ відгуків',
    reviews10: '10+ відгуків',
    reviews25: '25+ відгуків',
    reviews50: '50+ відгуків',
    reviews100: '100+ відгуків',
    ratingAll: 'Рейтинг: всі',
    phone: 'Телефон',
    noWebsite: 'Без сайту',

    // Table
    name: 'Назва',
    rating: 'Рейтинг',
    reviews: 'Відгуки',
    distance: 'Відстань',
    website: 'Сайт',
    actions: 'Дії',
    sorting: 'Сортування:',
    processed: 'Оброблено',
    process: 'Обробити',
    returnToActive: 'Повернути в активні?',

    // Empty states
    noProcessed: 'Немає оброблених',
    markAsProcessed: 'Позначайте бізнеси як оброблені у вкладці "Нові"',
    emptyYet: 'Поки що пусто',
    clickSearchToFind: 'Натисніть "Пошук" щоб знайти потенційних клієнтів',

    // Other
    noPhone: 'Немає телефону',
    noWebsiteShort: 'Немає сайту',
    clearAll: 'Очистити всі результати?',
    m: 'м',
    km: 'км',
    enterLocation: 'Введіть локацію',
    markAsProcessedTitle: 'Позначити як оброблено',
    clickToReturn: 'Натисніть щоб повернути в активні',
    rev: 'відг.',
    noData: 'немає',

    // Categories
    categories: {
      restaurant: 'ресторани',
      cafe: 'кафе',
      bar: 'бари',
      pizza: 'піцерії',
      sushi: 'суші',
      fastfood: 'фастфуд',
      bakery: 'пекарні',
      beauty_salon: 'салони краси',
      hair_salon: 'перукарні',
      barbershop: 'барбершопи',
      spa: 'СПА',
      nail_salon: 'манікюр',
      gym: 'спортзали',
      fitness: 'фітнес',
      yoga: 'йога студії',
      dentist: 'стоматології',
      veterinary: 'ветклініки',
      pharmacy: 'аптеки',
      car_repair: 'автосервіси',
      car_wash: 'автомийки',
      lawyer: 'юристи',
      accountant: 'бухгалтери',
      real_estate: 'нерухомість',
      insurance: 'страхування',
      hotel: 'готелі',
    }
  },
  en: {
    // Header
    appName: 'LeadHunter',
    tagline: 'Find clients faster',
    export: 'Export',

    // Search panel
    search: 'Search',
    searchSettings: 'Search Settings',
    configureSearch: 'Configure search parameters',
    searching: 'Searching...',
    stop: 'Stop',
    startSearch: 'Start Search',

    // Search form
    businessCategory: 'Business Category',
    selectCategory: 'Select',
    location: 'Location',
    locationHint: '(city, country)',
    searchPoint: 'Search Point',
    optional: '(optional)',
    distanceFromPoint: 'Distance calculated from selected point',
    clickMapHint: 'Click on map for precise location, or city center will be used',

    // Log
    log: 'Log',
    parserLog: 'Parser Log',
    clear: 'Clear',
    logsWillAppear: 'Logs will appear here...',

    // Filters
    new: 'New',
    done: 'Done',
    reviewsAll: 'Reviews: all',
    reviews5: '5+ reviews',
    reviews10: '10+ reviews',
    reviews25: '25+ reviews',
    reviews50: '50+ reviews',
    reviews100: '100+ reviews',
    ratingAll: 'Rating: all',
    phone: 'Phone',
    noWebsite: 'No website',

    // Table
    name: 'Name',
    rating: 'Rating',
    reviews: 'Reviews',
    distance: 'Distance',
    website: 'Website',
    actions: 'Actions',
    sorting: 'Sort:',
    processed: 'Processed',
    process: 'Process',
    returnToActive: 'Return to active?',

    // Empty states
    noProcessed: 'No processed items',
    markAsProcessed: 'Mark businesses as processed in the "New" tab',
    emptyYet: 'Nothing yet',
    clickSearchToFind: 'Click "Search" to find potential clients',

    // Other
    noPhone: 'No phone',
    noWebsiteShort: 'No website',
    clearAll: 'Clear all results?',
    m: 'm',
    km: 'km',
    enterLocation: 'Enter location',
    markAsProcessedTitle: 'Mark as processed',
    clickToReturn: 'Click to return to active',
    rev: 'rev.',
    noData: 'none',

    // Categories
    categories: {
      restaurant: 'restaurants',
      cafe: 'cafes',
      bar: 'bars',
      pizza: 'pizzerias',
      sushi: 'sushi',
      fastfood: 'fast food',
      bakery: 'bakeries',
      beauty_salon: 'beauty salons',
      hair_salon: 'hair salons',
      barbershop: 'barbershops',
      spa: 'SPA',
      nail_salon: 'nail salons',
      gym: 'gyms',
      fitness: 'fitness',
      yoga: 'yoga studios',
      dentist: 'dentists',
      veterinary: 'vet clinics',
      pharmacy: 'pharmacies',
      car_repair: 'car repair',
      car_wash: 'car wash',
      lawyer: 'lawyers',
      accountant: 'accountants',
      real_estate: 'real estate',
      insurance: 'insurance',
      hotel: 'hotels',
    }
  }
}

type Translations = typeof translations.uk

interface LocaleContextType {
  locale: Locale
  setLocale: (locale: Locale) => void
  t: Translations
}

const LocaleContext = createContext<LocaleContextType | null>(null)

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>('uk')

  useEffect(() => {
    const saved = localStorage.getItem('locale') as Locale
    if (saved && (saved === 'uk' || saved === 'en')) {
      setLocaleState(saved)
    }
  }, [])

  const setLocale = (newLocale: Locale) => {
    setLocaleState(newLocale)
    localStorage.setItem('locale', newLocale)
  }

  const t = translations[locale]

  return (
    <LocaleContext.Provider value={{ locale, setLocale, t }}>
      {children}
    </LocaleContext.Provider>
  )
}

export function useLocale() {
  const context = useContext(LocaleContext)
  if (!context) {
    throw new Error('useLocale must be used within LocaleProvider')
  }
  return context
}
