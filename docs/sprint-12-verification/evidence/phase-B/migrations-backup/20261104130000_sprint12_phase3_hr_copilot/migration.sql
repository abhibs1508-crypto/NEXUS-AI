-- Sprint 12 Phase 3: HR Copilot & Conversation Storage

-- CreateEnum
CREATE TYPE "AiConversationStatus" AS ENUM ('ACTIVE', 'CLOSED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "AiMessageRole" AS ENUM ('SYSTEM', 'USER', 'ASSISTANT');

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

-- CreateIndex
CREATE INDEX "ai_conversations_organization_id_user_id_idx" ON "ai_conversations"("organization_id", "user_id");
CREATE INDEX "ai_conversations_organization_id_status_idx" ON "ai_conversations"("organization_id", "status");

-- CreateIndex
CREATE INDEX "ai_messages_conversation_id_created_at_idx" ON "ai_messages"("conversation_id", "created_at");

-- CreateIndex
CREATE INDEX "ai_prompt_executions_organization_id_prompt_template_idx" ON "ai_prompt_executions"("organization_id", "prompt_template");
CREATE INDEX "ai_prompt_executions_organization_id_created_at_idx" ON "ai_prompt_executions"("organization_id", "created_at");

-- CreateIndex
CREATE INDEX "ai_copilot_feedbacks_message_id_idx" ON "ai_copilot_feedbacks"("message_id");
CREATE INDEX "ai_copilot_feedbacks_user_id_idx" ON "ai_copilot_feedbacks"("user_id");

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
