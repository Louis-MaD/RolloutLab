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

    const previousPercentage = flag.rolloutPercentage
    const newPercentage = Math.min(100, previousPercentage + 10)

    const updatedFlag = await db.featureFlag.update({
      where: { id },
      data: {
        rolloutPercentage: newPercentage,
        status: newPercentage > 0 ? 'Active' : flag.status,
      },
    })

    await db.auditLog.create({
      data: {
        actor: flag.owner,
        action: 'flag.rollout_increased',
        entityType: 'FeatureFlag',
        entityId: id,
        details: `Increased rollout percentage from ${previousPercentage}% to ${newPercentage}%`,
      },
    })

    return NextResponse.json(updatedFlag)
  } catch (error) {
    console.error('Error increasing rollout:', error)
    return NextResponse.json({ error: 'Failed to increase rollout' }, { status: 500 })
  }
}
