import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const flagId = searchParams.get('flagId')
    const experimentId = searchParams.get('experimentId')
    const page = parseInt(searchParams.get('page') ?? '1')
    const limit = parseInt(searchParams.get('limit') ?? '50')
    const skip = (page - 1) * limit

    const events = await db.event.findMany({
      where: {
        ...(flagId ? { featureFlagId: flagId } : {}),
        ...(experimentId ? { experimentId } : {}),
      },
      include: {
        featureFlag: {
          select: { id: true, name: true, key: true },
        },
        experiment: {
          select: { id: true, name: true },
        },
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    })

    const total = await db.event.count({
      where: {
        ...(flagId ? { featureFlagId: flagId } : {}),
        ...(experimentId ? { experimentId } : {}),
      },
    })

    return NextResponse.json({ events, total, page, limit })
  } catch (error) {
    console.error('Error fetching events:', error)
    return NextResponse.json({ error: 'Failed to fetch events' }, { status: 500 })
  }
}
