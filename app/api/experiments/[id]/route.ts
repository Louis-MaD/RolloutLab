import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const [experiment, auditLogs] = await Promise.all([
      db.experiment.findUnique({
        where: { id },
        include: {
          featureFlag: {
            select: { id: true, name: true, key: true },
          },
          events: { orderBy: { createdAt: 'desc' }, take: 30 },
        },
      }),
      db.auditLog.findMany({
        where: { entityId: id },
        orderBy: { createdAt: 'desc' },
        take: 20,
      }),
    ])

    if (!experiment) {
      return NextResponse.json({ error: 'Experiment not found' }, { status: 404 })
    }

    return NextResponse.json({ ...experiment, auditLogs })
  } catch (error) {
    console.error('Error fetching experiment:', error)
    return NextResponse.json({ error: 'Failed to fetch experiment' }, { status: 500 })
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()

    const experiment = await db.experiment.update({
      where: { id },
      data: {
        ...(body.status !== undefined && { status: body.status }),
        ...(body.recommendation !== undefined && { recommendation: body.recommendation }),
        ...(body.confidenceLevel !== undefined && { confidenceLevel: body.confidenceLevel }),
        ...(body.sampleSize !== undefined && { sampleSize: body.sampleSize }),
        ...(body.lift !== undefined && { lift: body.lift }),
        ...(body.aiReadout !== undefined && { aiReadout: body.aiReadout }),
        ...(body.endedAt !== undefined && { endedAt: body.endedAt ? new Date(body.endedAt) : null }),
      },
    })

    return NextResponse.json(experiment)
  } catch (error) {
    console.error('Error updating experiment:', error)
    return NextResponse.json({ error: 'Failed to update experiment' }, { status: 500 })
  }
}
