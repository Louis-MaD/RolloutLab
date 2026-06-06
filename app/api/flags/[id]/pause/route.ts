import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const flag = await db.featureFlag.findUnique({ where: { id } })

    if (!flag) {
      return NextResponse.json({ error: 'Flag not found' }, { status: 404 })
    }

    const updatedFlag = await db.featureFlag.update({
      where: { id },
      data: { status: 'Paused' },
    })

    await db.auditLog.create({
      data: {
        actor: flag.owner,
        action: 'flag.paused',
        entityType: 'FeatureFlag',
        entityId: id,
        details: `Paused feature flag ${flag.key} at ${flag.rolloutPercentage}% rollout`,
      },
    })

    return NextResponse.json(updatedFlag)
  } catch (error) {
    console.error('Error pausing flag:', error)
    return NextResponse.json({ error: 'Failed to pause flag' }, { status: 500 })
  }
}
