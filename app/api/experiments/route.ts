import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  try {
    const experiments = await db.experiment.findMany({
      include: {
        featureFlag: {
          select: { id: true, name: true, key: true },
        },
      },
      orderBy: { updatedAt: 'desc' },
    })
    return NextResponse.json(experiments)
  } catch (error) {
    console.error('Error fetching experiments:', error)
    return NextResponse.json({ error: 'Failed to fetch experiments' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    const experiment = await db.experiment.create({
      data: {
        name: body.name,
        featureFlagId: body.featureFlagId ?? null,
        hypothesis: body.hypothesis,
        status: body.status ?? 'Draft',
        primaryMetric: body.primaryMetric,
        guardrailMetric: body.guardrailMetric ?? null,
        variantSplit: body.variantSplit ? JSON.stringify(body.variantSplit) : '{}',
        confidenceLevel: body.confidenceLevel ?? 0,
        sampleSize: body.sampleSize ?? 0,
        conversionRateControl: body.conversionRateControl ?? 0,
        conversionRateVariant: body.conversionRateVariant ?? 0,
        lift: body.lift ?? 0,
        owner: body.owner,
        startedAt: body.startedAt ? new Date(body.startedAt) : null,
      },
    })

    await db.auditLog.create({
      data: {
        actor: body.owner ?? 'Unknown',
        action: 'experiment.created',
        entityType: 'Experiment',
        entityId: experiment.id,
        details: `Created experiment "${experiment.name}"`,
      },
    })

    return NextResponse.json(experiment, { status: 201 })
  } catch (error) {
    console.error('Error creating experiment:', error)
    return NextResponse.json({ error: 'Failed to create experiment' }, { status: 500 })
  }
}
