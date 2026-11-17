-- Sprint 12 Phase 5: Promotion Readiness Intelligence, Career Growth & Leadership Readiness Platform

-- CreateEnum
CREATE TYPE "AiPromotionReadiness" AS ENUM ('PROMOTION_READY', 'NEAR_READY', 'DEVELOPMENT_REQUIRED', 'NOT_READY');

-- CreateEnum
CREATE TYPE "AiLeadershipReadiness" AS ENUM ('READY', 'NEAR_READY', 'DEVELOPING', 'NOT_READY');

-- CreateTable
CREATE TABLE "ai_promotion_assessments" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "employee_id" CHAR(36) NOT NULL,
    "target_designation_id" CHAR(36),
    "overall_score" DOUBLE PRECISION NOT NULL,
    "readiness" "AiPromotionReadiness" NOT NULL DEFAULT 'DEVELOPMENT_REQUIRED',
    "supporting_evidence" TEXT NOT NULL,
    "positive_factors" JSONB,
    "gap_areas" JSONB,
    "recommended_actions" JSONB,
    "confidence_score" DOUBLE PRECISION NOT NULL,
    "assessed_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ai_promotion_assessments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ai_promotion_scores" (
    "id" CHAR(36) NOT NULL,
    "assessment_id" CHAR(36) NOT NULL,
    "category" VARCHAR(64) NOT NULL,
    "score" DOUBLE PRECISION NOT NULL,
    "weight" DOUBLE PRECISION NOT NULL,
    "weighted_score" DOUBLE PRECISION NOT NULL,
    "rationale" TEXT NOT NULL,
    "metric_evidence" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ai_promotion_scores_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ai_career_path_recommendations" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "employee_id" CHAR(36) NOT NULL,
    "current_position" VARCHAR(150) NOT NULL,
    "target_position" VARCHAR(150) NOT NULL,
    "target_department_id" CHAR(36),
    "skill_requirements" JSONB,
    "missing_skills" JSONB,
    "required_certifications" JSONB,
    "recommended_courses" JSONB,
    "project_recommendations" JSONB,
    "timeline_months" INTEGER NOT NULL DEFAULT 12,
    "rationale" TEXT NOT NULL,
    "confidence_score" DOUBLE PRECISION NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ai_career_path_recommendations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ai_internal_mobility_recommendations" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "employee_id" CHAR(36) NOT NULL,
    "mobility_type" VARCHAR(64) NOT NULL,
    "target_department_id" CHAR(36),
    "target_designation_id" CHAR(36),
    "skill_match_percentage" DOUBLE PRECISION NOT NULL,
    "performance_rating" DOUBLE PRECISION NOT NULL,
    "career_aspirations_match" TEXT NOT NULL,
    "learning_history_summary" TEXT NOT NULL,
    "reasoning" TEXT NOT NULL,
    "confidence_score" DOUBLE PRECISION NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ai_internal_mobility_recommendations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ai_succession_candidates" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "employee_id" CHAR(36) NOT NULL,
    "target_designation_id" CHAR(36) NOT NULL,
    "readiness_score" DOUBLE PRECISION NOT NULL,
    "replacement_readiness" VARCHAR(64) NOT NULL,
    "bench_strength" VARCHAR(32) NOT NULL,
    "leadership_coverage_score" DOUBLE PRECISION NOT NULL,
    "risk_areas" JSONB,
    "mitigation_plan" TEXT NOT NULL,
    "confidence_score" DOUBLE PRECISION NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ai_succession_candidates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ai_leadership_readiness_assessments" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "employee_id" CHAR(36) NOT NULL,
    "readiness" "AiLeadershipReadiness" NOT NULL DEFAULT 'DEVELOPING',
    "overall_score" DOUBLE PRECISION NOT NULL,
    "program_participation_score" DOUBLE PRECISION NOT NULL,
    "performance_consistency_score" DOUBLE PRECISION NOT NULL,
    "recognition_patterns_score" DOUBLE PRECISION NOT NULL,
    "community_contributions_score" DOUBLE PRECISION NOT NULL,
    "mentoring_activity_score" DOUBLE PRECISION NOT NULL,
    "decision_making_score" DOUBLE PRECISION NOT NULL,
    "supporting_evidence" TEXT NOT NULL,
    "leadership_strengths" JSONB,
    "development_needs" JSONB,
    "confidence_score" DOUBLE PRECISION NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ai_leadership_readiness_assessments_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ai_promotion_assessments_organization_id_employee_id_idx" ON "ai_promotion_assessments"("organization_id", "employee_id");
CREATE INDEX "ai_promotion_assessments_organization_id_readiness_idx" ON "ai_promotion_assessments"("organization_id", "readiness");

-- CreateIndex
CREATE INDEX "ai_promotion_scores_assessment_id_idx" ON "ai_promotion_scores"("assessment_id");

-- CreateIndex
CREATE INDEX "ai_career_path_recommendations_organization_id_employee_id_idx" ON "ai_career_path_recommendations"("organization_id", "employee_id");

-- CreateIndex
CREATE INDEX "ai_internal_mobility_recommendations_organization_id_employee_id_idx" ON "ai_internal_mobility_recommendations"("organization_id", "employee_id");

-- CreateIndex
CREATE INDEX "ai_succession_candidates_organization_id_employee_id_idx" ON "ai_succession_candidates"("organization_id", "employee_id");
CREATE INDEX "ai_succession_candidates_organization_id_target_designation_id_idx" ON "ai_succession_candidates"("organization_id", "target_designation_id");

-- CreateIndex
CREATE INDEX "ai_leadership_readiness_assessments_organization_id_employee_id_idx" ON "ai_leadership_readiness_assessments"("organization_id", "employee_id");
CREATE INDEX "ai_leadership_readiness_assessments_organization_id_readiness_idx" ON "ai_leadership_readiness_assessments"("organization_id", "readiness");

-- AddForeignKey
ALTER TABLE "ai_promotion_assessments" ADD CONSTRAINT "ai_promotion_assessments_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ai_promotion_assessments" ADD CONSTRAINT "ai_promotion_assessments_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ai_promotion_assessments" ADD CONSTRAINT "ai_promotion_assessments_target_designation_id_fkey" FOREIGN KEY ("target_designation_id") REFERENCES "designations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_promotion_scores" ADD CONSTRAINT "ai_promotion_scores_assessment_id_fkey" FOREIGN KEY ("assessment_id") REFERENCES "ai_promotion_assessments"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_career_path_recommendations" ADD CONSTRAINT "ai_career_path_recommendations_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ai_career_path_recommendations" ADD CONSTRAINT "ai_career_path_recommendations_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ai_career_path_recommendations" ADD CONSTRAINT "ai_career_path_recommendations_target_department_id_fkey" FOREIGN KEY ("target_department_id") REFERENCES "departments"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_internal_mobility_recommendations" ADD CONSTRAINT "ai_internal_mobility_recommendations_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ai_internal_mobility_recommendations" ADD CONSTRAINT "ai_internal_mobility_recommendations_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ai_internal_mobility_recommendations" ADD CONSTRAINT "ai_internal_mobility_recommendations_target_department_id_fkey" FOREIGN KEY ("target_department_id") REFERENCES "departments"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "ai_internal_mobility_recommendations" ADD CONSTRAINT "ai_internal_mobility_recommendations_target_designation_id_fkey" FOREIGN KEY ("target_designation_id") REFERENCES "designations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_succession_candidates" ADD CONSTRAINT "ai_succession_candidates_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ai_succession_candidates" ADD CONSTRAINT "ai_succession_candidates_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ai_succession_candidates" ADD CONSTRAINT "ai_succession_candidates_target_designation_id_fkey" FOREIGN KEY ("target_designation_id") REFERENCES "designations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_leadership_readiness_assessments" ADD CONSTRAINT "ai_leadership_readiness_assessments_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ai_leadership_readiness_assessments" ADD CONSTRAINT "ai_leadership_readiness_assessments_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;
