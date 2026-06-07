import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const experiment = await db.experiment.findUnique({ where: { id } })

    if (!experiment) {
      return NextResponse.json({ error: 'Experiment not found' }, { status: 404 })
    }

    const updatedExperiment = await db.experiment.update({
      where: { id },
      data: {
        status: 'Completed',
        recommendation: 'Ship Winner',
        endedAt: new Date(),
      },
    })

    await db.auditLog.create({
      data: {
        actor: experiment.owner,
        action: 'experiment.shipped',
        entityType: 'Experiment',
        entityId: id,
        details: `Shipped winner for experiment "${experiment.name}" with ${experiment.confidenceLevel.toFixed(1)}% confidence and +${experiment.lift.toFixed(1)}% lift`,
      },
    })

    return NextResponse.json(updatedExperiment)
  } catch (error) {
    console.error('Error shipping winner:', error)
    return NextResponse.json({ error: 'Failed to ship winner' }, { status: 500 })
  }
}
