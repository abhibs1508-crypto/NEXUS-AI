-- Sprint 12 Phase 4: Recruiter Copilot, Candidate Intelligence & Talent Matching Platform

-- CreateEnum
CREATE TYPE "AiHiringRecommendationType" AS ENUM ('STRONG_HIRE', 'HIRE', 'CONSIDER', 'REJECT');

-- CreateTable
CREATE TABLE "ai_candidate_analyses" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "candidate_id" CHAR(36) NOT NULL,
    "summary" TEXT NOT NULL,
    "skills" JSONB,
    "experience_years" DOUBLE PRECISION,
    "experience_breakdown" JSONB,
    "certifications" JSONB,
    "education" JSONB,
    "strengths" JSONB,
    "weaknesses" JSONB,
    "raw_analysis" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ai_candidate_analyses_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ai_candidate_matches" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "candidate_id" CHAR(36) NOT NULL,
    "requisition_id" CHAR(36) NOT NULL,
    "match_score" DOUBLE PRECISION NOT NULL,
    "skill_match_score" DOUBLE PRECISION NOT NULL,
    "experience_match_score" DOUBLE PRECISION NOT NULL,
    "certification_match_score" DOUBLE PRECISION NOT NULL,
    "matched_skills" JSONB,
    "missing_skills" JSONB,
    "recommendation" "AiHiringRecommendationType" NOT NULL DEFAULT 'CONSIDER',
    "rationale" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ai_candidate_matches_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ai_candidate_comparisons" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "requisition_id" CHAR(36),
    "candidate_ids" JSONB NOT NULL,
    "comparison_matrix" JSONB NOT NULL,
    "recommended_candidate_id" CHAR(36),
    "summary" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ai_candidate_comparisons_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ai_interview_question_sets" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "candidate_id" CHAR(36) NOT NULL,
    "requisition_id" CHAR(36),
    "technical_questions" JSONB,
    "behavioral_questions" JSONB,
    "scenario_questions" JSONB,
    "leadership_questions" JSONB,
    "role_specific_questions" JSONB,
    "focus_areas" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ai_interview_question_sets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ai_hiring_recommendations" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "candidate_id" CHAR(36) NOT NULL,
    "requisition_id" CHAR(36) NOT NULL,
    "recommendation" "AiHiringRecommendationType" NOT NULL DEFAULT 'CONSIDER',
    "confidence_score" DOUBLE PRECISION NOT NULL,
    "reasoning" TEXT NOT NULL,
    "scorecard" JSONB,
    "risk_factors" JSONB,
    "next_steps" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ai_hiring_recommendations_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ai_candidate_analyses_organization_id_candidate_id_idx" ON "ai_candidate_analyses"("organization_id", "candidate_id");

-- CreateIndex
CREATE UNIQUE INDEX "ai_candidate_matches_organization_id_candidate_id_requisition_key" ON "ai_candidate_matches"("organization_id", "candidate_id", "requisition_id");
CREATE INDEX "ai_candidate_matches_organization_id_candidate_id_idx" ON "ai_candidate_matches"("organization_id", "candidate_id");
CREATE INDEX "ai_candidate_matches_organization_id_requisition_id_idx" ON "ai_candidate_matches"("organization_id", "requisition_id");

-- CreateIndex
CREATE INDEX "ai_candidate_comparisons_organization_id_requisition_id_idx" ON "ai_candidate_comparisons"("organization_id", "requisition_id");

-- CreateIndex
CREATE INDEX "ai_interview_question_sets_organization_id_candidate_id_idx" ON "ai_interview_question_sets"("organization_id", "candidate_id");
CREATE INDEX "ai_interview_question_sets_organization_id_requisition_id_idx" ON "ai_interview_question_sets"("organization_id", "requisition_id");

-- CreateIndex
CREATE INDEX "ai_hiring_recommendations_organization_id_candidate_id_idx" ON "ai_hiring_recommendations"("organization_id", "candidate_id");
CREATE INDEX "ai_hiring_recommendations_organization_id_requisition_id_idx" ON "ai_hiring_recommendations"("organization_id", "requisition_id");

-- AddForeignKey
ALTER TABLE "ai_candidate_analyses" ADD CONSTRAINT "ai_candidate_analyses_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ai_candidate_analyses" ADD CONSTRAINT "ai_candidate_analyses_candidate_id_fkey" FOREIGN KEY ("candidate_id") REFERENCES "candidates"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_candidate_matches" ADD CONSTRAINT "ai_candidate_matches_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ai_candidate_matches" ADD CONSTRAINT "ai_candidate_matches_candidate_id_fkey" FOREIGN KEY ("candidate_id") REFERENCES "candidates"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ai_candidate_matches" ADD CONSTRAINT "ai_candidate_matches_requisition_id_fkey" FOREIGN KEY ("requisition_id") REFERENCES "job_requisitions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_candidate_comparisons" ADD CONSTRAINT "ai_candidate_comparisons_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ai_candidate_comparisons" ADD CONSTRAINT "ai_candidate_comparisons_requisition_id_fkey" FOREIGN KEY ("requisition_id") REFERENCES "job_requisitions"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_interview_question_sets" ADD CONSTRAINT "ai_interview_question_sets_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ai_interview_question_sets" ADD CONSTRAINT "ai_interview_question_sets_candidate_id_fkey" FOREIGN KEY ("candidate_id") REFERENCES "candidates"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ai_interview_question_sets" ADD CONSTRAINT "ai_interview_question_sets_requisition_id_fkey" FOREIGN KEY ("requisition_id") REFERENCES "job_requisitions"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_hiring_recommendations" ADD CONSTRAINT "ai_hiring_recommendations_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ai_hiring_recommendations" ADD CONSTRAINT "ai_hiring_recommendations_candidate_id_fkey" FOREIGN KEY ("candidate_id") REFERENCES "candidates"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ai_hiring_recommendations" ADD CONSTRAINT "ai_hiring_recommendations_requisition_id_fkey" FOREIGN KEY ("requisition_id") REFERENCES "job_requisitions"("id") ON DELETE CASCADE ON UPDATE CASCADE;
