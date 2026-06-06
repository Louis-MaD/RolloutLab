import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const environment = searchParams.get('environment')
    const status = searchParams.get('status')
    const riskLevel = searchParams.get('riskLevel')

    const flags = await db.featureFlag.findMany({
      where: {
        ...(environment ? { environment } : {}),
        ...(status ? { status } : {}),
        ...(riskLevel ? { riskLevel } : {}),
      },
      orderBy: { updatedAt: 'desc' },
    })

    return NextResponse.json(flags)
  } catch (error) {
    console.error('Error fetching flags:', error)
    return NextResponse.json({ error: 'Failed to fetch flags' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    const flag = await db.featureFlag.create({
      data: {
        name: body.name,
        key: body.key,
        description: body.description,
        environment: body.environment ?? 'production',
        status: body.status ?? 'Draft',
        rolloutPercentage: body.rolloutPercentage ?? 0,
        targetAudience: body.targetAudience ?? 'All users',
        owner: body.owner,
        riskLevel: body.riskLevel ?? 'Low',
        successMetric: body.successMetric ?? null,
        guardrailMetric: body.guardrailMetric ?? null,
        variants: body.variants ? JSON.stringify(body.variants) : '[]',
        targetingRules: body.targetingRules ? JSON.stringify(body.targetingRules) : '[]',
      },
    })

    await db.auditLog.create({
      data: {
        actor: body.owner ?? 'Unknown',
        action: 'flag.created',
        entityType: 'FeatureFlag',
        entityId: flag.id,
        details: `Created feature flag ${flag.key}`,
      },
    })

    return NextResponse.json(flag, { status: 201 })
  } catch (error) {
    console.error('Error creating flag:', error)
    return NextResponse.json({ error: 'Failed to create flag' }, { status: 500 })
  }
}
