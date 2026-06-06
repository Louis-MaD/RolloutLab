import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding database...')

  // Team Members
  const teamMembers = await Promise.all([
    prisma.teamMember.upsert({
      where: { email: 'sarah.chen@company.com' },
      update: {},
      create: { name: 'Sarah Chen', email: 'sarah.chen@company.com', role: 'Staff Engineer', team: 'Platform' },
    }),
    prisma.teamMember.upsert({
      where: { email: 'marcus.liu@company.com' },
      update: {},
      create: { name: 'Marcus Liu', email: 'marcus.liu@company.com', role: 'Senior Product Manager', team: 'Growth' },
    }),
    prisma.teamMember.upsert({
      where: { email: 'priya.patel@company.com' },
      update: {},
      create: { name: 'Priya Patel', email: 'priya.patel@company.com', role: 'Engineering Manager', team: 'Infrastructure' },
    }),
    prisma.teamMember.upsert({
      where: { email: 'jake.torres@company.com' },
      update: {},
      create: { name: 'Jake Torres', email: 'jake.torres@company.com', role: 'Frontend Engineer', team: 'Design Systems' },
    }),
    prisma.teamMember.upsert({
      where: { email: 'alex.rivera@company.com' },
      update: {},
      create: { name: 'Alex Rivera', email: 'alex.rivera@company.com', role: 'Data Scientist', team: 'Analytics' },
    }),
    prisma.teamMember.upsert({
      where: { email: 'jordan.kim@company.com' },
      update: {},
      create: { name: 'Jordan Kim', email: 'jordan.kim@company.com', role: 'Backend Engineer', team: 'Payments' },
    }),
    prisma.teamMember.upsert({
      where: { email: 'taylor.wong@company.com' },
      update: {},
      create: { name: 'Taylor Wong', email: 'taylor.wong@company.com', role: 'QA Engineer', team: 'Release' },
    }),
    prisma.teamMember.upsert({
      where: { email: 'morgan.davis@company.com' },
      update: {},
      create: { name: 'Morgan Davis', email: 'morgan.davis@company.com', role: 'VP Engineering', team: 'Leadership' },
    }),
  ])

  console.log(`Created ${teamMembers.length} team members`)

  // Feature Flags
  const flags = await Promise.all([
    prisma.featureFlag.upsert({
      where: { key: 'new_checkout_flow' },
      update: {},
      create: {
        name: 'New Checkout Flow',
        key: 'new_checkout_flow',
        description: 'Redesigned checkout experience with streamlined 3-step flow and improved address validation',
        environment: 'production',
        status: 'Active',
        rolloutPercentage: 75,
        targetAudience: 'All users',
        owner: 'Sarah Chen',
        riskLevel: 'High',
        successMetric: 'checkout_conversion_rate',
        guardrailMetric: 'checkout_error_rate',
        variants: JSON.stringify([
          { key: 'control', name: 'Original Flow', weight: 25 },
          { key: 'variant_a', name: 'Simplified Flow', weight: 75 },
        ]),
        targetingRules: JSON.stringify([
          { attribute: 'plan', operator: 'not_in', values: ['enterprise'] },
        ]),
      },
    }),
    prisma.featureFlag.upsert({
      where: { key: 'smart_pricing_banner' },
      update: {},
      create: {
        name: 'Smart Pricing Banner',
        key: 'smart_pricing_banner',
        description: 'Dynamic pricing banner that shows personalized upgrade offers based on usage patterns',
        environment: 'production',
        status: 'Active',
        rolloutPercentage: 45,
        targetAudience: 'Free tier users',
        owner: 'Marcus Liu',
        riskLevel: 'Medium',
        successMetric: 'upgrade_click_rate',
        guardrailMetric: 'banner_dismissal_rate',
        variants: JSON.stringify([
          { key: 'control', name: 'No Banner', weight: 55 },
          { key: 'variant_a', name: 'Smart Banner', weight: 45 },
        ]),
        targetingRules: JSON.stringify([
          { attribute: 'plan', operator: 'equals', values: ['free'] },
          { attribute: 'days_active', operator: 'greater_than', values: ['7'] },
        ]),
      },
    }),
    prisma.featureFlag.upsert({
      where: { key: 'enterprise_sso_v2' },
      update: {},
      create: {
        name: 'Enterprise SSO v2',
        key: 'enterprise_sso_v2',
        description: 'Next-generation SSO implementation with SAML 2.0 and OIDC support for enterprise customers',
        environment: 'staging',
        status: 'Active',
        rolloutPercentage: 100,
        targetAudience: 'Enterprise accounts',
        owner: 'Priya Patel',
        riskLevel: 'High',
        successMetric: 'sso_login_success_rate',
        guardrailMetric: 'auth_failure_rate',
        variants: JSON.stringify([
          { key: 'control', name: 'Legacy SSO', weight: 0 },
          { key: 'variant_a', name: 'SSO v2', weight: 100 },
        ]),
        targetingRules: JSON.stringify([
          { attribute: 'plan', operator: 'equals', values: ['enterprise'] },
        ]),
      },
    }),
    prisma.featureFlag.upsert({
      where: { key: 'onboarding_progress_tracker' },
      update: {},
      create: {
        name: 'Onboarding Progress Tracker',
        key: 'onboarding_progress_tracker',
        description: 'Visual progress tracker showing new users their onboarding completion status with milestone celebrations',
        environment: 'production',
        status: 'Active',
        rolloutPercentage: 60,
        targetAudience: 'New users (< 30 days)',
        owner: 'Jake Torres',
        riskLevel: 'Low',
        successMetric: 'onboarding_completion_rate',
        guardrailMetric: 'time_to_first_action',
        variants: JSON.stringify([
          { key: 'control', name: 'No Tracker', weight: 40 },
          { key: 'variant_a', name: 'Progress Bar', weight: 60 },
        ]),
        targetingRules: JSON.stringify([
          { attribute: 'account_age_days', operator: 'less_than', values: ['30'] },
        ]),
      },
    }),
    prisma.featureFlag.upsert({
      where: { key: 'usage_based_billing' },
      update: {},
      create: {
        name: 'Usage-Based Billing',
        key: 'usage_based_billing',
        description: 'New billing model that charges based on API calls and data processed rather than flat subscription tiers',
        environment: 'staging',
        status: 'Draft',
        rolloutPercentage: 0,
        targetAudience: 'New enterprise accounts',
        owner: 'Sarah Chen',
        riskLevel: 'High',
        successMetric: 'revenue_per_user',
        guardrailMetric: 'churn_rate',
        variants: JSON.stringify([
          { key: 'control', name: 'Flat Billing', weight: 100 },
          { key: 'variant_a', name: 'Usage-Based', weight: 0 },
        ]),
        targetingRules: JSON.stringify([]),
      },
    }),
    prisma.featureFlag.upsert({
      where: { key: 'ai_support_summaries' },
      update: {},
      create: {
        name: 'AI Support Summaries',
        key: 'ai_support_summaries',
        description: 'AI-generated conversation summaries for support tickets, helping agents resolve issues faster',
        environment: 'production',
        status: 'Active',
        rolloutPercentage: 30,
        targetAudience: 'Support team + Pro users',
        owner: 'Alex Rivera',
        riskLevel: 'Medium',
        successMetric: 'ticket_resolution_time',
        guardrailMetric: 'summary_accuracy_score',
        variants: JSON.stringify([
          { key: 'control', name: 'Manual Summary', weight: 70 },
          { key: 'variant_a', name: 'AI Summary', weight: 30 },
        ]),
        targetingRules: JSON.stringify([
          { attribute: 'plan', operator: 'in', values: ['pro', 'enterprise'] },
        ]),
      },
    }),
    prisma.featureFlag.upsert({
      where: { key: 'mobile_search_redesign' },
      update: {},
      create: {
        name: 'Mobile Search Redesign',
        key: 'mobile_search_redesign',
        description: 'Complete overhaul of mobile search UX with predictive suggestions and voice input support',
        environment: 'production',
        status: 'Paused',
        rolloutPercentage: 25,
        targetAudience: 'Mobile app users',
        owner: 'Marcus Liu',
        riskLevel: 'Medium',
        successMetric: 'search_success_rate',
        guardrailMetric: 'search_abandonment_rate',
        variants: JSON.stringify([
          { key: 'control', name: 'Current Search', weight: 75 },
          { key: 'variant_a', name: 'Redesigned Search', weight: 25 },
        ]),
        targetingRules: JSON.stringify([
          { attribute: 'platform', operator: 'equals', values: ['mobile'] },
        ]),
      },
    }),
    prisma.featureFlag.upsert({
      where: { key: 'realtime_collaboration' },
      update: {},
      create: {
        name: 'Real-time Collaboration',
        key: 'realtime_collaboration',
        description: 'Live collaborative editing with presence indicators, cursor tracking, and conflict resolution',
        environment: 'development',
        status: 'Draft',
        rolloutPercentage: 0,
        targetAudience: 'Team plan users',
        owner: 'Priya Patel',
        riskLevel: 'High',
        successMetric: 'collaboration_session_length',
        guardrailMetric: 'ws_connection_error_rate',
        variants: JSON.stringify([
          { key: 'control', name: 'No Collab', weight: 100 },
          { key: 'variant_a', name: 'Real-time', weight: 0 },
        ]),
        targetingRules: JSON.stringify([]),
      },
    }),
    prisma.featureFlag.upsert({
      where: { key: 'dark_mode_refresh' },
      update: {},
      create: {
        name: 'Dark Mode Refresh',
        key: 'dark_mode_refresh',
        description: 'Updated dark mode palette with improved contrast ratios and refined component styling',
        environment: 'production',
        status: 'Active',
        rolloutPercentage: 90,
        targetAudience: 'All users',
        owner: 'Jake Torres',
        riskLevel: 'Low',
        successMetric: 'dark_mode_adoption_rate',
        guardrailMetric: null,
        variants: JSON.stringify([
          { key: 'control', name: 'Original Dark Mode', weight: 10 },
          { key: 'variant_a', name: 'Refreshed Dark Mode', weight: 90 },
        ]),
        targetingRules: JSON.stringify([]),
      },
    }),
    prisma.featureFlag.upsert({
      where: { key: 'payment_retry_engine' },
      update: {},
      create: {
        name: 'Payment Retry Engine',
        key: 'payment_retry_engine',
        description: 'Intelligent payment retry system with exponential backoff and smart card updater integration',
        environment: 'production',
        status: 'Active',
        rolloutPercentage: 50,
        targetAudience: 'All paying users',
        owner: 'Sarah Chen',
        riskLevel: 'High',
        successMetric: 'payment_recovery_rate',
        guardrailMetric: 'payment_failure_rate',
        variants: JSON.stringify([
          { key: 'control', name: 'Standard Retry', weight: 50 },
          { key: 'variant_a', name: 'Smart Retry', weight: 50 },
        ]),
        targetingRules: JSON.stringify([
          { attribute: 'has_payment_method', operator: 'equals', values: ['true'] },
        ]),
      },
    }),
    prisma.featureFlag.upsert({
      where: { key: 'bulk_export_csv' },
      update: {},
      create: {
        name: 'Bulk Export CSV',
        key: 'bulk_export_csv',
        description: 'Allow users to export up to 1M rows as CSV with background job processing and email delivery',
        environment: 'production',
        status: 'Active',
        rolloutPercentage: 100,
        targetAudience: 'All users',
        owner: 'Alex Rivera',
        riskLevel: 'Low',
        successMetric: 'export_usage_rate',
        guardrailMetric: 'export_queue_depth',
        variants: JSON.stringify([
          { key: 'control', name: 'Disabled', weight: 0 },
          { key: 'variant_a', name: 'Enabled', weight: 100 },
        ]),
        targetingRules: JSON.stringify([]),
      },
    }),
    prisma.featureFlag.upsert({
      where: { key: 'notification_digest' },
      update: {},
      create: {
        name: 'Notification Digest',
        key: 'notification_digest',
        description: 'Daily and weekly digest emails replacing individual notifications to reduce email fatigue',
        environment: 'production',
        status: 'Active',
        rolloutPercentage: 40,
        targetAudience: 'Users with >10 notifications/week',
        owner: 'Marcus Liu',
        riskLevel: 'Low',
        successMetric: 'email_open_rate',
        guardrailMetric: 'unsubscribe_rate',
        variants: JSON.stringify([
          { key: 'control', name: 'Instant Notifications', weight: 60 },
          { key: 'variant_a', name: 'Digest Mode', weight: 40 },
        ]),
        targetingRules: JSON.stringify([
          { attribute: 'notification_count_weekly', operator: 'greater_than', values: ['10'] },
        ]),
      },
    }),
    prisma.featureFlag.upsert({
      where: { key: 'advanced_analytics_v2' },
      update: {},
      create: {
        name: 'Advanced Analytics v2',
        key: 'advanced_analytics_v2',
        description: 'Rebuilt analytics dashboard with funnel analysis, cohort retention, and custom event builder',
        environment: 'staging',
        status: 'Paused',
        rolloutPercentage: 15,
        targetAudience: 'Analytics beta participants',
        owner: 'Priya Patel',
        riskLevel: 'Medium',
        successMetric: 'analytics_feature_usage',
        guardrailMetric: 'page_load_time_p95',
        variants: JSON.stringify([
          { key: 'control', name: 'Analytics v1', weight: 85 },
          { key: 'variant_a', name: 'Analytics v2', weight: 15 },
        ]),
        targetingRules: JSON.stringify([
          { attribute: 'beta_participant', operator: 'equals', values: ['true'] },
        ]),
      },
    }),
    prisma.featureFlag.upsert({
      where: { key: 'api_rate_limiting_v3' },
      update: {},
      create: {
        name: 'API Rate Limiting v3',
        key: 'api_rate_limiting_v3',
        description: 'Token bucket rate limiting with per-endpoint quotas, burst allowances, and customer-tier overrides',
        environment: 'production',
        status: 'Active',
        rolloutPercentage: 85,
        targetAudience: 'All API users',
        owner: 'Jake Torres',
        riskLevel: 'High',
        successMetric: 'api_abuse_reduction_rate',
        guardrailMetric: 'legitimate_request_rejection_rate',
        variants: JSON.stringify([
          { key: 'control', name: 'Legacy Rate Limiting', weight: 15 },
          { key: 'variant_a', name: 'Token Bucket v3', weight: 85 },
        ]),
        targetingRules: JSON.stringify([
          { attribute: 'api_enabled', operator: 'equals', values: ['true'] },
        ]),
      },
    }),
    prisma.featureFlag.upsert({
      where: { key: 'beta_dashboard_v2' },
      update: {},
      create: {
        name: 'Beta Dashboard v2',
        key: 'beta_dashboard_v2',
        description: 'Completely redesigned main dashboard with widget customization, drag-and-drop layout, and saved views',
        environment: 'development',
        status: 'Draft',
        rolloutPercentage: 0,
        targetAudience: 'Internal team only',
        owner: 'Sarah Chen',
        riskLevel: 'Medium',
        successMetric: 'dashboard_engagement_score',
        guardrailMetric: null,
        variants: JSON.stringify([
          { key: 'control', name: 'Dashboard v1', weight: 100 },
          { key: 'variant_a', name: 'Dashboard v2', weight: 0 },
        ]),
        targetingRules: JSON.stringify([
          { attribute: 'internal_user', operator: 'equals', values: ['true'] },
        ]),
      },
    }),
    prisma.featureFlag.upsert({
      where: { key: 'quick_actions_bar' },
      update: {},
      create: {
        name: 'Quick Actions Bar',
        key: 'quick_actions_bar',
        description: 'Floating action bar with keyboard shortcuts for common operations — rolled back due to UX conflicts',
        environment: 'production',
        status: 'Rolled Back',
        rolloutPercentage: 0,
        targetAudience: 'Power users',
        owner: 'Alex Rivera',
        riskLevel: 'Medium',
        successMetric: 'action_completion_time',
        guardrailMetric: 'ui_error_rate',
        variants: JSON.stringify([
          { key: 'control', name: 'No Quick Bar', weight: 100 },
          { key: 'variant_a', name: 'Quick Bar', weight: 0 },
        ]),
        targetingRules: JSON.stringify([]),
      },
    }),
  ])

  console.log(`Created ${flags.length} feature flags`)

  // Guardrails
  const guardrails = await Promise.all([
    prisma.guardrail.create({
      data: {
        name: 'Error Rate Threshold',
        metric: 'error_rate',
        threshold: 2.0,
        currentValue: 0.8,
        status: 'Healthy',
        owner: 'Priya Patel',
      },
    }),
    prisma.guardrail.create({
      data: {
        name: 'Checkout Latency',
        metric: 'p95_latency_ms',
        threshold: 300,
        currentValue: 187,
        status: 'Healthy',
        owner: 'Sarah Chen',
      },
    }),
    prisma.guardrail.create({
      data: {
        name: 'Conversion Drop Alert',
        metric: 'checkout_conversion',
        threshold: -5.0,
        currentValue: -1.2,
        status: 'Healthy',
        owner: 'Marcus Liu',
      },
    }),
    prisma.guardrail.create({
      data: {
        name: 'Support Ticket Volume',
        metric: 'support_tickets_per_day',
        threshold: 150,
        currentValue: 89,
        status: 'Healthy',
        owner: 'Taylor Wong',
      },
    }),
    prisma.guardrail.create({
      data: {
        name: 'Payment Failure Rate',
        metric: 'payment_failure_rate',
        threshold: 1.0,
        currentValue: 0.4,
        status: 'Healthy',
        owner: 'Jordan Kim',
      },
    }),
    prisma.guardrail.create({
      data: {
        name: 'API Error Rate',
        metric: 'api_error_rate',
        threshold: 1.5,
        currentValue: 1.8,
        status: 'Critical',
        owner: 'Jake Torres',
      },
    }),
    prisma.guardrail.create({
      data: {
        name: 'Mobile Crash Rate',
        metric: 'mobile_crash_rate',
        threshold: 0.5,
        currentValue: 0.3,
        status: 'Healthy',
        owner: 'Marcus Liu',
      },
    }),
    prisma.guardrail.create({
      data: {
        name: 'Revenue Per User Impact',
        metric: 'arpu_change',
        threshold: -3.0,
        currentValue: 1.4,
        status: 'Healthy',
        owner: 'Morgan Davis',
      },
    }),
  ])

  console.log(`Created ${guardrails.length} guardrails`)

  // Experiments
  const experiments = await Promise.all([
    prisma.experiment.create({
      data: {
        name: 'Checkout Flow Simplification Test',
        featureFlagId: flags[0].id,
        hypothesis: 'Reducing checkout from 5 steps to 3 steps will increase conversion rate by at least 8% without increasing support contact rate',
        status: 'Running',
        primaryMetric: 'checkout_conversion_rate',
        guardrailMetric: 'support_contact_rate',
        variantSplit: JSON.stringify({ control: 25, variant_a: 75 }),
        confidenceLevel: 94.2,
        sampleSize: 18420,
        conversionRateControl: 3.1,
        conversionRateVariant: 3.48,
        lift: 12.3,
        owner: 'Sarah Chen',
        startedAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
        recommendation: 'Ship Winner',
      },
    }),
    prisma.experiment.create({
      data: {
        name: 'Pricing Page CTA Experiment',
        featureFlagId: flags[1].id,
        hypothesis: 'Changing CTA copy from "Upgrade Now" to "Start Free Trial" will improve click-through rate on the pricing page',
        status: 'Running',
        primaryMetric: 'cta_click_rate',
        guardrailMetric: 'bounce_rate',
        variantSplit: JSON.stringify({ control: 50, variant_a: 50 }),
        confidenceLevel: 67.4,
        sampleSize: 5210,
        conversionRateControl: 2.8,
        conversionRateVariant: 2.92,
        lift: 4.1,
        owner: 'Marcus Liu',
        startedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        recommendation: 'Needs More Data',
      },
    }),
    prisma.experiment.create({
      data: {
        name: 'Onboarding Progress Bar Test',
        featureFlagId: flags[3].id,
        hypothesis: 'Showing new users a visual progress tracker will increase 7-day onboarding completion rate by 15%',
        status: 'Completed',
        primaryMetric: 'onboarding_completion_rate',
        guardrailMetric: 'day7_retention_rate',
        variantSplit: JSON.stringify({ control: 50, variant_a: 50 }),
        confidenceLevel: 97.1,
        sampleSize: 24800,
        conversionRateControl: 38.2,
        conversionRateVariant: 45.4,
        lift: 18.7,
        owner: 'Jake Torres',
        startedAt: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000),
        endedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
        recommendation: 'Ship Winner',
        aiReadout: JSON.stringify({
          summary: 'The Onboarding Progress Bar experiment ran for 35 days with 24,800 participants. The variant shows an exceptional +18.7% improvement in onboarding completion (38.2% → 45.4%), with 97.1% statistical confidence.',
          winner: 'Variant A',
          confidenceInterpretation: 'At 97.1% confidence, this result is statistically significant and highly unlikely to be due to chance. The experiment has exceeded the required 95% threshold with comfortable margin.',
          guardrailAnalysis: 'All guardrail metrics remain within acceptable bounds. Day-7 retention rate shows a corresponding +4.2% improvement, suggesting positive downstream effects.',
          businessImpact: 'If shipped to 100% of users, this change is projected to improve onboarding completion by 18.7%, directly impacting 30-day retention and revenue expansion.',
          recommendation: 'Ship Winner',
          risks: 'Low risk: Results are statistically significant with positive guardrail signals. Standard rollout precautions recommended.',
          nextSteps: '1. Begin staged rollout to 25% → 50% → 100%\n2. Monitor guardrail metrics for 48 hours post-ship\n3. Archive experiment and update documentation\n4. Schedule retrospective with product team',
        }),
      },
    }),
    prisma.experiment.create({
      data: {
        name: 'AI Summary Placement Test',
        featureFlagId: flags[5].id,
        hypothesis: 'Placing the AI summary at the top of the support ticket view (vs. inline) will reduce average handle time by 20%',
        status: 'Running',
        primaryMetric: 'average_handle_time_seconds',
        guardrailMetric: 'customer_satisfaction_score',
        variantSplit: JSON.stringify({ control: 50, variant_a: 50 }),
        confidenceLevel: 82.3,
        sampleSize: 3840,
        conversionRateControl: 284,
        conversionRateVariant: 264,
        lift: 6.9,
        owner: 'Alex Rivera',
        startedAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000),
        recommendation: 'Needs More Data',
      },
    }),
    prisma.experiment.create({
      data: {
        name: 'Enterprise SSO Rollout',
        featureFlagId: flags[2].id,
        hypothesis: 'Migrating enterprise customers to SSO v2 will reduce login-related support tickets and improve enterprise NPS',
        status: 'Completed',
        primaryMetric: 'sso_support_tickets',
        guardrailMetric: 'auth_success_rate',
        variantSplit: JSON.stringify({ control: 0, variant_a: 100 }),
        confidenceLevel: 99.2,
        sampleSize: 1240,
        conversionRateControl: 12.4,
        conversionRateVariant: 2.1,
        lift: 0,
        owner: 'Priya Patel',
        startedAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000),
        endedAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000),
        recommendation: 'Ship Winner',
        aiReadout: JSON.stringify({
          summary: 'The Enterprise SSO Rollout achieved complete migration of enterprise accounts with 99.2% confidence in support ticket reduction. SSO-related tickets dropped from 12.4/day to 2.1/day.',
          winner: 'Variant A',
          confidenceInterpretation: 'At 99.2% confidence, this qualitative improvement is statistically unambiguous. The migration was a clear success.',
          guardrailAnalysis: 'Auth success rate improved from 97.8% to 99.6% under SSO v2, exceeding expectations.',
          businessImpact: 'Reduction in support volume saves approximately 8 hours/week of engineering time. Enterprise NPS improved by +12 points.',
          recommendation: 'Ship Winner',
          risks: 'Low risk: Full migration complete. Monitor auth success rates.',
          nextSteps: '1. Complete documentation\n2. Deprecate SSO v1 endpoints\n3. Communicate to enterprise customers\n4. Update onboarding flow',
        }),
      },
    }),
    prisma.experiment.create({
      data: {
        name: 'Search Ranking Variant Test',
        featureFlagId: flags[6].id,
        hypothesis: 'Reranking search results using ML-based relevance scoring will improve search success rate by 10%',
        status: 'Paused',
        primaryMetric: 'search_success_rate',
        guardrailMetric: 'search_latency_p95',
        variantSplit: JSON.stringify({ control: 75, variant_a: 25 }),
        confidenceLevel: 45.2,
        sampleSize: 2180,
        conversionRateControl: 61.3,
        conversionRateVariant: 60.0,
        lift: -2.1,
        owner: 'Marcus Liu',
        startedAt: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000),
        recommendation: 'Pause Experiment',
      },
    }),
    prisma.experiment.create({
      data: {
        name: 'Payment Retry Flow Test',
        featureFlagId: flags[9].id,
        hypothesis: 'Smart retry logic with intelligent timing and card updater will recover 30% more failed payments than the current naive retry',
        status: 'Running',
        primaryMetric: 'payment_recovery_rate',
        guardrailMetric: 'payment_failure_rate',
        variantSplit: JSON.stringify({ control: 50, variant_a: 50 }),
        confidenceLevel: 89.4,
        sampleSize: 7820,
        conversionRateControl: 23.4,
        conversionRateVariant: 25.6,
        lift: 9.4,
        owner: 'Jordan Kim',
        startedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
        recommendation: 'Needs More Data',
      },
    }),
    prisma.experiment.create({
      data: {
        name: 'Notification Digest Experiment',
        featureFlagId: flags[11].id,
        hypothesis: 'Consolidating notifications into daily digests will reduce unsubscribe rate while maintaining engagement',
        status: 'Failed Guardrail',
        primaryMetric: 'email_open_rate',
        guardrailMetric: 'api_error_rate',
        variantSplit: JSON.stringify({ control: 60, variant_a: 40 }),
        confidenceLevel: 71.8,
        sampleSize: 9340,
        conversionRateControl: 24.1,
        conversionRateVariant: 21.3,
        lift: -11.6,
        owner: 'Marcus Liu',
        startedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        recommendation: 'Roll Back',
        aiReadout: JSON.stringify({
          summary: 'The Notification Digest Experiment was halted after the API Error Rate guardrail was triggered. The digest system caused unexpected load on notification infrastructure, pushing error rates above threshold.',
          winner: 'Control',
          confidenceInterpretation: 'At 71.8% confidence with negative lift, the digest variant is performing worse than control on the primary metric.',
          guardrailAnalysis: 'CRITICAL: The api_error_rate guardrail was triggered. Current API error rate (1.8%) exceeds threshold (1.5%). Immediate action required.',
          businessImpact: 'Negative impact on email engagement. The digest format appears to reduce open rates by 11.6%, contrary to hypothesis.',
          recommendation: 'Roll Back',
          risks: 'High risk: Guardrail metric degradation detected. Infrastructure impact requires investigation before any re-run.',
          nextSteps: '1. Immediately halt variant traffic\n2. Investigate notification service error spike\n3. File incident report\n4. Schedule post-mortem with engineering',
        }),
      },
    }),
  ])

  console.log(`Created ${experiments.length} experiments`)

  // Events
  const userIds = ['usr_01', 'usr_02', 'usr_03', 'usr_04', 'usr_05', 'usr_06', 'usr_07', 'usr_08', 'usr_09', 'usr_10']
  const eventNames = ['flag_evaluated', 'experiment_exposed', 'conversion', 'click', 'page_view', 'form_submit', 'checkout_started', 'checkout_completed', 'payment_initiated', 'payment_succeeded']
  const variants = ['control', 'variant_a']

  const eventsData = []
  for (let i = 0; i < 80; i++) {
    const flagIndex = Math.floor(Math.random() * flags.length)
    const expIndex = Math.floor(Math.random() * experiments.length)
    const useFlag = Math.random() > 0.3
    eventsData.push({
      eventName: eventNames[Math.floor(Math.random() * eventNames.length)],
      userId: userIds[Math.floor(Math.random() * userIds.length)],
      featureFlagId: useFlag ? flags[flagIndex].id : null,
      experimentId: !useFlag ? experiments[expIndex].id : null,
      variant: variants[Math.floor(Math.random() * variants.length)],
      environment: Math.random() > 0.2 ? 'production' : 'staging',
      metadata: JSON.stringify({ source: 'web', sessionId: `sess_${Math.random().toString(36).substr(2, 9)}` }),
      createdAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000),
    })
  }

  for (const event of eventsData) {
    await prisma.event.create({ data: event })
  }

  console.log(`Created ${eventsData.length} events`)

  // Release Checklists
  const checklistItems = [
    [
      { label: 'PR merged and approved', checked: true },
      { label: 'Unit tests passing (>90% coverage)', checked: true },
      { label: 'Integration tests passing', checked: true },
      { label: 'Performance benchmark run', checked: true },
      { label: 'Security review completed', checked: true },
      { label: 'Product sign-off received', checked: true },
      { label: 'Rollback plan documented', checked: true },
      { label: 'Feature flag configured in production', checked: false },
      { label: 'Monitoring alerts configured', checked: false },
      { label: 'Documentation updated', checked: false },
    ],
    [
      { label: 'Feature spec reviewed', checked: true },
      { label: 'Design review completed', checked: true },
      { label: 'Frontend tests passing', checked: true },
      { label: 'Cross-browser testing done', checked: false },
      { label: 'Accessibility audit passed', checked: false },
      { label: 'Product team demo completed', checked: false },
    ],
    [
      { label: 'Architecture review', checked: true },
      { label: 'Load testing completed', checked: true },
      { label: 'Staging deployment verified', checked: true },
      { label: 'Customer migrations planned', checked: true },
      { label: 'Legal review completed', checked: true },
      { label: 'Pricing pages updated', checked: false },
      { label: 'Sales team briefed', checked: false },
      { label: 'Customer communications sent', checked: false },
    ],
  ]

  const checklists = [
    { flagIndex: 0, owner: 'Sarah Chen', status: 'In Progress', items: checklistItems[0], completion: 70 },
    { flagIndex: 3, owner: 'Jake Torres', status: 'Completed', items: checklistItems[0].map(i => ({ ...i, checked: true })), completion: 100 },
    { flagIndex: 4, owner: 'Sarah Chen', status: 'In Progress', items: checklistItems[2], completion: 63 },
    { flagIndex: 1, owner: 'Marcus Liu', status: 'In Progress', items: checklistItems[1], completion: 50 },
    { flagIndex: 2, owner: 'Priya Patel', status: 'Completed', items: checklistItems[0].map(i => ({ ...i, checked: true })), completion: 100 },
    { flagIndex: 5, owner: 'Alex Rivera', status: 'In Progress', items: checklistItems[1], completion: 33 },
    { flagIndex: 9, owner: 'Jordan Kim', status: 'In Progress', items: checklistItems[0], completion: 70 },
    { flagIndex: 13, owner: 'Jake Torres', status: 'In Progress', items: checklistItems[0], completion: 80 },
    { flagIndex: 14, owner: 'Sarah Chen', status: 'Not Started', items: checklistItems[1].map(i => ({ ...i, checked: false })), completion: 0 },
    { flagIndex: 7, owner: 'Priya Patel', status: 'Not Started', items: checklistItems[2].map(i => ({ ...i, checked: false })), completion: 0 },
    { flagIndex: 11, owner: 'Marcus Liu', status: 'In Progress', items: checklistItems[1], completion: 33 },
    { flagIndex: 12, owner: 'Priya Patel', status: 'In Progress', items: checklistItems[0].slice(0, 5), completion: 40 },
  ]

  for (const c of checklists) {
    await prisma.releaseChecklist.create({
      data: {
        featureFlagId: flags[c.flagIndex].id,
        owner: c.owner,
        status: c.status,
        items: JSON.stringify(c.items),
        completionPercentage: c.completion,
      },
    })
  }

  console.log(`Created ${checklists.length} release checklists`)

  // Audit Logs
  const auditEntries = [
    { actor: 'Sarah Chen', action: 'flag.created', entityType: 'FeatureFlag', entityId: flags[0].id, details: 'Created feature flag new_checkout_flow with initial rollout 0%' },
    { actor: 'Sarah Chen', action: 'flag.rollout_increased', entityType: 'FeatureFlag', entityId: flags[0].id, details: 'Increased rollout percentage from 0% to 10%' },
    { actor: 'Sarah Chen', action: 'flag.rollout_increased', entityType: 'FeatureFlag', entityId: flags[0].id, details: 'Increased rollout percentage from 10% to 25%' },
    { actor: 'Morgan Davis', action: 'flag.approved', entityType: 'FeatureFlag', entityId: flags[0].id, details: 'Approved flag for production rollout after security review' },
    { actor: 'Sarah Chen', action: 'flag.rollout_increased', entityType: 'FeatureFlag', entityId: flags[0].id, details: 'Increased rollout percentage from 25% to 50%' },
    { actor: 'Sarah Chen', action: 'flag.rollout_increased', entityType: 'FeatureFlag', entityId: flags[0].id, details: 'Increased rollout percentage from 50% to 75%' },
    { actor: 'Marcus Liu', action: 'flag.created', entityType: 'FeatureFlag', entityId: flags[1].id, details: 'Created feature flag smart_pricing_banner' },
    { actor: 'Priya Patel', action: 'flag.created', entityType: 'FeatureFlag', entityId: flags[2].id, details: 'Created feature flag enterprise_sso_v2 for staging environment' },
    { actor: 'Priya Patel', action: 'flag.rollout_increased', entityType: 'FeatureFlag', entityId: flags[2].id, details: 'Increased rollout percentage from 0% to 100% for enterprise accounts' },
    { actor: 'Alex Rivera', action: 'flag.rolled_back', entityType: 'FeatureFlag', entityId: flags[15].id, details: 'Rolled back quick_actions_bar due to UX conflicts with keyboard shortcuts — triggered by user reports' },
    { actor: 'Marcus Liu', action: 'flag.paused', entityType: 'FeatureFlag', entityId: flags[6].id, details: 'Paused mobile_search_redesign pending search ranking investigation' },
    { actor: 'Sarah Chen', action: 'experiment.created', entityType: 'Experiment', entityId: experiments[0].id, details: 'Created Checkout Flow Simplification Test experiment' },
    { actor: 'Sarah Chen', action: 'experiment.started', entityType: 'Experiment', entityId: experiments[0].id, details: 'Started experiment with 25/75 traffic split' },
    { actor: 'Alex Rivera', action: 'experiment.readout_generated', entityType: 'Experiment', entityId: experiments[2].id, details: 'Generated AI readout for Onboarding Progress Bar Test — result: Ship Winner' },
    { actor: 'Jake Torres', action: 'experiment.shipped', entityType: 'Experiment', entityId: experiments[2].id, details: 'Shipped winner variant for Onboarding Progress Bar Test' },
    { actor: 'Priya Patel', action: 'experiment.readout_generated', entityType: 'Experiment', entityId: experiments[4].id, details: 'Generated AI readout for Enterprise SSO Rollout — result: Ship Winner' },
    { actor: 'Marcus Liu', action: 'experiment.failed_guardrail', entityType: 'Experiment', entityId: experiments[7].id, details: 'Notification Digest Experiment triggered api_error_rate guardrail at 1.8% (threshold: 1.5%)' },
    { actor: 'Taylor Wong', action: 'checklist.completed', entityType: 'ReleaseChecklist', entityId: null, details: 'Completed release checklist for onboarding_progress_tracker — all 10 items passed' },
    { actor: 'Jordan Kim', action: 'flag.created', entityType: 'FeatureFlag', entityId: flags[9].id, details: 'Created payment_retry_engine feature flag' },
    { actor: 'Jake Torres', action: 'flag.created', entityType: 'FeatureFlag', entityId: flags[13].id, details: 'Created api_rate_limiting_v3 feature flag' },
    { actor: 'Jake Torres', action: 'flag.rollout_increased', entityType: 'FeatureFlag', entityId: flags[13].id, details: 'Increased rollout from 50% to 75%' },
    { actor: 'Jake Torres', action: 'flag.rollout_increased', entityType: 'FeatureFlag', entityId: flags[13].id, details: 'Increased rollout from 75% to 85%' },
    { actor: 'Morgan Davis', action: 'guardrail.triggered', entityType: 'Guardrail', entityId: guardrails[5].id, details: 'API Error Rate guardrail triggered: current 1.8% exceeds threshold 1.5%' },
    { actor: 'Priya Patel', action: 'guardrail.acknowledged', entityType: 'Guardrail', entityId: guardrails[5].id, details: 'Acknowledged API error rate spike — investigation in progress' },
    { actor: 'Alex Rivera', action: 'flag.created', entityType: 'FeatureFlag', entityId: flags[10].id, details: 'Created bulk_export_csv feature flag' },
    { actor: 'Alex Rivera', action: 'flag.rollout_increased', entityType: 'FeatureFlag', entityId: flags[10].id, details: 'Increased rollout to 100% — feature fully enabled' },
    { actor: 'Jake Torres', action: 'flag.created', entityType: 'FeatureFlag', entityId: flags[8].id, details: 'Created dark_mode_refresh feature flag' },
    { actor: 'Jake Torres', action: 'flag.rollout_increased', entityType: 'FeatureFlag', entityId: flags[8].id, details: 'Increased rollout from 50% to 90% after positive user feedback' },
    { actor: 'Marcus Liu', action: 'experiment.created', entityType: 'Experiment', entityId: experiments[7].id, details: 'Created Notification Digest Experiment' },
    { actor: 'Marcus Liu', action: 'experiment.started', entityType: 'Experiment', entityId: experiments[7].id, details: 'Started experiment with 60/40 traffic split' },
    { actor: 'Sarah Chen', action: 'flag.created', entityType: 'FeatureFlag', entityId: flags[4].id, details: 'Created usage_based_billing feature flag in staging' },
    { actor: 'Priya Patel', action: 'flag.created', entityType: 'FeatureFlag', entityId: flags[7].id, details: 'Created realtime_collaboration feature flag in development' },
    { actor: 'Jordan Kim', action: 'experiment.created', entityType: 'Experiment', entityId: experiments[6].id, details: 'Created Payment Retry Flow Test experiment' },
    { actor: 'Jordan Kim', action: 'experiment.started', entityType: 'Experiment', entityId: experiments[6].id, details: 'Started Payment Retry experiment — monitoring payment_failure_rate guardrail' },
    { actor: 'Marcus Liu', action: 'experiment.paused', entityType: 'Experiment', entityId: experiments[5].id, details: 'Paused Search Ranking Variant Test — results inconclusive at 45% confidence, negative lift detected' },
    { actor: 'Priya Patel', action: 'flag.created', entityType: 'FeatureFlag', entityId: flags[12].id, details: 'Created advanced_analytics_v2 in staging for beta participants' },
    { actor: 'Priya Patel', action: 'flag.paused', entityType: 'FeatureFlag', entityId: flags[12].id, details: 'Paused advanced_analytics_v2 — performance regression found in query engine' },
    { actor: 'Marcus Liu', action: 'flag.created', entityType: 'FeatureFlag', entityId: flags[11].id, details: 'Created notification_digest feature flag' },
    { actor: 'Alex Rivera', action: 'experiment.created', entityType: 'Experiment', entityId: experiments[3].id, details: 'Created AI Summary Placement Test experiment' },
    { actor: 'Alex Rivera', action: 'experiment.started', entityType: 'Experiment', entityId: experiments[3].id, details: 'Started experiment — primary metric: average_handle_time_seconds' },
    { actor: 'Marcus Liu', action: 'experiment.created', entityType: 'Experiment', entityId: experiments[1].id, details: 'Created Pricing Page CTA Experiment' },
    { actor: 'Marcus Liu', action: 'experiment.started', entityType: 'Experiment', entityId: experiments[1].id, details: 'Started experiment with 50/50 split' },
    { actor: 'Taylor Wong', action: 'checklist.item_completed', entityType: 'ReleaseChecklist', entityId: null, details: 'Completed security review item for new_checkout_flow checklist' },
    { actor: 'Morgan Davis', action: 'settings.threshold_updated', entityType: 'Settings', entityId: null, details: 'Updated experiment confidence threshold from 90% to 95% for production experiments' },
    { actor: 'Priya Patel', action: 'guardrail.created', entityType: 'Guardrail', entityId: guardrails[0].id, details: 'Created Error Rate Threshold guardrail at 2.0% threshold' },
    { actor: 'Sarah Chen', action: 'guardrail.created', entityType: 'Guardrail', entityId: guardrails[1].id, details: 'Created Checkout Latency guardrail at 300ms p95 threshold' },
    { actor: 'Jordan Kim', action: 'guardrail.created', entityType: 'Guardrail', entityId: guardrails[4].id, details: 'Created Payment Failure Rate guardrail at 1.0% threshold' },
    { actor: 'Sarah Chen', action: 'flag.targeting_updated', entityType: 'FeatureFlag', entityId: flags[0].id, details: 'Updated targeting rules to exclude enterprise plan from new_checkout_flow' },
    { actor: 'Alex Rivera', action: 'flag.rollout_increased', entityType: 'FeatureFlag', entityId: flags[5].id, details: 'Increased ai_support_summaries rollout from 10% to 30%' },
    { actor: 'Jake Torres', action: 'flag.created', entityType: 'FeatureFlag', entityId: flags[14].id, details: 'Created beta_dashboard_v2 for internal team development' },
  ]

  for (let i = 0; i < auditEntries.length; i++) {
    await prisma.auditLog.create({
      data: {
        ...auditEntries[i],
        createdAt: new Date(Date.now() - (auditEntries.length - i) * 3.5 * 60 * 60 * 1000),
      },
    })
  }

  console.log(`Created ${auditEntries.length} audit logs`)

  console.log('Seeding complete!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
