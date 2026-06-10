# RolloutLab — Feature Experimentation Console

> A production-style internal developer platform for feature flags, A/B experiments, staged rollouts, metric guardrails, and AI-generated release readouts.

![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)
![Prisma](https://img.shields.io/badge/Prisma-5-2D3748?logo=prisma)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-38bdf8?logo=tailwindcss)

---

## Overview

RolloutLab is a feature experimentation platform inspired by **LaunchDarkly**, **Statsig**, **PostHog**, and internal platform engineering consoles. It gives engineering and product teams a central place to manage feature flags, run controlled experiments, monitor rollout health, enforce guardrail metrics, and automate release readiness workflows.

Built as a full-stack portfolio project to demonstrate production-grade patterns: server-side data fetching, relational database modeling, REST API design, charting, audit logging, and polished SaaS UI.

---

## Problem Statement

Modern product teams ship dozens of features per week. Without a structured rollout system, teams face:

- **No rollback plan** when a feature causes regressions
- **Guesswork on experiment results** without statistical confidence tracking
- **Silent metric degradation** because no one set guardrails
- **Coordination failures** when product, engineering, and QA move asynchronously
- **No audit trail** of who changed what and when

RolloutLab addresses all of these with a unified console that ties flags, experiments, metrics, and workflows together.

---

## Features

- **Feature Flag Management** — Create, target, and gradually roll out flags with environment, audience, and variant configuration
- **A/B Experiment Engine** — Define hypotheses, track conversion rates, measure statistical lift, and get AI-generated readouts
- **Staged Rollout Monitor** — Real-time health dashboard with error rate, latency, and conversion impact cards
- **Metric Guardrails** — Define threshold-based safety rules that auto-trigger alerts and block bad rollouts
- **Mock AI Readouts** — Deterministic AI summaries that analyze experiment results and recommend ship/pause/rollback
- **Rollback Workflows** — One-click rollback that zeroes rollout, sets status, and creates an audit entry
- **Event Stream** — SDK-style event tracking for feature evaluations, conversions, and experiment exposures
- **Release Checklists** — Structured pre-ship gates covering engineering, product, QA, and ops approvals
- **Audit Log** — Complete timeline of every system action with actor, entity, and detail
- **Settings Console** — Environment management, SDK key generation, and integration toggles

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript 5 |
| Styling | Tailwind CSS 4 |
| UI Components | shadcn/ui + Radix UI |
| ORM | Prisma 5 |
| Database | SQLite (local), PostgreSQL (production-ready) |
| Charts | Recharts |
| Icons | Lucide React |
| Notifications | Sonner |
| Runtime | Node.js 20+ |

---

## Architecture

```
app/
├── page.tsx                      # Dashboard — KPIs, charts, activity feed
├── flags/                        # Feature flag list, detail, new form
├── experiments/                  # Experiment list, detail, new form
├── rollout-monitor/              # Active rollout health monitor
├── guardrails/                   # Metric guardrail management
├── events/                       # SDK event stream table
├── checklists/                   # Release checklists
├── audit-logs/                   # Audit timeline
├── settings/                     # Platform settings
└── api/
    ├── flags/[id]/...             # CRUD + rollout/pause/rollback actions
    ├── experiments/[id]/...       # CRUD + readout/ship-winner/rollback
    ├── guardrails/                # Read guardrails with status
    ├── events/                    # Read events with filtering
    ├── checklists/                # Read release checklists
    ├── audit-logs/                # Read audit timeline
    ├── analytics/                 # Aggregated KPI stats
    └── settings/                  # Platform configuration

components/
├── layout/sidebar.tsx            # Navigation sidebar
├── layout/header.tsx             # Top header with search + user menu
└── ui/
    ├── status-badge.tsx          # Color-coded status badges
    ├── risk-badge.tsx            # Flag risk level badges
    ├── code-block.tsx            # SDK snippet with copy button
    └── rollback-modal.tsx        # Confirmation dialog

lib/
├── db.ts                         # Prisma singleton
├── mock-ai-readout.ts            # Deterministic AI readout generator
└── rolloutlab-sdk.ts             # Mock SDK helper
```

---

## Database Schema

```
FeatureFlag      — Core flag entity with variants, targeting rules, metrics
Experiment       — A/B tests linked to flags with statistical metrics
Guardrail        — Threshold-based metric safety rules
GuardrailLink    — Many-to-many: guardrails ↔ flags
Event            — SDK event log (evaluations, conversions, exposures)
ReleaseChecklist — Per-flag pre-ship checklists with item tracking
AuditLog         — Immutable action timeline with actor, entity, details
TeamMember       — Platform users
```

---

## Feature Flag Workflow

```
1. Engineer creates flag (status: Draft)
         ↓
2. Targeting rules defined (audience, plan, region, etc.)
         ↓
3. Flag enabled in Staging — rollout starts at 0%
         ↓
4. Metrics attached (success metric + guardrail metric)
         ↓
5. Staged rollout increments (10% → 25% → 50% → 75%)
         ↓
6. Guardrail monitor watches for metric regressions
         ↓
7A. Healthy → Ship to 100% and archive
7B. Degraded → Pause for investigation
7C. Critical → One-click Rollback (status + rollout zeroed)
         ↓
8. Every action logged in audit trail
```

---

## Experimentation Workflow

```
1. Hypothesis defined
         ↓
2. Experiment linked to a feature flag with traffic split
         ↓
3. Experiment starts — control vs. variant traffic allocated
         ↓
4. Events stream in: conversions, clicks, engagements
         ↓
5. Statistical confidence builds over time
         ↓
6. AI Readout generated (mock engine in lib/mock-ai-readout.ts)
         ↓
7. Recommendation returned: Ship | Continue | Rollback | More Data
         ↓
8. Team acts — winner shipped or experiment rolled back
```

---

## Mock AI Readout Logic

The `lib/mock-ai-readout.ts` module simulates an AI analysis engine using rule-based logic on real experiment metrics:

| Condition | Recommendation |
|---|---|
| Confidence ≥ 90% and lift > 0 | **Ship Winner** |
| Confidence < 70% or sample < 1000 | **Needs More Data** |
| Lift < -2% | **Pause Experiment** |
| Guardrail triggered | **Roll Back** |

Output includes: executive summary, winner declaration, confidence interpretation, guardrail analysis, business impact, risk assessment, and step-by-step next steps.

---

## Guardrail Monitoring

Guardrails are metric thresholds that automatically trigger alerts when a rollout causes degradation:

| Guardrail | Metric | Threshold |
|---|---|---|
| Error Rate | error_rate | < 2.0% |
| Checkout Latency | p95_latency_ms | < 300ms |
| Conversion Drop | checkout_conversion | > -5% |
| Payment Failures | payment_failure_rate | < 1.0% |
| Support Volume | support_tickets_per_day | < 150/day |
| API Error Rate | api_error_rate | < 1.5% (**Currently Critical**) |

Status progression: **Healthy** → **Watch** → **At Risk** → **Critical**

---

## SDK Integration Example

```typescript
import { rolloutlab } from '@rolloutlab/sdk'

const client = rolloutlab.init({
  apiKey: process.env.ROLLOUTLAB_API_KEY,
  environment: process.env.NODE_ENV,
})

// Check if feature is enabled for a user
const isEnabled = await client.isEnabled('new_checkout_flow', {
  userId: user.id,
  plan: user.plan,
  region: user.region,
})

if (isEnabled) {
  return <NewCheckoutFlow />
} else {
  return <OriginalCheckoutFlow />
}

// Track a conversion event
client.track('checkout_completed', {
  userId: user.id,
  variant: isEnabled ? 'variant_a' : 'control',
  value: order.total,
})
```

---

## API Reference

### Feature Flags
```
GET    /api/flags                          List all flags
POST   /api/flags                          Create a flag
GET    /api/flags/:id                      Get flag + experiments + events + audit
PATCH  /api/flags/:id                      Update flag fields
POST   /api/flags/:id/increase-rollout     +10% rollout (max 100%)
POST   /api/flags/:id/pause                Status → Paused
POST   /api/flags/:id/rollback             Status → Rolled Back, rollout → 0%
```

### Experiments
```
GET    /api/experiments                         List all experiments
POST   /api/experiments                         Create experiment
GET    /api/experiments/:id                     Get experiment + events + audit
PATCH  /api/experiments/:id                    Update experiment fields
POST   /api/experiments/:id/generate-readout   Generate AI readout + save
POST   /api/experiments/:id/ship-winner        Mark Completed, recommendation → Ship
POST   /api/experiments/:id/rollback           Status → Failed Guardrail
```

### Other Endpoints
```
GET    /api/guardrails                     Guardrails with threshold vs current
GET    /api/events?flagId=X                Events (filterable by flag or experiment)
GET    /api/checklists                     Release checklists with flag details
GET    /api/audit-logs                     Audit log, most recent first
GET    /api/analytics                      Dashboard KPIs (activeFlags, avgConfidence, etc.)
GET    /api/settings                       Platform settings object
```

---

## Setup Instructions

### Prerequisites
- Node.js 20+
- npm 10+

### 1. Clone and install

```bash
git clone https://github.com/your-username/rolloutlab
cd rolloutlab
npm install
```

### 2. Run migrations (creates SQLite database)

```bash
npx prisma migrate dev --name init
```

### 3. Seed with demo data

```bash
npx prisma db seed
```

Seeded data includes:
- 16 feature flags (Active, Draft, Paused, Rolled Back across 3 environments)
- 8 A/B experiments (Running, Completed, Paused, Failed Guardrail)
- 8 guardrails (1 Critical, 7 Healthy)
- 80 events
- 12 release checklists
- 50 audit log entries
- 8 team members

### 4. Start development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Environment Variables

| Variable | Default | Description |
|---|---|---|
| `DATABASE_URL` | `file:./dev.db` | SQLite file path or PostgreSQL URL |

For PostgreSQL:
```
DATABASE_URL="postgresql://user:password@localhost:5432/rolloutlab"
```

---

## Package Scripts

```bash
npm run dev              # Start development server (Turbopack)
npm run build            # Production build
npm run start            # Start production server
npm run lint             # ESLint
npm run prisma:generate  # Regenerate Prisma client
npm run prisma:migrate   # Run migrations
npm run prisma:seed      # Seed database
```

---

## Docker

```bash
# Build
docker build -t rolloutlab .

# Run
docker run -p 3000:3000 rolloutlab
```

---

## Future Improvements

- [ ] Real-time guardrail alerts via WebSockets or Server-Sent Events
- [ ] Slack/PagerDuty webhook integration
- [ ] User authentication with NextAuth.js
- [ ] Multi-tenant support with organization isolation
- [ ] PostgreSQL with Prisma Accelerate for edge deployments
- [ ] Statistical power calculator for experiment design
- [ ] Automated experiment stop conditions (based on confidence threshold)
- [ ] Jira/Linear integration for linking experiments to tickets
- [ ] PDF export for experiment reports
- [ ] GitHub Actions deployment integration (flag gates on deploy)

---
