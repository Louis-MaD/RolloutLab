interface ExperimentData {
  name: string
  confidenceLevel: number
  conversionRateControl: number
  conversionRateVariant: number
  lift: number
  sampleSize: number
  primaryMetric: string
  guardrailMetric?: string | null
  guardrailStatus?: string
}

export function generateAIReadout(data: ExperimentData): {
  summary: string
  winner: string
  confidenceInterpretation: string
  guardrailAnalysis: string
  businessImpact: string
  recommendation: string
  risks: string
  nextSteps: string
} {
  const { confidenceLevel, lift, sampleSize, conversionRateControl, conversionRateVariant, guardrailStatus } = data
  const hasWinner = confidenceLevel >= 90 && lift > 0
  const needsMoreData = sampleSize < 1000
  const guardrailFailed = guardrailStatus === 'Critical' || guardrailStatus === 'Triggered'
  const negativeResult = lift < -2

  let recommendation = 'Continue Test'
  if (guardrailFailed) recommendation = 'Roll Back'
  else if (negativeResult) recommendation = 'Pause Experiment'
  else if (needsMoreData) recommendation = 'Needs More Data'
  else if (hasWinner) recommendation = 'Ship Winner'

  return {
    summary: `The experiment "${data.name}" has run with ${sampleSize.toLocaleString()} participants across control and variant groups. The variant shows a ${lift > 0 ? '+' : ''}${lift.toFixed(1)}% ${lift >= 0 ? 'improvement' : 'decline'} in ${data.primaryMetric} (${conversionRateControl.toFixed(1)}% → ${conversionRateVariant.toFixed(1)}%), with ${confidenceLevel.toFixed(0)}% statistical confidence.`,
    winner: hasWinner ? 'Variant A' : confidenceLevel < 70 ? 'No clear winner yet' : lift > 0 ? 'Variant A (marginal)' : 'Control',
    confidenceInterpretation:
      confidenceLevel >= 95
        ? `At ${confidenceLevel.toFixed(0)}% confidence, this result is statistically significant and unlikely to be due to chance. The experiment has reached the required threshold for a shipping decision.`
        : confidenceLevel >= 80
          ? `At ${confidenceLevel.toFixed(0)}% confidence, results are trending positive but haven't crossed the 95% threshold. Consider extending the experiment duration.`
          : `At ${confidenceLevel.toFixed(0)}% confidence, results are inconclusive. The experiment is underpowered or there is no real effect. Do not make a shipping decision yet.`,
    guardrailAnalysis: guardrailFailed
      ? `CRITICAL: The ${data.guardrailMetric} guardrail has been triggered. Immediate action is required to prevent further degradation. The experiment should be paused or rolled back immediately.`
      : `All guardrail metrics are within acceptable bounds. ${data.guardrailMetric || 'System health metrics'} remain stable throughout the experiment window.`,
    businessImpact: hasWinner
      ? `If shipped to 100% of users, this change is projected to improve ${data.primaryMetric} by approximately ${lift.toFixed(1)}%, translating to meaningful improvements in user outcomes and product KPIs.`
      : `Based on current data, the business impact is uncertain. More data is needed before quantifying projected improvements.`,
    recommendation,
    risks: guardrailFailed
      ? 'High risk: Guardrail metric degradation detected. Do not ship without investigation.'
      : needsMoreData
        ? 'Moderate risk: Sample size may be insufficient to detect true effect size. Extend test duration before deciding.'
        : hasWinner
          ? 'Low risk: Results are statistically significant. Standard rollout precautions recommended.'
          : 'Moderate risk: Results are inconclusive. Shipping could result in no measurable impact or minor regression.',
    nextSteps:
      recommendation === 'Ship Winner'
        ? '1. Begin staged rollout to 25% → 50% → 100%\n2. Monitor guardrail metrics for 48 hours post-ship\n3. Archive experiment and update documentation\n4. Schedule retrospective with product team'
        : recommendation === 'Roll Back'
          ? '1. Immediately halt variant traffic\n2. Investigate guardrail metric degradation\n3. File incident report\n4. Schedule post-mortem with engineering'
          : '1. Continue collecting data for 7-14 more days\n2. Review targeting rules for biases\n3. Ensure instrumentation is correct\n4. Re-evaluate with full dataset',
  }
}
