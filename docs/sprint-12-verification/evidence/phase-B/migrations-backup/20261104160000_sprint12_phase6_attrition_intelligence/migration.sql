-- CreateEnum
CREATE TYPE "AiFlightRiskLevel" AS ENUM ('CRITICAL_RISK', 'HIGH_RISK', 'MEDIUM_RISK', 'LOW_RISK');

-- CreateEnum
CREATE TYPE "AiAttritionScoringCategory" AS ENUM ('ENGAGEMENT', 'SENTIMENT', 'RECOGNITION', 'LEARNING_ACTIVITY', 'CAREER_GROWTH', 'PERFORMANCE_CHANGE', 'ATTENDANCE_LEAVE', 'PROMOTION_READINESS');

-- CreateEnum
CREATE TYPE "AiRetentionInterventionStatus" AS ENUM ('PLANNED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "AiRetentionInterventionType" AS ENUM ('COMPENSATION_REVIEW', 'LEADERSHIP_COACHING', 'CAREER_DEVELOPMENT_PLAN', 'MENTORING_PROGRAM', 'ROLE_CHANGE', 'INTERNAL_TRANSFER', 'LEARNING_OPPORTUNITY', 'MANAGER_1_ON_1');

-- CreateTable
CREATE TABLE "ai_attrition_assessments" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "employee_id" CHAR(36) NOT NULL,
    "risk_score" DOUBLE PRECISION NOT NULL,
    "risk_level" "AiFlightRiskLevel" NOT NULL DEFAULT 'LOW_RISK',
    "supportingEvidence" TEXT NOT NULL,
    "positive_indicators" JSONB,
    "negative_indicators" JSONB,
    "recommended_actions" JSONB,
    "confidence_score" DOUBLE PRECISION NOT NULL,
    "assessed_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ai_attrition_assessments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ai_attrition_scores" (
    "id" CHAR(36) NOT NULL,
    "assessment_id" CHAR(36) NOT NULL,
    "category" "AiAttritionScoringCategory" NOT NULL,
    "score" DOUBLE PRECISION NOT NULL,
    "weight" DOUBLE PRECISION NOT NULL,
    "weighted_score" DOUBLE PRECISION NOT NULL,
    "rationale" TEXT NOT NULL,
    "metric_evidence" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ai_attrition_scores_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ai_retention_recommendations" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "assessment_id" CHAR(36),
    "employee_id" CHAR(36) NOT NULL,
    "category" VARCHAR(64) NOT NULL,
    "title" VARCHAR(255) NOT NULL,
    "description" TEXT NOT NULL,
    "urgency" VARCHAR(32) NOT NULL DEFAULT 'MEDIUM',
    "action_items" JSONB,
    "expected_impact" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ai_retention_recommendations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ai_flight_risk_histories" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "employee_id" CHAR(36) NOT NULL,
    "risk_score" DOUBLE PRECISION NOT NULL,
    "risk_level" "AiFlightRiskLevel" NOT NULL,
    "primary_risk_factor" VARCHAR(128) NOT NULL,
    "trigger_event" VARCHAR(255),
    "recorded_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ai_flight_risk_histories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ai_attrition_predictions" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "employee_id" CHAR(36) NOT NULL,
    "department_id" CHAR(36),
    "predicted_window_months" INTEGER NOT NULL DEFAULT 6,
    "probability" DOUBLE PRECISION NOT NULL,
    "risk_level" "AiFlightRiskLevel" NOT NULL,
    "top_drivers" JSONB,
    "confidence_score" DOUBLE PRECISION NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ai_attrition_predictions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ai_retention_interventions" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "assessment_id" CHAR(36),
    "employee_id" CHAR(36) NOT NULL,
    "intervention_type" "AiRetentionInterventionType" NOT NULL,
    "status" "AiRetentionInterventionStatus" NOT NULL DEFAULT 'PLANNED',
    "owner_id" CHAR(36),
    "details" TEXT NOT NULL,
    "due_date" TIMESTAMP(3),
    "completed_at" TIMESTAMP(3),
    "outcome_notes" TEXT,
    "effectiveness_rating" INTEGER,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ai_retention_interventions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ai_attrition_assessments_organization_id_employee_id_idx" ON "ai_attrition_assessments"("organization_id", "employee_id");

-- CreateIndex
CREATE INDEX "ai_attrition_assessments_organization_id_risk_level_idx" ON "ai_attrition_assessments"("organization_id", "risk_level");

-- CreateIndex
CREATE INDEX "ai_attrition_scores_assessment_id_category_idx" ON "ai_attrition_scores"("assessment_id", "category");

-- CreateIndex
CREATE INDEX "ai_retention_recommendations_organization_id_employee_id_idx" ON "ai_retention_recommendations"("organization_id", "employee_id");

-- CreateIndex
CREATE INDEX "ai_flight_risk_histories_organization_id_employee_id_recorded_at_idx" ON "ai_flight_risk_histories"("organization_id", "employee_id", "recorded_at");

-- CreateIndex
CREATE INDEX "ai_attrition_predictions_organization_id_employee_id_idx" ON "ai_attrition_predictions"("organization_id", "employee_id");

-- CreateIndex
CREATE INDEX "ai_attrition_predictions_organization_id_department_id_idx" ON "ai_attrition_predictions"("organization_id", "department_id");

-- CreateIndex
CREATE INDEX "ai_retention_interventions_organization_id_employee_id_idx" ON "ai_retention_interventions"("organization_id", "employee_id");

-- CreateIndex
CREATE INDEX "ai_retention_interventions_organization_id_status_idx" ON "ai_retention_interventions"("organization_id", "status");

-- AddForeignKey
ALTER TABLE "ai_attrition_assessments" ADD CONSTRAINT "ai_attrition_assessments_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_attrition_assessments" ADD CONSTRAINT "ai_attrition_assessments_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_attrition_scores" ADD CONSTRAINT "ai_attrition_scores_assessment_id_fkey" FOREIGN KEY ("assessment_id") REFERENCES "ai_attrition_assessments"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_retention_recommendations" ADD CONSTRAINT "ai_retention_recommendations_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_retention_recommendations" ADD CONSTRAINT "ai_retention_recommendations_assessment_id_fkey" FOREIGN KEY ("assessment_id") REFERENCES "ai_attrition_assessments"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_retention_recommendations" ADD CONSTRAINT "ai_retention_recommendations_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_flight_risk_histories" ADD CONSTRAINT "ai_flight_risk_histories_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_flight_risk_histories" ADD CONSTRAINT "ai_flight_risk_histories_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_attrition_predictions" ADD CONSTRAINT "ai_attrition_predictions_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_attrition_predictions" ADD CONSTRAINT "ai_attrition_predictions_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_attrition_predictions" ADD CONSTRAINT "ai_attrition_predictions_department_id_fkey" FOREIGN KEY ("department_id") REFERENCES "departments"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_retention_interventions" ADD CONSTRAINT "ai_retention_interventions_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_retention_interventions" ADD CONSTRAINT "ai_retention_interventions_assessment_id_fkey" FOREIGN KEY ("assessment_id") REFERENCES "ai_attrition_assessments"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_retention_interventions" ADD CONSTRAINT "ai_retention_interventions_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;
