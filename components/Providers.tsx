'use client'

import { LocaleProvider } from '@/hooks/useLocale'

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <LocaleProvider>
      {children}
    </LocaleProvider>
  )
}
