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
      data: {
        status: 'Rolled Back',
        rolloutPercentage: 0,
      },
    })

    await db.auditLog.create({
      data: {
        actor: flag.owner,
        action: 'flag.rolled_back',
        entityType: 'FeatureFlag',
        entityId: id,
        details: `Rolled back feature flag ${flag.key} from ${flag.rolloutPercentage}% to 0%`,
      },
    })

    return NextResponse.json(updatedFlag)
  } catch (error) {
    console.error('Error rolling back flag:', error)
    return NextResponse.json({ error: 'Failed to rollback flag' }, { status: 500 })
  }
}
