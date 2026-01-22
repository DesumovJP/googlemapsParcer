import { NextResponse } from 'next/server'
import { KYIV_DISTRICTS } from '@/lib/scraper'

export const dynamic = 'force-dynamic'

export async function GET() {
  return NextResponse.json(KYIV_DISTRICTS)
}
