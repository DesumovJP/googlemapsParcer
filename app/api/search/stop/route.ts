import { NextRequest, NextResponse } from 'next/server'
import { activeSessions } from '@/lib/sessions'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { sessionId } = body

    if (sessionId && activeSessions.has(sessionId)) {
      const scraper = activeSessions.get(sessionId)
      if (scraper) {
        scraper.stop()
        activeSessions.delete(sessionId)
      }
      return NextResponse.json({ success: true, message: 'Пошук зупинено' })
    }

    return NextResponse.json({ success: false, message: 'Сесія не знайдена' })
  } catch {
    return NextResponse.json({ success: false, message: 'Помилка обробки запиту' })
  }
}
