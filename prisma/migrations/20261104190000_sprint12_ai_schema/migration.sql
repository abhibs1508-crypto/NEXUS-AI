-- CreateEnum
CREATE TYPE "AiSourceType" AS ENUM ('DOCUMENT', 'POLICY', 'EMPLOYEE', 'RECRUITMENT', 'LEARNING', 'PERFORMANCE', 'ENGAGEMENT', 'KNOWLEDGE_BASE', 'CUSTOM');

-- CreateEnum
CREATE TYPE "AiSyncStatus" AS ENUM ('PENDING', 'SYNCING', 'SYNCED', 'FAILED', 'OUTDATED');

-- CreateEnum
CREATE TYPE "AiIngestionStatus" AS ENUM ('QUEUED', 'PROCESSING', 'COMPLETED', 'FAILED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "AiConversationStatus" AS ENUM ('ACTIVE', 'CLOSED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "AiMessageRole" AS ENUM ('SYSTEM', 'USER', 'ASSISTANT');

-- CreateEnum
CREATE TYPE "AiHiringRecommendationType" AS ENUM ('STRONG_HIRE', 'HIRE', 'CONSIDER', 'REJECT');

-- CreateEnum
CREATE TYPE "AiPromotionReadiness" AS ENUM ('PROMOTION_READY', 'NEAR_READY', 'DEVELOPMENT_REQUIRED', 'NOT_READY');

-- CreateEnum
CREATE TYPE "AiLeadershipReadiness" AS ENUM ('READY', 'NEAR_READY', 'DEVELOPING', 'NOT_READY');

-- CreateEnum
CREATE TYPE "AiFlightRiskLevel" AS ENUM ('CRITICAL_RISK', 'HIGH_RISK', 'MEDIUM_RISK', 'LOW_RISK');

-- CreateEnum
CREATE TYPE "AiAttritionScoringCategory" AS ENUM ('ENGAGEMENT', 'SENTIMENT', 'RECOGNITION', 'LEARNING_ACTIVITY', 'CAREER_GROWTH', 'PERFORMANCE_CHANGE', 'ATTENDANCE_LEAVE', 'PROMOTION_READINESS');

-- CreateEnum
CREATE TYPE "AiRetentionInterventionStatus" AS ENUM ('PLANNED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "AiRetentionInterventionType" AS ENUM ('COMPENSATION_REVIEW', 'LEADERSHIP_COACHING', 'CAREER_DEVELOPMENT_PLAN', 'MENTORING_PROGRAM', 'ROLE_CHANGE', 'INTERNAL_TRANSFER', 'LEARNING_OPPORTUNITY', 'MANAGER_1_ON_1');

-- CreateEnum
CREATE TYPE "AiExecutiveIntent" AS ENUM ('ORGANIZATION_HEALTH', 'WORKFORCE_RISK', 'ATTRITION_ANALYTICS', 'PROMOTION_PIPELINE', 'SUCCESSION_PLANNING', 'TALENT_GAP_ANALYSIS', 'LEADERSHIP_PIPELINE', 'WORKFORCE_SUMMARY', 'STRATEGIC_RECOMMENDATION');

-- CreateEnum
CREATE TYPE "AiOrganizationHealthLevel" AS ENUM ('OPTIMAL', 'HEALTHY', 'NEEDS_ATTENTION', 'CRITICAL');

-- CreateEnum
CREATE TYPE "AiWorkforceRiskTier" AS ENUM ('LOW_RISK', 'MODERATE_RISK', 'HIGH_RISK', 'SEVERE_RISK');

-- CreateEnum
CREATE TYPE "AiStrategicDomain" AS ENUM ('TALENT_ACQUISITION', 'RETENTION_MITIGATION', 'LEADERSHIP_SUCCESSION', 'UPSKILLING_REDEPLOYMENT', 'ORGANIZATION_DESIGN');

-- CreateTable
CREATE TABLE "ai_knowledge_sources" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "source_type" "AiSourceType" NOT NULL DEFAULT 'DOCUMENT',
    "source_ref_id" VARCHAR(100),
    "collection_name" VARCHAR(100) NOT NULL DEFAULT 'documents',
    "sync_status" "AiSyncStatus" NOT NULL DEFAULT 'PENDING',
    "metadata" JSONB,
    "total_chunks" INTEGER NOT NULL DEFAULT 0,
    "total_tokens" INTEGER NOT NULL DEFAULT 0,
    "last_synced_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ai_knowledge_sources_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ai_document_chunks" (
    "id" CHAR(36) NOT NULL,
    "knowledge_source_id" CHAR(36) NOT NULL,
    "chunk_index" INTEGER NOT NULL,
    "content" TEXT NOT NULL,
    "char_count" INTEGER NOT NULL,
    "token_count" INTEGER NOT NULL DEFAULT 0,
    "vector_id" VARCHAR(100),
    "metadata" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ai_document_chunks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ai_embeddings" (
    "id" CHAR(36) NOT NULL,
    "chunk_id" CHAR(36) NOT NULL,
    "vector_id" VARCHAR(100) NOT NULL,
    "model_name" VARCHAR(100) NOT NULL,
    "dimensions" INTEGER NOT NULL DEFAULT 768,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ai_embeddings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ai_ingestion_jobs" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "source_id" CHAR(36) NOT NULL,
    "status" "AiIngestionStatus" NOT NULL DEFAULT 'QUEUED',
    "total_chunks" INTEGER NOT NULL DEFAULT 0,
    "processed_chunks" INTEGER NOT NULL DEFAULT 0,
    "error_details" TEXT,
    "started_at" TIMESTAMP(3),
    "completed_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ai_ingestion_jobs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ai_semantic_queries" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "user_id" CHAR(36) NOT NULL,
    "query_text" TEXT NOT NULL,
    "top_k" INTEGER NOT NULL DEFAULT 5,
    "score_threshold" DOUBLE PRECISION NOT NULL DEFAULT 0.7,
    "filter_metadata" JSONB,
    "target_collection" VARCHAR(100),
    "latency_ms" INTEGER DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ai_semantic_queries_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ai_search_results" (
    "id" CHAR(36) NOT NULL,
    "query_id" CHAR(36) NOT NULL,
    "chunk_id" CHAR(36) NOT NULL,
    "vector_score" DOUBLE PRECISION NOT NULL,
    "rank_order" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ai_search_results_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ai_conversations" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "user_id" CHAR(36) NOT NULL,
    "title" VARCHAR(255),
    "status" "AiConversationStatus" NOT NULL DEFAULT 'ACTIVE',
    "started_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "ended_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ai_conversations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ai_messages" (
    "id" CHAR(36) NOT NULL,
    "conversation_id" CHAR(36) NOT NULL,
    "role" "AiMessageRole" NOT NULL,
    "content" TEXT NOT NULL,
    "tokens" INTEGER NOT NULL DEFAULT 0,
    "citations" JSONB,
    "confidence_score" DOUBLE PRECISION,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ai_messages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ai_prompt_executions" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "user_id" CHAR(36),
    "prompt_template" VARCHAR(100) NOT NULL,
    "query" TEXT NOT NULL,
    "retrieved_documents" JSONB,
    "execution_time" INTEGER NOT NULL DEFAULT 0,
    "model" VARCHAR(100) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ai_prompt_executions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ai_copilot_feedbacks" (
    "id" CHAR(36) NOT NULL,
    "message_id" CHAR(36) NOT NULL,
    "user_id" CHAR(36) NOT NULL,
    "rating" INTEGER NOT NULL DEFAULT 5,
    "comments" TEXT,
    "submitted_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ai_copilot_feedbacks_pkey" PRIMARY KEY ("id")
);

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

-- CreateTable
CREATE TABLE "ai_promotion_assessments" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "employee_id" CHAR(36) NOT NULL,
    "target_designation_id" CHAR(36),
    "overall_score" DOUBLE PRECISION NOT NULL,
    "readiness" "AiPromotionReadiness" NOT NULL DEFAULT 'DEVELOPMENT_REQUIRED',
    "supportingEvidence" TEXT NOT NULL,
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
    "mitigationPlan" TEXT NOT NULL,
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
    "supportingEvidence" TEXT NOT NULL,
    "leadership_strengths" JSONB,
    "development_needs" JSONB,
    "confidence_score" DOUBLE PRECISION NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ai_leadership_readiness_assessments_pkey" PRIMARY KEY ("id")
);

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
CREATE INDEX "ai_knowledge_sources_organization_id_source_type_idx" ON "ai_knowledge_sources"("organization_id", "source_type");

-- CreateIndex
CREATE INDEX "ai_knowledge_sources_organization_id_sync_status_idx" ON "ai_knowledge_sources"("organization_id", "sync_status");

-- CreateIndex
CREATE INDEX "ai_document_chunks_vector_id_idx" ON "ai_document_chunks"("vector_id");

-- CreateIndex
CREATE UNIQUE INDEX "ai_document_chunks_knowledge_source_id_chunk_index_key" ON "ai_document_chunks"("knowledge_source_id", "chunk_index");

-- CreateIndex
CREATE INDEX "ai_embeddings_chunk_id_idx" ON "ai_embeddings"("chunk_id");

-- CreateIndex
CREATE INDEX "ai_embeddings_vector_id_idx" ON "ai_embeddings"("vector_id");

-- CreateIndex
CREATE INDEX "ai_ingestion_jobs_organization_id_status_idx" ON "ai_ingestion_jobs"("organization_id", "status");

-- CreateIndex
CREATE INDEX "ai_ingestion_jobs_source_id_idx" ON "ai_ingestion_jobs"("source_id");

-- CreateIndex
CREATE INDEX "ai_semantic_queries_organization_id_user_id_idx" ON "ai_semantic_queries"("organization_id", "user_id");

-- CreateIndex
CREATE INDEX "ai_semantic_queries_created_at_idx" ON "ai_semantic_queries"("created_at");

-- CreateIndex
CREATE INDEX "ai_search_results_query_id_rank_order_idx" ON "ai_search_results"("query_id", "rank_order");

-- CreateIndex
CREATE INDEX "ai_search_results_chunk_id_idx" ON "ai_search_results"("chunk_id");

-- CreateIndex
CREATE INDEX "ai_conversations_organization_id_user_id_idx" ON "ai_conversations"("organization_id", "user_id");

-- CreateIndex
CREATE INDEX "ai_conversations_organization_id_status_idx" ON "ai_conversations"("organization_id", "status");

-- CreateIndex
CREATE INDEX "ai_messages_conversation_id_created_at_idx" ON "ai_messages"("conversation_id", "created_at");

-- CreateIndex
CREATE INDEX "ai_prompt_executions_organization_id_prompt_template_idx" ON "ai_prompt_executions"("organization_id", "prompt_template");

-- CreateIndex
CREATE INDEX "ai_prompt_executions_organization_id_created_at_idx" ON "ai_prompt_executions"("organization_id", "created_at");

-- CreateIndex
CREATE INDEX "ai_copilot_feedbacks_message_id_idx" ON "ai_copilot_feedbacks"("message_id");

-- CreateIndex
CREATE INDEX "ai_copilot_feedbacks_user_id_idx" ON "ai_copilot_feedbacks"("user_id");

-- CreateIndex
CREATE INDEX "ai_candidate_analyses_organization_id_candidate_id_idx" ON "ai_candidate_analyses"("organization_id", "candidate_id");

-- CreateIndex
CREATE INDEX "ai_candidate_matches_organization_id_candidate_id_idx" ON "ai_candidate_matches"("organization_id", "candidate_id");

-- CreateIndex
CREATE INDEX "ai_candidate_matches_organization_id_requisition_id_idx" ON "ai_candidate_matches"("organization_id", "requisition_id");

-- CreateIndex
CREATE UNIQUE INDEX "ai_candidate_matches_organization_id_candidate_id_requisiti_key" ON "ai_candidate_matches"("organization_id", "candidate_id", "requisition_id");

-- CreateIndex
CREATE INDEX "ai_candidate_comparisons_organization_id_requisition_id_idx" ON "ai_candidate_comparisons"("organization_id", "requisition_id");

-- CreateIndex
CREATE INDEX "ai_interview_question_sets_organization_id_candidate_id_idx" ON "ai_interview_question_sets"("organization_id", "candidate_id");

-- CreateIndex
CREATE INDEX "ai_interview_question_sets_organization_id_requisition_id_idx" ON "ai_interview_question_sets"("organization_id", "requisition_id");

-- CreateIndex
CREATE INDEX "ai_hiring_recommendations_organization_id_candidate_id_idx" ON "ai_hiring_recommendations"("organization_id", "candidate_id");

-- CreateIndex
CREATE INDEX "ai_hiring_recommendations_organization_id_requisition_id_idx" ON "ai_hiring_recommendations"("organization_id", "requisition_id");

-- CreateIndex
CREATE INDEX "ai_promotion_assessments_organization_id_employee_id_idx" ON "ai_promotion_assessments"("organization_id", "employee_id");

-- CreateIndex
CREATE INDEX "ai_promotion_assessments_organization_id_readiness_idx" ON "ai_promotion_assessments"("organization_id", "readiness");

-- CreateIndex
CREATE INDEX "ai_promotion_scores_assessment_id_idx" ON "ai_promotion_scores"("assessment_id");

-- CreateIndex
CREATE INDEX "ai_career_path_recommendations_organization_id_employee_id_idx" ON "ai_career_path_recommendations"("organization_id", "employee_id");

-- CreateIndex
CREATE INDEX "ai_internal_mobility_recommendations_organization_id_employ_idx" ON "ai_internal_mobility_recommendations"("organization_id", "employee_id");

-- CreateIndex
CREATE INDEX "ai_succession_candidates_organization_id_employee_id_idx" ON "ai_succession_candidates"("organization_id", "employee_id");

-- CreateIndex
CREATE INDEX "ai_succession_candidates_organization_id_target_designation_idx" ON "ai_succession_candidates"("organization_id", "target_designation_id");

-- CreateIndex
CREATE INDEX "ai_leadership_readiness_assessments_organization_id_employe_idx" ON "ai_leadership_readiness_assessments"("organization_id", "employee_id");

-- CreateIndex
CREATE INDEX "ai_leadership_readiness_assessments_organization_id_readine_idx" ON "ai_leadership_readiness_assessments"("organization_id", "readiness");

-- CreateIndex
CREATE INDEX "ai_attrition_assessments_organization_id_employee_id_idx" ON "ai_attrition_assessments"("organization_id", "employee_id");

-- CreateIndex
CREATE INDEX "ai_attrition_assessments_organization_id_risk_level_idx" ON "ai_attrition_assessments"("organization_id", "risk_level");

-- CreateIndex
CREATE INDEX "ai_attrition_scores_assessment_id_category_idx" ON "ai_attrition_scores"("assessment_id", "category");

-- CreateIndex
CREATE INDEX "ai_retention_recommendations_organization_id_employee_id_idx" ON "ai_retention_recommendations"("organization_id", "employee_id");

-- CreateIndex
CREATE INDEX "ai_flight_risk_histories_organization_id_employee_id_record_idx" ON "ai_flight_risk_histories"("organization_id", "employee_id", "recorded_at");

-- CreateIndex
CREATE INDEX "ai_attrition_predictions_organization_id_employee_id_idx" ON "ai_attrition_predictions"("organization_id", "employee_id");

-- CreateIndex
CREATE INDEX "ai_attrition_predictions_organization_id_department_id_idx" ON "ai_attrition_predictions"("organization_id", "department_id");

-- CreateIndex
CREATE INDEX "ai_retention_interventions_organization_id_employee_id_idx" ON "ai_retention_interventions"("organization_id", "employee_id");

-- CreateIndex
CREATE INDEX "ai_retention_interventions_organization_id_status_idx" ON "ai_retention_interventions"("organization_id", "status");

-- CreateIndex
CREATE INDEX "ai_executive_insights_organization_id_intent_idx" ON "ai_executive_insights"("organization_id", "intent");

-- CreateIndex
CREATE INDEX "ai_organization_health_snapshots_organization_id_captured_a_idx" ON "ai_organization_health_snapshots"("organization_id", "captured_at");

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
ALTER TABLE "ai_knowledge_sources" ADD CONSTRAINT "ai_knowledge_sources_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_document_chunks" ADD CONSTRAINT "ai_document_chunks_knowledge_source_id_fkey" FOREIGN KEY ("knowledge_source_id") REFERENCES "ai_knowledge_sources"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_embeddings" ADD CONSTRAINT "ai_embeddings_chunk_id_fkey" FOREIGN KEY ("chunk_id") REFERENCES "ai_document_chunks"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_ingestion_jobs" ADD CONSTRAINT "ai_ingestion_jobs_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_ingestion_jobs" ADD CONSTRAINT "ai_ingestion_jobs_source_id_fkey" FOREIGN KEY ("source_id") REFERENCES "ai_knowledge_sources"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_semantic_queries" ADD CONSTRAINT "ai_semantic_queries_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_semantic_queries" ADD CONSTRAINT "ai_semantic_queries_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_search_results" ADD CONSTRAINT "ai_search_results_query_id_fkey" FOREIGN KEY ("query_id") REFERENCES "ai_semantic_queries"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_search_results" ADD CONSTRAINT "ai_search_results_chunk_id_fkey" FOREIGN KEY ("chunk_id") REFERENCES "ai_document_chunks"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_conversations" ADD CONSTRAINT "ai_conversations_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_conversations" ADD CONSTRAINT "ai_conversations_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_messages" ADD CONSTRAINT "ai_messages_conversation_id_fkey" FOREIGN KEY ("conversation_id") REFERENCES "ai_conversations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_prompt_executions" ADD CONSTRAINT "ai_prompt_executions_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_copilot_feedbacks" ADD CONSTRAINT "ai_copilot_feedbacks_message_id_fkey" FOREIGN KEY ("message_id") REFERENCES "ai_messages"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_candidate_analyses" ADD CONSTRAINT "ai_candidate_analyses_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_candidate_analyses" ADD CONSTRAINT "ai_candidate_analyses_candidate_id_fkey" FOREIGN KEY ("candidate_id") REFERENCES "candidates"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_candidate_matches" ADD CONSTRAINT "ai_candidate_matches_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_candidate_matches" ADD CONSTRAINT "ai_candidate_matches_candidate_id_fkey" FOREIGN KEY ("candidate_id") REFERENCES "candidates"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_candidate_matches" ADD CONSTRAINT "ai_candidate_matches_requisition_id_fkey" FOREIGN KEY ("requisition_id") REFERENCES "job_requisitions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_candidate_comparisons" ADD CONSTRAINT "ai_candidate_comparisons_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_candidate_comparisons" ADD CONSTRAINT "ai_candidate_comparisons_requisition_id_fkey" FOREIGN KEY ("requisition_id") REFERENCES "job_requisitions"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_interview_question_sets" ADD CONSTRAINT "ai_interview_question_sets_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_interview_question_sets" ADD CONSTRAINT "ai_interview_question_sets_candidate_id_fkey" FOREIGN KEY ("candidate_id") REFERENCES "candidates"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_interview_question_sets" ADD CONSTRAINT "ai_interview_question_sets_requisition_id_fkey" FOREIGN KEY ("requisition_id") REFERENCES "job_requisitions"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_hiring_recommendations" ADD CONSTRAINT "ai_hiring_recommendations_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_hiring_recommendations" ADD CONSTRAINT "ai_hiring_recommendations_candidate_id_fkey" FOREIGN KEY ("candidate_id") REFERENCES "candidates"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_hiring_recommendations" ADD CONSTRAINT "ai_hiring_recommendations_requisition_id_fkey" FOREIGN KEY ("requisition_id") REFERENCES "job_requisitions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_promotion_assessments" ADD CONSTRAINT "ai_promotion_assessments_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_promotion_assessments" ADD CONSTRAINT "ai_promotion_assessments_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_promotion_assessments" ADD CONSTRAINT "ai_promotion_assessments_target_designation_id_fkey" FOREIGN KEY ("target_designation_id") REFERENCES "designations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_promotion_scores" ADD CONSTRAINT "ai_promotion_scores_assessment_id_fkey" FOREIGN KEY ("assessment_id") REFERENCES "ai_promotion_assessments"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_career_path_recommendations" ADD CONSTRAINT "ai_career_path_recommendations_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_career_path_recommendations" ADD CONSTRAINT "ai_career_path_recommendations_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_career_path_recommendations" ADD CONSTRAINT "ai_career_path_recommendations_target_department_id_fkey" FOREIGN KEY ("target_department_id") REFERENCES "departments"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_internal_mobility_recommendations" ADD CONSTRAINT "ai_internal_mobility_recommendations_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_internal_mobility_recommendations" ADD CONSTRAINT "ai_internal_mobility_recommendations_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_internal_mobility_recommendations" ADD CONSTRAINT "ai_internal_mobility_recommendations_target_department_id_fkey" FOREIGN KEY ("target_department_id") REFERENCES "departments"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_internal_mobility_recommendations" ADD CONSTRAINT "ai_internal_mobility_recommendations_target_designation_id_fkey" FOREIGN KEY ("target_designation_id") REFERENCES "designations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_succession_candidates" ADD CONSTRAINT "ai_succession_candidates_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_succession_candidates" ADD CONSTRAINT "ai_succession_candidates_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_succession_candidates" ADD CONSTRAINT "ai_succession_candidates_target_designation_id_fkey" FOREIGN KEY ("target_designation_id") REFERENCES "designations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_leadership_readiness_assessments" ADD CONSTRAINT "ai_leadership_readiness_assessments_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_leadership_readiness_assessments" ADD CONSTRAINT "ai_leadership_readiness_assessments_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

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

