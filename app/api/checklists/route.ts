import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  try {
    const checklists = await db.releaseChecklist.findMany({
      include: {
        featureFlag: {
          select: { id: true, name: true, key: true, environment: true, status: true },
        },
      },
      orderBy: { updatedAt: 'desc' },
    })

    return NextResponse.json(checklists)
  } catch (error) {
    console.error('Error fetching checklists:', error)
    return NextResponse.json({ error: 'Failed to fetch checklists' }, { status: 500 })
  }
}
