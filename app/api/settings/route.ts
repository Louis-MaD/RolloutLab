import { NextResponse } from 'next/server'

export async function GET() {
  return NextResponse.json({
    environments: ['development', 'staging', 'production'],
    confidenceThreshold: 95,
    sdkKeys: {
      production: 'rl_prod_sk_7f4a2b9c1e3d8f6a0b5c9e2d4f7a1b3c',
      staging: 'rl_stg_sk_3c8f1a4b7d2e9c6f0a5b8e1d4c7f2a9b',
      development: 'rl_dev_sk_1a9b3c5d7e2f4a6b8c0d1e3f5a7b9c2d',
    },
    guardrailPolicy: {
      autoRollbackOnCritical: true,
      notifySlackOnWatch: true,
      requireApprovalAbove: 50,
    },
    integrations: {
      slack: {
        enabled: true,
        channel: '#platform-releases',
        webhook: process.env.SLACK_WEBHOOK_URL ?? '',
      },
      github: {
        enabled: true,
        org: 'acme-corp',
        repo: 'monorepo',
      },
      datadog: {
        enabled: false,
      },
      pagerduty: {
        enabled: true,
        serviceKey: 'pd_svc_xxxxxxxxxx',
      },
    },
    notifications: {
      emailOnCritical: true,
      slackOnRollback: true,
      weeklyDigest: true,
    },
  })
}
