-- CreateEnum
CREATE TYPE "AiExecutiveIntent" AS ENUM ('ORGANIZATION_HEALTH', 'WORKFORCE_RISK', 'ATTRITION_ANALYTICS', 'PROMOTION_PIPELINE', 'SUCCESSION_PLANNING', 'TALENT_GAP_ANALYSIS', 'LEADERSHIP_PIPELINE', 'WORKFORCE_SUMMARY', 'STRATEGIC_RECOMMENDATION');

-- CreateEnum
CREATE TYPE "AiOrganizationHealthLevel" AS ENUM ('OPTIMAL', 'HEALTHY', 'NEEDS_ATTENTION', 'CRITICAL');

-- CreateEnum
CREATE TYPE "AiWorkforceRiskTier" AS ENUM ('LOW_RISK', 'MODERATE_RISK', 'HIGH_RISK', 'SEVERE_RISK');

-- CreateEnum
CREATE TYPE "AiStrategicDomain" AS ENUM ('TALENT_ACQUISITION', 'RETENTION_MITIGATION', 'LEADERSHIP_SUCCESSION', 'UPSKILLING_REDEPLOYMENT', 'ORGANIZATION_DESIGN');

-- CreateTable
CREATE TABLE "ai_executive_insights" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "title" VARCHAR(255) NOT NULL,
    "intent" "AiExecutiveIntent" NOT NULL,
    "summary" TEXT NOT NULL,
    "key_metrics" JSONB,
    "risk_analysis" TEXT,
    "recommended_actions" JSONB,
    "business_impact" TEXT,
    "confidence_score" DOUBLE PRECISION NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ai_executive_insights_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ai_organization_health_snapshots" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "health_score" DOUBLE PRECISION NOT NULL,
    "health_level" "AiOrganizationHealthLevel" NOT NULL,
    "engagement_index" DOUBLE PRECISION NOT NULL,
    "sentiment_index" DOUBLE PRECISION NOT NULL,
    "learning_index" DOUBLE PRECISION NOT NULL,
    "leadership_index" DOUBLE PRECISION NOT NULL,
    "department_scores" JSONB,
    "critical_observations" JSONB,
    "improvement_priorities" JSONB,
    "confidence_score" DOUBLE PRECISION NOT NULL,
    "captured_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ai_organization_health_snapshots_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ai_workforce_risk_assessments" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "risk_score" DOUBLE PRECISION NOT NULL,
    "risk_tier" "AiWorkforceRiskTier" NOT NULL,
    "attrition_exposure_score" DOUBLE PRECISION NOT NULL,
    "succession_deficit_score" DOUBLE PRECISION NOT NULL,
    "skill_vulnerability_score" DOUBLE PRECISION NOT NULL,
    "burnout_signal_score" DOUBLE PRECISION NOT NULL,
    "high_risk_departments" JSONB,
    "mitigation_roadmap" JSONB,
    "confidence_score" DOUBLE PRECISION NOT NULL,
    "assessed_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ai_workforce_risk_assessments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ai_talent_gap_analyses" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "department_id" CHAR(36),
    "gap_score" DOUBLE PRECISION NOT NULL,
    "current_skills" JSONB,
    "required_skills" JSONB,
    "missing_skills" JSONB,
    "future_skills" JSONB,
    "hiring_recommendations" JSONB,
    "learning_recommendations" JSONB,
    "confidence_score" DOUBLE PRECISION NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ai_talent_gap_analyses_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ai_strategic_recommendations" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "domain" "AiStrategicDomain" NOT NULL,
    "title" VARCHAR(255) NOT NULL,
    "rationale" TEXT NOT NULL,
    "strategic_initiatives" JSONB,
    "estimated_roi" VARCHAR(255),
    "implementation_horizon" VARCHAR(64) NOT NULL DEFAULT 'MEDIUM_TERM',
    "resource_requirements" JSONB,
    "confidence_score" DOUBLE PRECISION NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ai_strategic_recommendations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ai_executive_queries" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "user_id" CHAR(36) NOT NULL,
    "intent" "AiExecutiveIntent" NOT NULL,
    "query" TEXT NOT NULL,
    "executiveSummary" TEXT NOT NULL,
    "supporting_data" JSONB,
    "citations" JSONB,
    "confidence_score" DOUBLE PRECISION NOT NULL,
    "execution_time_ms" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ai_executive_queries_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ai_executive_insights_organization_id_intent_idx" ON "ai_executive_insights"("organization_id", "intent");

-- CreateIndex
CREATE INDEX "ai_organization_health_snapshots_organization_id_captured_at_idx" ON "ai_organization_health_snapshots"("organization_id", "captured_at");

-- CreateIndex
CREATE INDEX "ai_workforce_risk_assessments_organization_id_risk_tier_idx" ON "ai_workforce_risk_assessments"("organization_id", "risk_tier");

-- CreateIndex
CREATE INDEX "ai_talent_gap_analyses_organization_id_department_id_idx" ON "ai_talent_gap_analyses"("organization_id", "department_id");

-- CreateIndex
CREATE INDEX "ai_strategic_recommendations_organization_id_domain_idx" ON "ai_strategic_recommendations"("organization_id", "domain");

-- CreateIndex
CREATE INDEX "ai_executive_queries_organization_id_user_id_idx" ON "ai_executive_queries"("organization_id", "user_id");

-- CreateIndex
CREATE INDEX "ai_executive_queries_organization_id_intent_idx" ON "ai_executive_queries"("organization_id", "intent");

-- AddForeignKey
ALTER TABLE "ai_executive_insights" ADD CONSTRAINT "ai_executive_insights_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_organization_health_snapshots" ADD CONSTRAINT "ai_organization_health_snapshots_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_workforce_risk_assessments" ADD CONSTRAINT "ai_workforce_risk_assessments_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_talent_gap_analyses" ADD CONSTRAINT "ai_talent_gap_analyses_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_talent_gap_analyses" ADD CONSTRAINT "ai_talent_gap_analyses_department_id_fkey" FOREIGN KEY ("department_id") REFERENCES "departments"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_strategic_recommendations" ADD CONSTRAINT "ai_strategic_recommendations_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_executive_queries" ADD CONSTRAINT "ai_executive_queries_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_executive_queries" ADD CONSTRAINT "ai_executive_queries_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
