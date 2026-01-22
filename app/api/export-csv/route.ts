import { NextRequest, NextResponse } from 'next/server'
import { type Lead } from '@/lib/scraper'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const leads: Lead[] = body.leads

    if (!leads || !leads.length) {
      return NextResponse.json(
        { error: 'Немає даних для експорту' },
        { status: 400 }
      )
    }

    // BOM for correct Cyrillic display in Excel
    const BOM = '\uFEFF'
    const header = 'Назва,Адреса,Телефон,Відгуків,Рейтинг,Категорія,Район,Сайт,Google Maps\n'
    const rows = leads
      .map(
        (lead) =>
          `"${(lead.name || '').replace(/"/g, '""')}","${(lead.address || '').replace(/"/g, '""')}","${lead.phone || ''}",${lead.reviews || 0},${lead.rating || 0},"${(lead.category || '').replace(/"/g, '""')}","${lead.district || ''}","${lead.website || ''}","${lead.mapsUrl || ''}"`
      )
      .join('\n')

    const csv = BOM + header + rows

    return new NextResponse(csv, {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': 'attachment; filename="leads.csv"',
      },
    })
  } catch {
    return NextResponse.json(
      { error: 'Помилка генерації CSV' },
      { status: 500 }
    )
  }
}
