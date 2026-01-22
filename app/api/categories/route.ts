import { NextResponse } from 'next/server'
import { CATEGORIES } from '@/lib/scraper'

export const dynamic = 'force-dynamic'

export async function GET() {
  // Return only labels for UI display (key: label)
  const labels: Record<string, string> = {}
  for (const [key, value] of Object.entries(CATEGORIES)) {
    labels[key] = value.label
  }
  return NextResponse.json(labels)
}
