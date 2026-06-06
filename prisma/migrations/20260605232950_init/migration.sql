-- CreateTable
CREATE TABLE "FeatureFlag" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "environment" TEXT NOT NULL DEFAULT 'production',
    "status" TEXT NOT NULL DEFAULT 'Draft',
    "rolloutPercentage" INTEGER NOT NULL DEFAULT 0,
    "targetAudience" TEXT NOT NULL DEFAULT 'All users',
    "owner" TEXT NOT NULL,
    "riskLevel" TEXT NOT NULL DEFAULT 'Low',
    "successMetric" TEXT,
    "guardrailMetric" TEXT,
    "variants" TEXT NOT NULL DEFAULT '[]',
    "targetingRules" TEXT NOT NULL DEFAULT '[]',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Experiment" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "featureFlagId" TEXT,
    "hypothesis" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'Draft',
    "primaryMetric" TEXT NOT NULL,
    "guardrailMetric" TEXT,
    "variantSplit" TEXT NOT NULL DEFAULT '{}',
    "confidenceLevel" REAL NOT NULL DEFAULT 0,
    "sampleSize" INTEGER NOT NULL DEFAULT 0,
    "conversionRateControl" REAL NOT NULL DEFAULT 0,
    "conversionRateVariant" REAL NOT NULL DEFAULT 0,
    "lift" REAL NOT NULL DEFAULT 0,
    "aiReadout" TEXT,
    "recommendation" TEXT,
    "owner" TEXT NOT NULL,
    "startedAt" DATETIME,
    "endedAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Experiment_featureFlagId_fkey" FOREIGN KEY ("featureFlagId") REFERENCES "FeatureFlag" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Guardrail" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "metric" TEXT NOT NULL,
    "threshold" REAL NOT NULL,
    "currentValue" REAL NOT NULL DEFAULT 0,
    "status" TEXT NOT NULL DEFAULT 'Healthy',
    "owner" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "GuardrailLink" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "guardrailId" TEXT NOT NULL,
    "featureFlagId" TEXT,
    "experimentId" TEXT,
    CONSTRAINT "GuardrailLink_guardrailId_fkey" FOREIGN KEY ("guardrailId") REFERENCES "Guardrail" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "GuardrailLink_featureFlagId_fkey" FOREIGN KEY ("featureFlagId") REFERENCES "FeatureFlag" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Event" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "eventName" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "featureFlagId" TEXT,
    "experimentId" TEXT,
    "variant" TEXT,
    "environment" TEXT NOT NULL DEFAULT 'production',
    "metadata" TEXT NOT NULL DEFAULT '{}',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Event_featureFlagId_fkey" FOREIGN KEY ("featureFlagId") REFERENCES "FeatureFlag" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Event_experimentId_fkey" FOREIGN KEY ("experimentId") REFERENCES "Experiment" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ReleaseChecklist" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "featureFlagId" TEXT NOT NULL,
    "owner" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'In Progress',
    "items" TEXT NOT NULL DEFAULT '[]',
    "completionPercentage" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "ReleaseChecklist_featureFlagId_fkey" FOREIGN KEY ("featureFlagId") REFERENCES "FeatureFlag" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "AuditLog" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "actor" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "entityType" TEXT NOT NULL,
    "entityId" TEXT,
    "details" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "TeamMember" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "team" TEXT NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true
);

-- CreateIndex
CREATE UNIQUE INDEX "FeatureFlag_key_key" ON "FeatureFlag"("key");

-- CreateIndex
CREATE UNIQUE INDEX "TeamMember_email_key" ON "TeamMember"("email");
