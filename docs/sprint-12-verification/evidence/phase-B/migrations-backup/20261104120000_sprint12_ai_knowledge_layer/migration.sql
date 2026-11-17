-- Sprint 12: AI Knowledge Layer, Vector Intelligence Platform & Semantic Search

-- CreateEnum
CREATE TYPE "AiSourceType" AS ENUM ('DOCUMENT', 'POLICY', 'EMPLOYEE', 'RECRUITMENT', 'LEARNING', 'PERFORMANCE', 'ENGAGEMENT', 'KNOWLEDGE_BASE', 'CUSTOM');

-- CreateEnum
CREATE TYPE "AiSyncStatus" AS ENUM ('PENDING', 'SYNCING', 'SYNCED', 'FAILED', 'OUTDATED');

-- CreateEnum
CREATE TYPE "AiIngestionStatus" AS ENUM ('QUEUED', 'PROCESSING', 'COMPLETED', 'FAILED', 'CANCELLED');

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

-- CreateIndex
CREATE INDEX "ai_knowledge_sources_organization_id_source_type_idx" ON "ai_knowledge_sources"("organization_id", "source_type");
CREATE INDEX "ai_knowledge_sources_organization_id_sync_status_idx" ON "ai_knowledge_sources"("organization_id", "sync_status");

-- CreateIndex
CREATE UNIQUE INDEX "ai_document_chunks_knowledge_source_id_chunk_index_key" ON "ai_document_chunks"("knowledge_source_id", "chunk_index");
CREATE INDEX "ai_document_chunks_vector_id_idx" ON "ai_document_chunks"("vector_id");

-- CreateIndex
CREATE INDEX "ai_embeddings_chunk_id_idx" ON "ai_embeddings"("chunk_id");
CREATE INDEX "ai_embeddings_vector_id_idx" ON "ai_embeddings"("vector_id");

-- CreateIndex
CREATE INDEX "ai_ingestion_jobs_organization_id_status_idx" ON "ai_ingestion_jobs"("organization_id", "status");
CREATE INDEX "ai_ingestion_jobs_source_id_idx" ON "ai_ingestion_jobs"("source_id");

-- CreateIndex
CREATE INDEX "ai_semantic_queries_organization_id_user_id_idx" ON "ai_semantic_queries"("organization_id", "user_id");
CREATE INDEX "ai_semantic_queries_created_at_idx" ON "ai_semantic_queries"("created_at");

-- CreateIndex
CREATE INDEX "ai_search_results_query_id_rank_order_idx" ON "ai_search_results"("query_id", "rank_order");
CREATE INDEX "ai_search_results_chunk_id_idx" ON "ai_search_results"("chunk_id");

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
