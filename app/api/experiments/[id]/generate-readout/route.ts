import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { generateAIReadout } from '@/lib/mock-ai-readout'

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

    const readout = generateAIReadout({
      name: experiment.name,
      confidenceLevel: experiment.confidenceLevel,
      conversionRateControl: experiment.conversionRateControl,
      conversionRateVariant: experiment.conversionRateVariant,
      lift: experiment.lift,
      sampleSize: experiment.sampleSize,
      primaryMetric: experiment.primaryMetric,
      guardrailMetric: experiment.guardrailMetric,
    })

    const updatedExperiment = await db.experiment.update({
      where: { id },
      data: {
        aiReadout: JSON.stringify(readout),
        recommendation: readout.recommendation,
      },
    })

    await db.auditLog.create({
      data: {
        actor: experiment.owner,
        action: 'experiment.readout_generated',
        entityType: 'Experiment',
        entityId: id,
        details: `Generated AI readout for "${experiment.name}" — recommendation: ${readout.recommendation}`,
      },
    })

    return NextResponse.json({ readout, experiment: updatedExperiment })
  } catch (error) {
    console.error('Error generating readout:', error)
    return NextResponse.json({ error: 'Failed to generate readout' }, { status: 500 })
  }
}
