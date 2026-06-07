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
        status: 'Failed Guardrail',
        recommendation: 'Roll Back',
        endedAt: new Date(),
      },
    })

    await db.auditLog.create({
      data: {
        actor: experiment.owner,
        action: 'experiment.rolled_back',
        entityType: 'Experiment',
        entityId: id,
        details: `Rolled back experiment "${experiment.name}" due to guardrail violation`,
      },
    })

    return NextResponse.json(updatedExperiment)
  } catch (error) {
    console.error('Error rolling back experiment:', error)
    return NextResponse.json({ error: 'Failed to rollback experiment' }, { status: 500 })
  }
}
