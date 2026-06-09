import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  try {
    const [
      activeFlags,
      runningExperiments,
      atRiskGuardrails,
      experiments,
      totalFlags,
      recentAuditLogs,
    ] = await Promise.all([
      db.featureFlag.count({ where: { status: 'Active' } }),
      db.experiment.count({ where: { status: 'Running' } }),
      db.guardrail.count({ where: { status: { in: ['Critical', 'Watch', 'At Risk'] } } }),
      db.experiment.findMany({
        where: { status: { in: ['Running', 'Completed'] } },
        select: { confidenceLevel: true },
      }),
      db.featureFlag.count(),
      db.auditLog.findMany({
        orderBy: { createdAt: 'desc' },
        take: 10,
      }),
    ])

    const avgConfidence =
      experiments.length > 0
        ? experiments.reduce((sum, e) => sum + e.confidenceLevel, 0) / experiments.length
        : 0

    return NextResponse.json({
      activeFlags,
      runningExperiments,
      atRisk: atRiskGuardrails,
      avgConfidence: Math.round(avgConfidence * 10) / 10,
      totalFlags,
      recentActivity: recentAuditLogs,
    })
  } catch (error) {
    console.error('Error fetching analytics:', error)
    return NextResponse.json({ error: 'Failed to fetch analytics' }, { status: 500 })
  }
}
