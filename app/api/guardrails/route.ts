import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  try {
    const guardrails = await db.guardrail.findMany({
      include: {
        links: {
          include: {
            featureFlag: {
              select: { id: true, name: true, key: true },
            },
          },
        },
      },
      orderBy: [
        { status: 'asc' },
        { name: 'asc' },
      ],
    })

    return NextResponse.json(guardrails)
  } catch (error) {
    console.error('Error fetching guardrails:', error)
    return NextResponse.json({ error: 'Failed to fetch guardrails' }, { status: 500 })
  }
}
