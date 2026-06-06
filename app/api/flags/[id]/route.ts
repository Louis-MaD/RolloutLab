import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const [flag, auditLogs] = await Promise.all([
      db.featureFlag.findUnique({
        where: { id },
        include: {
          experiments: true,
          checklists: true,
          events: { orderBy: { createdAt: 'desc' }, take: 20 },
        },
      }),
      db.auditLog.findMany({
        where: { entityId: id },
        orderBy: { createdAt: 'desc' },
        take: 20,
      }),
    ])

    if (!flag) {
      return NextResponse.json({ error: 'Flag not found' }, { status: 404 })
    }

    return NextResponse.json({ ...flag, auditLogs })
  } catch (error) {
    console.error('Error fetching flag:', error)
    return NextResponse.json({ error: 'Failed to fetch flag' }, { status: 500 })
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()

    const flag = await db.featureFlag.update({
      where: { id },
      data: {
        ...(body.name !== undefined && { name: body.name }),
        ...(body.description !== undefined && { description: body.description }),
        ...(body.environment !== undefined && { environment: body.environment }),
        ...(body.status !== undefined && { status: body.status }),
        ...(body.rolloutPercentage !== undefined && { rolloutPercentage: body.rolloutPercentage }),
        ...(body.targetAudience !== undefined && { targetAudience: body.targetAudience }),
        ...(body.owner !== undefined && { owner: body.owner }),
        ...(body.riskLevel !== undefined && { riskLevel: body.riskLevel }),
        ...(body.successMetric !== undefined && { successMetric: body.successMetric }),
        ...(body.guardrailMetric !== undefined && { guardrailMetric: body.guardrailMetric }),
        ...(body.variants !== undefined && { variants: JSON.stringify(body.variants) }),
        ...(body.targetingRules !== undefined && { targetingRules: JSON.stringify(body.targetingRules) }),
      },
    })

    return NextResponse.json(flag)
  } catch (error) {
    console.error('Error updating flag:', error)
    return NextResponse.json({ error: 'Failed to update flag' }, { status: 500 })
  }
}
