-- CreateEnum
CREATE TYPE "AllocationType" AS ENUM ('BILLABLE', 'NON_BILLABLE', 'BENCH');

-- CreateEnum
CREATE TYPE "AnnouncementPriority" AS ENUM ('LOW', 'NORMAL', 'HIGH', 'CRITICAL');

-- CreateEnum
CREATE TYPE "AnnouncementStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'SCHEDULED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "ApplicationStageType" AS ENUM ('SOURCED', 'APPLIED', 'SCREENING', 'ASSESSMENT', 'INTERVIEW', 'OFFER', 'HIRED', 'REJECTED', 'WITHDRAWN');

-- CreateEnum
CREATE TYPE "ApprovalStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- CreateEnum
CREATE TYPE "AssessmentStatus" AS ENUM ('PENDING', 'IN_PROGRESS', 'COMPLETED', 'EXPIRED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "AssessmentType" AS ENUM ('CODING', 'TECHNICAL_MCQ', 'APTITUDE', 'BEHAVIORAL', 'LANGUAGE');

-- CreateEnum
CREATE TYPE "CandidateSource" AS ENUM ('CAREER_PORTAL', 'LINKEDIN', 'REFERRAL', 'AGENCY', 'INTERNAL', 'DIRECT_SOURCING', 'CAMPUS');

-- CreateEnum
CREATE TYPE "CandidateStatus" AS ENUM ('NEW', 'SCREENING', 'ASSESSMENT', 'INTERVIEWING', 'OFFERED', 'HIRED', 'REJECTED', 'WITHDRAWN');

-- CreateEnum
CREATE TYPE "CareerMoveType" AS ENUM ('PROMOTION', 'LATERAL_TRANSFER', 'DEPARTMENT_CHANGE', 'INTERNATIONAL_RELOCATION');

-- CreateEnum
CREATE TYPE "CertificationIssuer" AS ENUM ('INTERNAL', 'AWS', 'MICROSOFT', 'GOOGLE', 'CISCO', 'COMPTIA', 'OTHER');

-- CreateEnum
CREATE TYPE "CertificationType" AS ENUM ('INTERNAL', 'EXTERNAL', 'COMPLIANCE');

-- CreateEnum
CREATE TYPE "CertificationVerificationStatus" AS ENUM ('PENDING', 'VERIFIED', 'REJECTED');

-- CreateEnum
CREATE TYPE "CommunicationChannel" AS ENUM ('EMAIL', 'SMS', 'WHATSAPP', 'CALL_NOTE');

-- CreateEnum
CREATE TYPE "CommunicationType" AS ENUM ('INTERVIEW_INVITE', 'OFFER_LETTER', 'STATUS_UPDATE', 'ASSESSMENT_INVITE', 'REJECTION_NOTICE', 'GENERAL');

-- CreateEnum
CREATE TYPE "CommunityRole" AS ENUM ('MEMBER', 'MODERATOR', 'ADMIN');

-- CreateEnum
CREATE TYPE "CommunityType" AS ENUM ('INTEREST', 'DEPARTMENT', 'LEADERSHIP', 'PROJECT');

-- CreateEnum
CREATE TYPE "ComplianceType" AS ENUM ('NONE', 'MANDATORY', 'SECURITY_AWARENESS', 'DATA_PRIVACY', 'POSH', 'CODE_OF_CONDUCT', 'POLICY_TRAINING');

-- CreateEnum
CREATE TYPE "ContentProgressStatus" AS ENUM ('NOT_STARTED', 'IN_PROGRESS', 'COMPLETED');

-- CreateEnum
CREATE TYPE "CourseAssessmentQuestionType" AS ENUM ('MULTIPLE_CHOICE', 'MULTIPLE_SELECT', 'TRUE_FALSE', 'ESSAY');

-- CreateEnum
CREATE TYPE "CourseContentType" AS ENUM ('VIDEO', 'DOCUMENT', 'ASSIGNMENT', 'QUIZ', 'URL');

-- CreateEnum
CREATE TYPE "CourseFormat" AS ENUM ('SELF_PACED', 'INSTRUCTOR_LED', 'HYBRID');

-- CreateEnum
CREATE TYPE "CourseLevel" AS ENUM ('BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'EXPERT');

-- CreateEnum
CREATE TYPE "CourseStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "DocumentAccessLevel" AS ENUM ('VIEW', 'DOWNLOAD', 'EDIT', 'ADMIN');

-- CreateEnum
CREATE TYPE "DocumentApprovalStatus" AS ENUM ('DRAFT', 'UNDER_REVIEW', 'PENDING_APPROVAL', 'APPROVED', 'REJECTED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "DocumentClassification" AS ENUM ('PUBLIC', 'INTERNAL', 'CONFIDENTIAL', 'RESTRICTED');

-- CreateEnum
CREATE TYPE "DocumentFileType" AS ENUM ('PDF', 'DOCX', 'XLSX', 'PPTX', 'PNG', 'JPG', 'JPEG', 'ZIP', 'TXT', 'CSV', 'OTHER');

-- CreateEnum
CREATE TYPE "DocumentSignatureStatus" AS ENUM ('PENDING', 'SIGNED', 'REJECTED', 'EXPIRED');

-- CreateEnum
CREATE TYPE "DocumentType" AS ENUM ('EMPLOYEE_DOCUMENT', 'RECRUITMENT_DOCUMENT', 'PAYROLL_DOCUMENT', 'PERFORMANCE_DOCUMENT', 'TRAINING_DOCUMENT', 'CERTIFICATION_DOCUMENT', 'CONTRACT', 'POLICY', 'COMPLIANCE_DOCUMENT', 'LEGAL_DOCUMENT');

-- CreateEnum
CREATE TYPE "EmployeeCertificationStatus" AS ENUM ('ACTIVE', 'EXPIRING_SOON', 'EXPIRED', 'REVOKED');

-- CreateEnum
CREATE TYPE "EnrollmentStatus" AS ENUM ('ENROLLED', 'IN_PROGRESS', 'COMPLETED', 'DROPPED', 'EXPIRED');

-- CreateEnum
CREATE TYPE "EnrollmentType" AS ENUM ('SELF', 'ASSIGNED', 'MANDATORY_COMPLIANCE', 'LEARNING_PATH');

-- CreateEnum
CREATE TYPE "EventRegistrationStatus" AS ENUM ('REGISTERED', 'ATTENDED', 'CANCELLED', 'WAITLISTED');

-- CreateEnum
CREATE TYPE "EventStatus" AS ENUM ('SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "EventType" AS ENUM ('TOWN_HALL', 'WORKSHOP', 'TRAINING', 'CULTURE', 'CELEBRATION', 'HACKATHON');

-- CreateEnum
CREATE TYPE "FeedType" AS ENUM ('PUBLIC', 'DEPARTMENT', 'PRIVATE_GROUP', 'LEADERSHIP');

-- CreateEnum
CREATE TYPE "FeedbackType" AS ENUM ('MANAGER', 'ANONYMOUS', 'UPWARD', 'PEER', 'CULTURE', 'SUGGESTION');

-- CreateEnum
CREATE TYPE "InterviewRecommendation" AS ENUM ('STRONG_HIRE', 'HIRE', 'LEAN_HIRE', 'LEAN_NO_HIRE', 'NO_HIRE', 'STRONG_NO_HIRE');

-- CreateEnum
CREATE TYPE "InterviewRoundType" AS ENUM ('INITIAL_SCREEN', 'TECHNICAL', 'SYSTEM_DESIGN', 'MANAGERIAL', 'CULTURE_FIT', 'EXECUTIVE');

-- CreateEnum
CREATE TYPE "InterviewStatus" AS ENUM ('SCHEDULED', 'RESCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'NO_SHOW');

-- CreateEnum
CREATE TYPE "JobPostingStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'PAUSED', 'CLOSED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "LeadershipParticipantStatus" AS ENUM ('ENROLLED', 'ACTIVE', 'GRADUATED', 'WITHDRAWN');

-- CreateEnum
CREATE TYPE "LeadershipProgramStatus" AS ENUM ('UPCOMING', 'ACTIVE', 'COMPLETED');

-- CreateEnum
CREATE TYPE "LeadershipReadinessLevel" AS ENUM ('NOT_READY', 'DEVELOPING', 'READY_IN_1_YEAR', 'READY_NOW');

-- CreateEnum
CREATE TYPE "LearningPathEnrollmentStatus" AS ENUM ('ENROLLED', 'IN_PROGRESS', 'COMPLETED');

-- CreateEnum
CREATE TYPE "LearningPathStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "OfferApproverRole" AS ENUM ('HIRING_MANAGER', 'DEPARTMENT_HEAD', 'FINANCE_DIRECTOR', 'HR_DIRECTOR', 'VP_TALENT');

-- CreateEnum
CREATE TYPE "OfferStatus" AS ENUM ('DRAFT', 'PENDING_APPROVAL', 'APPROVED', 'EXTENDED', 'ACCEPTED', 'DECLINED', 'RESCINDED', 'EXPIRED');

-- CreateEnum
CREATE TYPE "OnboardingStatus" AS ENUM ('PRE_BOARDING', 'IN_PROGRESS', 'COMPLETED', 'DELAYED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "OnboardingTaskCategory" AS ENUM ('DOCUMENTATION', 'HARDWARE_PROVISIONING', 'SOFTWARE_ACCESS', 'TRAINING_COMPLIANCE', 'TEAM_INTRODUCTION', 'BENEFITS_ENROLLMENT');

-- CreateEnum
CREATE TYPE "OnboardingTaskRole" AS ENUM ('CANDIDATE', 'HR', 'IT_ADMIN', 'HIRING_MANAGER', 'BUDDY');

-- CreateEnum
CREATE TYPE "OnboardingTaskStatus" AS ENUM ('PENDING', 'SUBMITTED', 'IN_REVIEW', 'COMPLETED', 'REJECTED', 'SKIPPED');

-- CreateEnum
CREATE TYPE "ProjectHealth" AS ENUM ('GREEN', 'AMBER', 'RED');

-- CreateEnum
CREATE TYPE "ProjectStatus" AS ENUM ('PLANNED', 'ACTIVE', 'ON_HOLD', 'COMPLETED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "PulseCadence" AS ENUM ('WEEKLY', 'MONTHLY', 'QUARTERLY');

-- CreateEnum
CREATE TYPE "QuestionType" AS ENUM ('SINGLE_CHOICE', 'MULTIPLE_CHOICE', 'CODING_CHALLENGE', 'TEXT_ESSAY');

-- CreateEnum
CREATE TYPE "RecognitionType" AS ENUM ('PEER_TO_PEER', 'MANAGER', 'LEADERSHIP', 'MILESTONE', 'VALUES_BASED');

-- CreateEnum
CREATE TYPE "RecommendationPriority" AS ENUM ('LOW', 'MEDIUM', 'HIGH');

-- CreateEnum
CREATE TYPE "RecommendationReason" AS ENUM ('SKILL_GAP', 'CAREER_PATH', 'COMPLIANCE', 'PEER_TREND', 'LEADERSHIP_PIPELINE');

-- CreateEnum
CREATE TYPE "RecommendationStatus" AS ENUM ('PENDING', 'ACCEPTED', 'DISMISSED', 'ENROLLED');

-- CreateEnum
CREATE TYPE "ReferralBonusStatus" AS ENUM ('ELIGIBLE', 'PENDING_CONFIRMATION', 'APPROVED', 'PAID', 'CANCELLED');

-- CreateEnum
CREATE TYPE "RequisitionStatus" AS ENUM ('DRAFT', 'PENDING_APPROVAL', 'APPROVED', 'REJECTED', 'OPEN', 'ON_HOLD', 'FILLED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "RetentionAction" AS ENUM ('RETAIN', 'LEGAL_HOLD', 'AUTO_ARCHIVE', 'AUTO_PURGE');

-- CreateEnum
CREATE TYPE "RewardRedemptionStatus" AS ENUM ('PENDING', 'APPROVED', 'FULFILLED', 'REJECTED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "RewardType" AS ENUM ('POINTS', 'MERCHANDISE', 'GIFT_CARD', 'TRAINING_CREDIT', 'EXPERIENCE');

-- CreateEnum
CREATE TYPE "SkillGapPriority" AS ENUM ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL');

-- CreateEnum
CREATE TYPE "SkillLevel" AS ENUM ('BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'EXPERT');

-- CreateEnum
CREATE TYPE "SocialReactionType" AS ENUM ('LIKE', 'LOVE', 'CELEBRATE', 'INSIGHTFUL', 'SUPPORT', 'THANK_YOU');

-- CreateEnum
CREATE TYPE "SuccessionReadiness" AS ENUM ('READY_NOW', 'READY_IN_1_YEAR', 'READY_IN_2_YEARS', 'HIGH_POTENTIAL_FUTURE');

-- CreateEnum
CREATE TYPE "SurveyQuestionType" AS ENUM ('SINGLE_CHOICE', 'MULTIPLE_CHOICE', 'RATING_SCALE', 'NPS', 'TEXT_RESPONSE', 'MATRIX');

-- CreateEnum
CREATE TYPE "SurveyStatus" AS ENUM ('DRAFT', 'ACTIVE', 'CLOSED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "SurveyType" AS ENUM ('ENGAGEMENT', 'SATISFACTION', 'EXIT', 'ONBOARDING', 'TRAINING_FEEDBACK', 'CUSTOM');

-- CreateEnum
CREATE TYPE "TaskPriority" AS ENUM ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL');

-- CreateEnum
CREATE TYPE "TaskStatus" AS ENUM ('BACKLOG', 'TODO', 'IN_PROGRESS', 'IN_REVIEW', 'BLOCKED', 'COMPLETED');

-- CreateEnum
CREATE TYPE "TimesheetStatus" AS ENUM ('DRAFT', 'SUBMITTED', 'APPROVED', 'REJECTED');

-- CreateEnum
CREATE TYPE "TrainingAttendanceStatus" AS ENUM ('REGISTERED', 'ATTENDED', 'ABSENT', 'EXCUSED');

-- CreateEnum
CREATE TYPE "TrainingEventStatus" AS ENUM ('SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "TrainingEventType" AS ENUM ('INSTRUCTOR_LED', 'VIRTUAL', 'WORKSHOP');

-- CreateEnum
CREATE TYPE "UserStatus" AS ENUM ('ACTIVE', 'INVITED', 'SUSPENDED', 'DEACTIVATED');

-- CreateEnum
CREATE TYPE "WorkflowApprovalDecision" AS ENUM ('PENDING', 'APPROVED', 'REJECTED', 'DELEGATED', 'ESCALATED', 'ABSTAINED', 'BYPASSED');

-- CreateEnum
CREATE TYPE "WorkflowApprovalMode" AS ENUM ('SINGLE', 'SEQUENTIAL', 'PARALLEL', 'WEIGHTED', 'MAJORITY_VOTE');

-- CreateEnum
CREATE TYPE "WorkflowAuditEventType" AS ENUM ('CREATED', 'SUBMITTED', 'APPROVED', 'REJECTED', 'ESCALATED', 'DELEGATED', 'CANCELLED', 'COMPLETED', 'STEP_STARTED', 'STEP_COMPLETED', 'COMMENT_ADDED', 'CONDITION_EVALUATED', 'SLA_BREACHED');

-- CreateEnum
CREATE TYPE "WorkflowDelegationStatus" AS ENUM ('ACTIVE', 'EXPIRED', 'REVOKED');

-- CreateEnum
CREATE TYPE "WorkflowEscalationStatus" AS ENUM ('PENDING', 'TRIGGERED', 'RESOLVED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "WorkflowEscalationType" AS ENUM ('TIME_BASED', 'ROLE_BASED', 'MANAGER', 'DEPARTMENT_HEAD', 'EXECUTIVE');

-- CreateEnum
CREATE TYPE "WorkflowNotificationType" AS ENUM ('IN_APP', 'EMAIL', 'REMINDER', 'ESCALATION', 'SLA_BREACH', 'APPROVAL_REQUEST');

-- CreateEnum
CREATE TYPE "WorkflowSlaStatus" AS ENUM ('WITHIN_SLA', 'WARNING', 'BREACHED');

-- CreateEnum
CREATE TYPE "WorkflowStatus" AS ENUM ('DRAFT', 'SUBMITTED', 'PENDING', 'IN_REVIEW', 'APPROVED', 'REJECTED', 'CANCELLED', 'ESCALATED', 'COMPLETED');

-- CreateEnum
CREATE TYPE "WorkflowStepStatus" AS ENUM ('PENDING', 'IN_PROGRESS', 'APPROVED', 'REJECTED', 'SKIPPED', 'ESCALATED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "WorkflowStepType" AS ENUM ('APPROVAL', 'NOTIFICATION', 'CONDITION', 'TASK', 'AUTOMATION', 'INTEGRATION');

-- CreateEnum
CREATE TYPE "WorkflowType" AS ENUM ('LEAVE_REQUEST', 'PAYROLL_EXCEPTION', 'SALARY_REVISION', 'LOAN_APPROVAL', 'REIMBURSEMENT_APPROVAL', 'JOB_REQUISITION', 'JOB_OFFER', 'CANDIDATE_CONVERSION', 'TRAINING_REQUEST', 'CERTIFICATION_APPROVAL', 'PROMOTION_REQUEST', 'TRANSFER_REQUEST', 'SUCCESSION_NOMINATION', 'DOCUMENT_APPROVAL', 'POLICY_APPROVAL', 'CONTRACT_APPROVAL', 'CUSTOM');

-- CreateEnum
CREATE TYPE "WorkplaceType" AS ENUM ('ON_SITE', 'REMOTE', 'HYBRID');

-- CreateTable
CREATE TABLE "announcement_attachments" (
    "id" CHAR(36) NOT NULL,
    "announcement_id" CHAR(36) NOT NULL,
    "file_name" VARCHAR(255) NOT NULL,
    "file_url" VARCHAR(500) NOT NULL,
    "file_size" INTEGER NOT NULL,
    "file_type" VARCHAR(100) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "announcement_attachments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "announcement_audiences" (
    "id" CHAR(36) NOT NULL,
    "announcement_id" CHAR(36) NOT NULL,
    "target_type" VARCHAR(50) NOT NULL,
    "target_id" VARCHAR(100),
    "user_id" CHAR(36),
    "read_at" TIMESTAMP(3),
    "acknowledged_at" TIMESTAMP(3),

    CONSTRAINT "announcement_audiences_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "announcements" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "author_id" CHAR(36) NOT NULL,
    "title" VARCHAR(255) NOT NULL,
    "content" TEXT NOT NULL,
    "priority" "AnnouncementPriority" NOT NULL DEFAULT 'NORMAL',
    "status" "AnnouncementStatus" NOT NULL DEFAULT 'DRAFT',
    "is_pinned" BOOLEAN NOT NULL DEFAULT false,
    "requires_acknowledgement" BOOLEAN NOT NULL DEFAULT false,
    "target_scope" VARCHAR(50) NOT NULL DEFAULT 'ALL',
    "scheduled_at" TIMESTAMP(3),
    "published_at" TIMESTAMP(3),
    "expires_at" TIMESTAMP(3),
    "read_count" INTEGER NOT NULL DEFAULT 0,
    "acknowledgement_count" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "announcements_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "application_stages" (
    "id" CHAR(36) NOT NULL,
    "application_id" CHAR(36) NOT NULL,
    "stage_type" "ApplicationStageType" NOT NULL,
    "stage_name" VARCHAR(100) NOT NULL,
    "stage_index" INTEGER NOT NULL,
    "status" VARCHAR(32) NOT NULL DEFAULT 'IN_PROGRESS',
    "notes" TEXT,
    "entered_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completed_at" TIMESTAMP(3),
    "changed_by_id" CHAR(36),

    CONSTRAINT "application_stages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "applications" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "candidate_id" CHAR(36) NOT NULL,
    "requisition_id" CHAR(36) NOT NULL,
    "job_posting_id" CHAR(36),
    "application_number" VARCHAR(50) NOT NULL,
    "current_stage" "ApplicationStageType" NOT NULL DEFAULT 'APPLIED',
    "stage_index" INTEGER NOT NULL DEFAULT 1,
    "rating" DOUBLE PRECISION,
    "rejection_reason" VARCHAR(500),
    "match_score" DOUBLE PRECISION,
    "status" VARCHAR(32) NOT NULL DEFAULT 'ACTIVE',
    "applied_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "last_activity_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "applications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "assessment_attempts" (
    "id" CHAR(36) NOT NULL,
    "assessment_id" CHAR(36) NOT NULL,
    "attempt_number" INTEGER NOT NULL DEFAULT 1,
    "answers" JSONB,
    "code_submissions" JSONB,
    "time_spent_seconds" INTEGER NOT NULL DEFAULT 0,
    "submitted_at" TIMESTAMP(3),

    CONSTRAINT "assessment_attempts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "assessment_questions" (
    "id" CHAR(36) NOT NULL,
    "template_id" CHAR(36) NOT NULL,
    "question_type" "QuestionType" NOT NULL DEFAULT 'MULTIPLE_CHOICE',
    "question_text" TEXT NOT NULL,
    "options" JSONB,
    "correct_answer" TEXT,
    "points" DOUBLE PRECISION NOT NULL DEFAULT 10.0,
    "difficulty" VARCHAR(32) NOT NULL DEFAULT 'MEDIUM',
    "order_index" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "assessment_questions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "assessment_results" (
    "id" CHAR(36) NOT NULL,
    "assessment_id" CHAR(36) NOT NULL,
    "total_questions" INTEGER NOT NULL,
    "correct_answers" INTEGER NOT NULL,
    "score_earned" DOUBLE PRECISION NOT NULL,
    "max_score" DOUBLE PRECISION NOT NULL,
    "percentage" DOUBLE PRECISION NOT NULL,
    "passed" BOOLEAN NOT NULL,
    "breakdown" JSONB,
    "evaluator_notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "assessment_results_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "assessment_templates" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "title" VARCHAR(150) NOT NULL,
    "type" "AssessmentType" NOT NULL DEFAULT 'TECHNICAL_MCQ',
    "duration_minutes" INTEGER NOT NULL DEFAULT 60,
    "passing_score" DOUBLE PRECISION NOT NULL DEFAULT 70.0,
    "description" TEXT,
    "instructions" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "assessment_templates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "assessments" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "application_id" CHAR(36) NOT NULL,
    "template_id" CHAR(36) NOT NULL,
    "assessment_type" "AssessmentType" NOT NULL,
    "status" "AssessmentStatus" NOT NULL DEFAULT 'PENDING',
    "invitation_token" VARCHAR(100) NOT NULL,
    "expires_at" TIMESTAMP(3) NOT NULL,
    "score" DOUBLE PRECISION,
    "percentage" DOUBLE PRECISION,
    "passed" BOOLEAN,
    "feedback" TEXT,
    "started_at" TIMESTAMP(3),
    "completed_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "assessments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "attendance_logs" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "employee_id" CHAR(36) NOT NULL,
    "shift_id" CHAR(36),
    "attendance_date" DATE NOT NULL,
    "check_in_at" TIMESTAMP(3),
    "check_out_at" TIMESTAMP(3),
    "work_minutes" INTEGER NOT NULL DEFAULT 0,
    "overtime_minutes" INTEGER NOT NULL DEFAULT 0,
    "late_minutes" INTEGER NOT NULL DEFAULT 0,
    "status" VARCHAR(32) NOT NULL DEFAULT 'PRESENT',
    "ip_address" VARCHAR(64),
    "notes" VARCHAR(500),
    "regularized" BOOLEAN NOT NULL DEFAULT false,
    "regularized_by" CHAR(36),
    "regularized_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "attendance_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "audit_logs" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36),
    "user_id" CHAR(36),
    "request_id" VARCHAR(64),
    "action" VARCHAR(100) NOT NULL,
    "resource" VARCHAR(100) NOT NULL,
    "resource_id" CHAR(100),
    "old_value_json" JSONB,
    "new_value_json" JSONB,
    "ip_address" VARCHAR(64),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "audit_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "candidate_activities" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "candidate_id" CHAR(36) NOT NULL,
    "action" VARCHAR(100) NOT NULL,
    "actor_id" CHAR(36),
    "actor_name" VARCHAR(150),
    "actor_role" VARCHAR(100),
    "details" VARCHAR(500),
    "metadata" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "candidate_activities_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "candidate_messages" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "candidate_id" CHAR(36) NOT NULL,
    "sender_id" CHAR(36),
    "channel" "CommunicationChannel" NOT NULL DEFAULT 'EMAIL',
    "type" "CommunicationType" NOT NULL DEFAULT 'GENERAL',
    "subject" VARCHAR(255),
    "body" TEXT NOT NULL,
    "status" VARCHAR(32) NOT NULL DEFAULT 'SENT',
    "is_incoming" BOOLEAN NOT NULL DEFAULT false,
    "sent_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "candidate_messages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "candidates" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "first_name" VARCHAR(100) NOT NULL,
    "last_name" VARCHAR(100) NOT NULL,
    "email" VARCHAR(255) NOT NULL,
    "phone" VARCHAR(50),
    "headline" VARCHAR(255),
    "summary" TEXT,
    "resume_url" VARCHAR(500),
    "portfolio_url" VARCHAR(500),
    "linkedin_url" VARCHAR(500),
    "github_url" VARCHAR(500),
    "current_company" VARCHAR(150),
    "current_title" VARCHAR(150),
    "experience_years" DOUBLE PRECISION,
    "skills" JSONB,
    "source" "CandidateSource" NOT NULL DEFAULT 'CAREER_PORTAL',
    "referred_by_id" CHAR(36),
    "status" "CandidateStatus" NOT NULL DEFAULT 'NEW',
    "tags" JSONB,
    "match_score" DOUBLE PRECISION,
    "is_blacklisted" BOOLEAN NOT NULL DEFAULT false,
    "converted_employee_id" CHAR(36),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "candidates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "career_moves" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "employee_id" CHAR(36) NOT NULL,
    "move_type" "CareerMoveType" NOT NULL DEFAULT 'PROMOTION',
    "from_department_id" CHAR(36),
    "to_department_id" CHAR(36) NOT NULL,
    "from_designation_id" CHAR(36),
    "to_designation_id" CHAR(36) NOT NULL,
    "effective_date" TIMESTAMP(3) NOT NULL,
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "career_moves_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "certifications" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "course_id" CHAR(36),
    "name" VARCHAR(150) NOT NULL,
    "code" VARCHAR(32) NOT NULL,
    "description" TEXT,
    "issuer" "CertificationIssuer" NOT NULL DEFAULT 'INTERNAL',
    "type" "CertificationType" NOT NULL DEFAULT 'INTERNAL',
    "validity_months" INTEGER NOT NULL DEFAULT 12,
    "passing_score" DOUBLE PRECISION NOT NULL DEFAULT 75.0,
    "badge_url" VARCHAR(500),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "certifications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "client_contacts" (
    "id" CHAR(36) NOT NULL,
    "client_id" CHAR(36) NOT NULL,
    "name" VARCHAR(150) NOT NULL,
    "email" VARCHAR(255) NOT NULL,
    "phone" VARCHAR(50),
    "designation" VARCHAR(100),
    "is_primary" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "client_contacts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "clients" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "name" VARCHAR(150) NOT NULL,
    "industry" VARCHAR(100),
    "website" VARCHAR(255),
    "contract_value" DOUBLE PRECISION DEFAULT 0,
    "account_manager_id" CHAR(36),
    "status" VARCHAR(32) NOT NULL DEFAULT 'ACTIVE',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "clients_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "communication_logs" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "candidate_id" CHAR(36) NOT NULL,
    "template_id" CHAR(36),
    "channel" "CommunicationChannel" NOT NULL,
    "recipient" VARCHAR(255) NOT NULL,
    "status" VARCHAR(32) NOT NULL DEFAULT 'DELIVERED',
    "external_message_id" VARCHAR(100),
    "metadata" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "communication_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "communication_templates" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "name" VARCHAR(150) NOT NULL,
    "code" VARCHAR(50) NOT NULL,
    "channel" "CommunicationChannel" NOT NULL DEFAULT 'EMAIL',
    "type" "CommunicationType" NOT NULL,
    "subject" VARCHAR(255),
    "body_template" TEXT NOT NULL,
    "variables" JSONB,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "communication_templates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "communities" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "name" VARCHAR(150) NOT NULL,
    "slug" VARCHAR(150) NOT NULL,
    "description" TEXT,
    "community_type" "CommunityType" NOT NULL DEFAULT 'INTEREST',
    "is_private" BOOLEAN NOT NULL DEFAULT false,
    "creator_id" CHAR(36) NOT NULL,
    "member_count" INTEGER NOT NULL DEFAULT 1,
    "post_count" INTEGER NOT NULL DEFAULT 0,
    "avatar_url" VARCHAR(500),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "communities_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "community_comments" (
    "id" CHAR(36) NOT NULL,
    "post_id" CHAR(36) NOT NULL,
    "author_id" CHAR(36) NOT NULL,
    "content" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "community_comments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "community_members" (
    "id" CHAR(36) NOT NULL,
    "community_id" CHAR(36) NOT NULL,
    "user_id" CHAR(36) NOT NULL,
    "role" "CommunityRole" NOT NULL DEFAULT 'MEMBER',
    "joined_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "community_members_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "community_posts" (
    "id" CHAR(36) NOT NULL,
    "community_id" CHAR(36) NOT NULL,
    "author_id" CHAR(36) NOT NULL,
    "title" VARCHAR(255) NOT NULL,
    "content" TEXT NOT NULL,
    "like_count" INTEGER NOT NULL DEFAULT 0,
    "comment_count" INTEGER NOT NULL DEFAULT 0,
    "is_pinned" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "community_posts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "company_events" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "title" VARCHAR(200) NOT NULL,
    "description" TEXT,
    "event_type" "EventType" NOT NULL DEFAULT 'TOWN_HALL',
    "status" "EventStatus" NOT NULL DEFAULT 'SCHEDULED',
    "location" VARCHAR(200),
    "is_virtual" BOOLEAN NOT NULL DEFAULT true,
    "meeting_url" VARCHAR(500),
    "starts_at" TIMESTAMP(3) NOT NULL,
    "ends_at" TIMESTAMP(3) NOT NULL,
    "capacity" INTEGER,
    "registered_count" INTEGER NOT NULL DEFAULT 0,
    "attended_count" INTEGER NOT NULL DEFAULT 0,
    "organizer_id" CHAR(36) NOT NULL,
    "workflow_instance_id" CHAR(36),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "company_events_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "company_feed_posts" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "author_id" CHAR(36) NOT NULL,
    "content" TEXT NOT NULL,
    "feed_type" "FeedType" NOT NULL DEFAULT 'PUBLIC',
    "department_id" CHAR(36),
    "group_id" CHAR(36),
    "is_pinned" BOOLEAN NOT NULL DEFAULT false,
    "like_count" INTEGER NOT NULL DEFAULT 0,
    "comment_count" INTEGER NOT NULL DEFAULT 0,
    "media_urls" JSONB,
    "tags" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "company_feed_posts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "course_assessment_attempts" (
    "id" CHAR(36) NOT NULL,
    "assessment_id" CHAR(36) NOT NULL,
    "enrollment_id" CHAR(36) NOT NULL,
    "employee_id" CHAR(36) NOT NULL,
    "attempt_number" INTEGER NOT NULL DEFAULT 1,
    "score" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    "passed" BOOLEAN NOT NULL DEFAULT false,
    "started_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completed_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "course_assessment_attempts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "course_assessment_questions" (
    "id" CHAR(36) NOT NULL,
    "assessment_id" CHAR(36) NOT NULL,
    "question_text" TEXT NOT NULL,
    "question_type" "CourseAssessmentQuestionType" NOT NULL DEFAULT 'MULTIPLE_CHOICE',
    "points" DOUBLE PRECISION NOT NULL DEFAULT 1.0,
    "options" JSONB,
    "correct_answer" TEXT NOT NULL,
    "explanation" TEXT,
    "order_index" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "course_assessment_questions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "course_assessment_results" (
    "id" CHAR(36) NOT NULL,
    "attempt_id" CHAR(36) NOT NULL,
    "question_id" CHAR(36) NOT NULL,
    "candidate_answer" TEXT NOT NULL,
    "is_correct" BOOLEAN NOT NULL DEFAULT false,
    "points_awarded" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    "comments" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "course_assessment_results_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "course_assessments" (
    "id" CHAR(36) NOT NULL,
    "course_id" CHAR(36) NOT NULL,
    "title" VARCHAR(150) NOT NULL,
    "description" TEXT,
    "passing_score" DOUBLE PRECISION NOT NULL DEFAULT 70.0,
    "duration_minutes" INTEGER NOT NULL DEFAULT 45,
    "max_attempts" INTEGER NOT NULL DEFAULT 3,
    "is_required" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "course_assessments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "course_categories" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "name" VARCHAR(120) NOT NULL,
    "slug" VARCHAR(150) NOT NULL,
    "description" TEXT,
    "parent_category_id" CHAR(36),
    "icon" VARCHAR(100),
    "display_order" INTEGER NOT NULL DEFAULT 0,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "course_categories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "course_contents" (
    "id" CHAR(36) NOT NULL,
    "module_id" CHAR(36) NOT NULL,
    "title" VARCHAR(150) NOT NULL,
    "content_type" "CourseContentType" NOT NULL DEFAULT 'DOCUMENT',
    "content_url" VARCHAR(500),
    "text_body" TEXT,
    "duration_minutes" INTEGER NOT NULL DEFAULT 10,
    "order_index" INTEGER NOT NULL DEFAULT 0,
    "is_mandatory" BOOLEAN NOT NULL DEFAULT true,
    "metadata" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "course_contents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "course_enrollments" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "course_id" CHAR(36) NOT NULL,
    "employee_id" CHAR(36) NOT NULL,
    "enrolled_by" CHAR(36),
    "enrollment_type" "EnrollmentType" NOT NULL DEFAULT 'SELF',
    "status" "EnrollmentStatus" NOT NULL DEFAULT 'ENROLLED',
    "enrolled_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "due_date" TIMESTAMP(3),
    "started_at" TIMESTAMP(3),
    "completed_at" TIMESTAMP(3),
    "progress_percentage" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    "score" DOUBLE PRECISION,
    "certificate_issued" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "course_enrollments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "course_modules" (
    "id" CHAR(36) NOT NULL,
    "course_id" CHAR(36) NOT NULL,
    "title" VARCHAR(150) NOT NULL,
    "description" TEXT,
    "order_index" INTEGER NOT NULL DEFAULT 0,
    "duration_minutes" INTEGER NOT NULL DEFAULT 30,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "course_modules_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "course_progress" (
    "id" CHAR(36) NOT NULL,
    "enrollment_id" CHAR(36) NOT NULL,
    "content_id" CHAR(36) NOT NULL,
    "status" "ContentProgressStatus" NOT NULL DEFAULT 'NOT_STARTED',
    "time_spent_minutes" INTEGER NOT NULL DEFAULT 0,
    "last_accessed_at" TIMESTAMP(3),
    "completed_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "course_progress_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "courses" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "category_id" CHAR(36),
    "title" VARCHAR(200) NOT NULL,
    "code" VARCHAR(32) NOT NULL,
    "description" TEXT,
    "level" "CourseLevel" NOT NULL DEFAULT 'BEGINNER',
    "format" "CourseFormat" NOT NULL DEFAULT 'SELF_PACED',
    "status" "CourseStatus" NOT NULL DEFAULT 'DRAFT',
    "duration_minutes" INTEGER NOT NULL DEFAULT 60,
    "passing_score" DOUBLE PRECISION NOT NULL DEFAULT 70.0,
    "is_mandatory" BOOLEAN NOT NULL DEFAULT false,
    "compliance_type" "ComplianceType" NOT NULL DEFAULT 'NONE',
    "validity_days" INTEGER,
    "thumbnail_url" VARCHAR(500),
    "created_by_employee_id" CHAR(36),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "courses_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "departments" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "parent_department_id" CHAR(36),
    "name" VARCHAR(150) NOT NULL,
    "description" VARCHAR(500),
    "status" VARCHAR(32) NOT NULL DEFAULT 'ACTIVE',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "departments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "designations" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "title" VARCHAR(150) NOT NULL,
    "level" INTEGER NOT NULL DEFAULT 1,
    "description" VARCHAR(500),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "designations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "document_access_logs" (
    "id" CHAR(36) NOT NULL,
    "document_id" CHAR(36) NOT NULL,
    "user_id" CHAR(36),
    "action" VARCHAR(50) NOT NULL,
    "ip_address" VARCHAR(64),
    "user_agent" VARCHAR(255),
    "timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "document_access_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "document_analytics_snapshots" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "snapshot_date" DATE NOT NULL,
    "total_documents" INTEGER NOT NULL DEFAULT 0,
    "total_storage_bytes" BIGINT NOT NULL DEFAULT 0,
    "documents_uploaded_today" INTEGER NOT NULL DEFAULT 0,
    "avg_approval_time_hours" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    "expired_documents_count" INTEGER NOT NULL DEFAULT 0,
    "retention_compliance_rate" DOUBLE PRECISION NOT NULL DEFAULT 100.0,
    "total_searches_count" INTEGER NOT NULL DEFAULT 0,
    "category_breakdown" JSONB,
    "classification_breakdown" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "document_analytics_snapshots_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "document_approvals" (
    "id" CHAR(36) NOT NULL,
    "document_id" CHAR(36) NOT NULL,
    "workflow_step" INTEGER NOT NULL DEFAULT 1,
    "approver_id" CHAR(36) NOT NULL,
    "approver_role" VARCHAR(50),
    "status" "DocumentApprovalStatus" NOT NULL DEFAULT 'PENDING_APPROVAL',
    "comments" TEXT,
    "decision_date" TIMESTAMP(3),
    "due_date" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "document_approvals_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "document_audit_events" (
    "id" CHAR(36) NOT NULL,
    "document_id" CHAR(36) NOT NULL,
    "event_type" VARCHAR(50) NOT NULL,
    "actor_id" CHAR(36) NOT NULL,
    "details_json" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "document_audit_events_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "document_categories" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "name" VARCHAR(150) NOT NULL,
    "code" VARCHAR(50) NOT NULL,
    "description" VARCHAR(500),
    "icon" VARCHAR(100),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "document_categories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "document_comments" (
    "id" CHAR(36) NOT NULL,
    "document_id" CHAR(36) NOT NULL,
    "author_id" CHAR(36) NOT NULL,
    "comment_text" TEXT NOT NULL,
    "version_number" VARCHAR(20),
    "is_resolved" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "document_comments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "document_expiry_rules" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "document_type" "DocumentType" NOT NULL,
    "rule_name" VARCHAR(150) NOT NULL,
    "alert_days" JSONB NOT NULL,
    "escalation_email" VARCHAR(150),
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "document_expiry_rules_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "document_folders" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "parent_folder_id" CHAR(36),
    "name" VARCHAR(150) NOT NULL,
    "path" VARCHAR(500) NOT NULL,
    "color" VARCHAR(20),
    "created_by_id" CHAR(36) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "document_folders_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "document_metadata" (
    "id" CHAR(36) NOT NULL,
    "document_id" CHAR(36) NOT NULL,
    "meta_key" VARCHAR(100) NOT NULL,
    "meta_value" TEXT NOT NULL,
    "value_type" VARCHAR(50) NOT NULL DEFAULT 'STRING',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "document_metadata_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "document_notifications" (
    "id" CHAR(36) NOT NULL,
    "document_id" CHAR(36) NOT NULL,
    "recipient_id" CHAR(36) NOT NULL,
    "notification_type" VARCHAR(50) NOT NULL,
    "days_remaining" INTEGER,
    "message" TEXT NOT NULL,
    "is_read" BOOLEAN NOT NULL DEFAULT false,
    "sent_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "document_notifications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "document_permissions" (
    "id" CHAR(36) NOT NULL,
    "document_id" CHAR(36) NOT NULL,
    "user_id" CHAR(36),
    "role_id" CHAR(36),
    "access_level" "DocumentAccessLevel" NOT NULL DEFAULT 'VIEW',
    "granted_by_id" CHAR(36) NOT NULL,
    "expires_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "document_permissions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "document_retention_events" (
    "id" CHAR(36) NOT NULL,
    "document_id" CHAR(36) NOT NULL,
    "policy_id" CHAR(36),
    "event_type" VARCHAR(50) NOT NULL,
    "performed_by_id" CHAR(36) NOT NULL,
    "reason" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "document_retention_events_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "document_retention_policies" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "name" VARCHAR(150) NOT NULL,
    "document_type" "DocumentType" NOT NULL,
    "retention_years" INTEGER NOT NULL DEFAULT 7,
    "action_on_expiry" "RetentionAction" NOT NULL DEFAULT 'AUTO_ARCHIVE',
    "legal_hold_notice" VARCHAR(255),
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "document_retention_policies_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "document_review_history" (
    "id" CHAR(36) NOT NULL,
    "document_id" CHAR(36) NOT NULL,
    "reviewer_id" CHAR(36) NOT NULL,
    "action" VARCHAR(50) NOT NULL,
    "comments" TEXT,
    "version_number" VARCHAR(20),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "document_review_history_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "document_search_index" (
    "id" CHAR(36) NOT NULL,
    "document_id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "search_vector" TEXT NOT NULL,
    "keywords" JSONB,
    "indexed_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "document_search_index_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "document_shares" (
    "id" CHAR(36) NOT NULL,
    "document_id" CHAR(36) NOT NULL,
    "shared_with_email" VARCHAR(150) NOT NULL,
    "access_level" "DocumentAccessLevel" NOT NULL DEFAULT 'VIEW',
    "share_token" VARCHAR(100) NOT NULL,
    "password_hash" VARCHAR(255),
    "expires_at" TIMESTAMP(3),
    "download_count" INTEGER NOT NULL DEFAULT 0,
    "created_by_id" CHAR(36) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "document_shares_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "document_signatures" (
    "id" CHAR(36) NOT NULL,
    "document_id" CHAR(36) NOT NULL,
    "signer_id" CHAR(36) NOT NULL,
    "signer_email" VARCHAR(150) NOT NULL,
    "signer_name" VARCHAR(150) NOT NULL,
    "signature_hash" VARCHAR(128) NOT NULL,
    "certificate_hash" VARCHAR(128),
    "ip_address" VARCHAR(64),
    "user_agent" VARCHAR(255),
    "status" "DocumentSignatureStatus" NOT NULL DEFAULT 'PENDING',
    "signed_at" TIMESTAMP(3),
    "verification_status" VARCHAR(50) NOT NULL DEFAULT 'VERIFIED',
    "audit_trail_json" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "document_signatures_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "document_tag_mappings" (
    "id" CHAR(36) NOT NULL,
    "document_id" CHAR(36) NOT NULL,
    "tag_id" CHAR(36) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "document_tag_mappings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "document_tags" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "color" VARCHAR(20),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "document_tags_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "document_versions" (
    "id" CHAR(36) NOT NULL,
    "document_id" CHAR(36) NOT NULL,
    "version_number" VARCHAR(20) NOT NULL,
    "is_major" BOOLEAN NOT NULL DEFAULT false,
    "file_url" VARCHAR(500) NOT NULL,
    "file_size" INTEGER NOT NULL DEFAULT 0,
    "checksum_sha256" VARCHAR(64),
    "change_summary" VARCHAR(500),
    "diff_summary" JSONB,
    "created_by_id" CHAR(36) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "document_versions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "documents" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "category_id" CHAR(36),
    "folder_id" CHAR(36),
    "title" VARCHAR(255) NOT NULL,
    "document_number" VARCHAR(100) NOT NULL,
    "document_type" "DocumentType" NOT NULL DEFAULT 'EMPLOYEE_DOCUMENT',
    "classification" "DocumentClassification" NOT NULL DEFAULT 'INTERNAL',
    "status" "DocumentApprovalStatus" NOT NULL DEFAULT 'DRAFT',
    "current_version_number" VARCHAR(20) NOT NULL DEFAULT '1.0',
    "file_type" "DocumentFileType" NOT NULL DEFAULT 'PDF',
    "file_url" VARCHAR(500) NOT NULL,
    "file_size" INTEGER NOT NULL DEFAULT 0,
    "checksum_sha256" VARCHAR(64),
    "mime_type" VARCHAR(100),
    "owner_id" CHAR(36) NOT NULL,
    "employee_id" CHAR(36),
    "candidate_id" CHAR(36),
    "is_encrypted" BOOLEAN NOT NULL DEFAULT false,
    "is_legal_hold" BOOLEAN NOT NULL DEFAULT false,
    "is_archived" BOOLEAN NOT NULL DEFAULT false,
    "is_purged" BOOLEAN NOT NULL DEFAULT false,
    "expiry_date" TIMESTAMP(3),
    "retention_until" TIMESTAMP(3),
    "description" TEXT,
    "metadata_json" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "documents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "employee_assets" (
    "id" CHAR(36) NOT NULL,
    "employee_id" CHAR(36) NOT NULL,
    "asset_name" VARCHAR(150) NOT NULL,
    "asset_serial" VARCHAR(100) NOT NULL,
    "assigned_date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "employee_assets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "employee_certifications" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "employee_id" CHAR(36) NOT NULL,
    "certification_id" CHAR(36) NOT NULL,
    "certificate_number" VARCHAR(64) NOT NULL,
    "issue_date" TIMESTAMP(3) NOT NULL,
    "expiry_date" TIMESTAMP(3),
    "status" "EmployeeCertificationStatus" NOT NULL DEFAULT 'ACTIVE',
    "verification_status" "CertificationVerificationStatus" NOT NULL DEFAULT 'PENDING',
    "verified_by_id" CHAR(36),
    "verified_at" TIMESTAMP(3),
    "credential_url" VARCHAR(500),
    "metadata" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "employee_certifications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "employee_documents" (
    "id" CHAR(36) NOT NULL,
    "employee_id" CHAR(36) NOT NULL,
    "document_type" VARCHAR(100) NOT NULL,
    "file_url" VARCHAR(500) NOT NULL,
    "uploaded_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "employee_documents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "employee_feedbacks" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "sender_id" CHAR(36),
    "recipient_id" CHAR(36),
    "feedback_type" "FeedbackType" NOT NULL DEFAULT 'PEER',
    "category" VARCHAR(100) NOT NULL,
    "content" TEXT NOT NULL,
    "is_anonymous" BOOLEAN NOT NULL DEFAULT false,
    "sentiment_score" DOUBLE PRECISION,
    "status" VARCHAR(50) NOT NULL DEFAULT 'SUBMITTED',
    "action_notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "employee_feedbacks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "employee_kpis" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "employee_id" CHAR(36) NOT NULL,
    "kpi_template_id" CHAR(36) NOT NULL,
    "target_value" DOUBLE PRECISION NOT NULL,
    "actual_value" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "achievement_percentage" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "weight" DOUBLE PRECISION NOT NULL DEFAULT 1,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "employee_kpis_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "employee_loans" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "employee_id" CHAR(36) NOT NULL,
    "title" VARCHAR(150) NOT NULL,
    "principal_amount" DOUBLE PRECISION NOT NULL,
    "interest_percentage" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "monthly_deduction" DOUBLE PRECISION NOT NULL,
    "remaining_amount" DOUBLE PRECISION NOT NULL,
    "start_date" DATE NOT NULL,
    "end_date" DATE,
    "status" VARCHAR(32) NOT NULL DEFAULT 'ACTIVE',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "employee_loans_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "employee_referrals" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "job_posting_id" CHAR(36) NOT NULL,
    "referrer_id" CHAR(36) NOT NULL,
    "candidate_name" VARCHAR(150) NOT NULL,
    "candidate_email" VARCHAR(255) NOT NULL,
    "candidate_phone" VARCHAR(50),
    "relationship" VARCHAR(100),
    "resume_url" VARCHAR(500),
    "notes" TEXT,
    "bonus_amount" DOUBLE PRECISION,
    "bonus_status" "ReferralBonusStatus" NOT NULL DEFAULT 'ELIGIBLE',
    "bonus_paid_at" TIMESTAMP(3),
    "candidate_id" CHAR(36),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "employee_referrals_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "employee_salary" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "employee_id" CHAR(36) NOT NULL,
    "salary_structure_id" CHAR(36) NOT NULL,
    "annual_ctc" DOUBLE PRECISION NOT NULL,
    "monthly_gross" DOUBLE PRECISION NOT NULL,
    "monthly_net_expected" DOUBLE PRECISION NOT NULL,
    "effective_from" DATE NOT NULL,
    "effective_to" DATE,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "employee_salary_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "employee_sentiment_snapshots" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "department_id" CHAR(36),
    "snapshot_date" TIMESTAMP(3) NOT NULL,
    "overall_sentiment_score" DOUBLE PRECISION NOT NULL,
    "pulse_score" DOUBLE PRECISION NOT NULL,
    "survey_score" DOUBLE PRECISION NOT NULL,
    "recognition_score" DOUBLE PRECISION NOT NULL,
    "participation_rate" DOUBLE PRECISION NOT NULL,
    "flight_risk_percentage" DOUBLE PRECISION NOT NULL,
    "sentiment_trend" VARCHAR(50) NOT NULL DEFAULT 'STABLE',
    "themes_json" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "employee_sentiment_snapshots_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "employee_skills" (
    "id" CHAR(36) NOT NULL,
    "employee_id" CHAR(36) NOT NULL,
    "skill_name" VARCHAR(100) NOT NULL,
    "skill_level" "SkillLevel" NOT NULL DEFAULT 'INTERMEDIATE',
    "years_of_experience" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "employee_skills_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "employees" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "user_id" CHAR(36) NOT NULL,
    "employee_code" VARCHAR(32) NOT NULL,
    "department_id" CHAR(36),
    "team_id" CHAR(36),
    "designation_id" CHAR(36),
    "manager_id" CHAR(36),
    "shift_id" CHAR(36),
    "joining_date" TIMESTAMP(3) NOT NULL,
    "employment_type" VARCHAR(50) NOT NULL DEFAULT 'FULL_TIME',
    "status" VARCHAR(32) NOT NULL DEFAULT 'ACTIVE',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "employees_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "engagement_analytics_snapshots" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "period_start" TIMESTAMP(3) NOT NULL,
    "period_end" TIMESTAMP(3) NOT NULL,
    "total_employees" INTEGER NOT NULL,
    "active_employees" INTEGER NOT NULL,
    "overall_engagement_index" DOUBLE PRECISION NOT NULL,
    "enps_score" DOUBLE PRECISION NOT NULL,
    "recognition_count" INTEGER NOT NULL,
    "rewards_redeemed_count" INTEGER NOT NULL,
    "survey_participation_rate" DOUBLE PRECISION NOT NULL,
    "community_active_members" INTEGER NOT NULL,
    "event_attendance_rate" DOUBLE PRECISION NOT NULL,
    "department_rankings_json" JSONB,
    "flight_risk_count" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "engagement_analytics_snapshots_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "engagement_scores" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "user_id" CHAR(36) NOT NULL,
    "overall_score" DOUBLE PRECISION NOT NULL,
    "recognition_score" DOUBLE PRECISION NOT NULL,
    "survey_score" DOUBLE PRECISION NOT NULL,
    "event_score" DOUBLE PRECISION NOT NULL,
    "community_score" DOUBLE PRECISION NOT NULL,
    "learning_score" DOUBLE PRECISION NOT NULL,
    "calculation_date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "engagement_scores_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "event_registrations" (
    "id" CHAR(36) NOT NULL,
    "event_id" CHAR(36) NOT NULL,
    "user_id" CHAR(36) NOT NULL,
    "status" "EventRegistrationStatus" NOT NULL DEFAULT 'REGISTERED',
    "feedback_rating" INTEGER,
    "feedback_comments" TEXT,
    "registered_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "attended_at" TIMESTAMP(3),

    CONSTRAINT "event_registrations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "feed_comments" (
    "id" CHAR(36) NOT NULL,
    "post_id" CHAR(36) NOT NULL,
    "author_id" CHAR(36) NOT NULL,
    "content" TEXT NOT NULL,
    "parent_id" CHAR(36),
    "like_count" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "feed_comments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "feed_mentions" (
    "id" CHAR(36) NOT NULL,
    "post_id" CHAR(36) NOT NULL,
    "mentioned_user_id" CHAR(36) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "feed_mentions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "feed_reactions" (
    "id" CHAR(36) NOT NULL,
    "post_id" CHAR(36),
    "comment_id" CHAR(36),
    "user_id" CHAR(36) NOT NULL,
    "reaction_type" "SocialReactionType" NOT NULL DEFAULT 'LIKE',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "feed_reactions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "feedback_requests" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "review_id" CHAR(36) NOT NULL,
    "employee_id" CHAR(36) NOT NULL,
    "reviewer_id" CHAR(36) NOT NULL,
    "feedback_type" VARCHAR(32) NOT NULL,
    "anonymous" BOOLEAN NOT NULL DEFAULT false,
    "status" VARCHAR(32) NOT NULL DEFAULT 'REQUESTED',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "feedback_requests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "feedback_responses" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "feedback_request_id" CHAR(36) NOT NULL,
    "comments" TEXT NOT NULL,
    "rating" DOUBLE PRECISION NOT NULL,
    "submitted_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "feedback_responses_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "goal_updates" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "goal_id" CHAR(36) NOT NULL,
    "employee_id" CHAR(36) NOT NULL,
    "comment" VARCHAR(500) NOT NULL,
    "progress_percentage" DOUBLE PRECISION NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "goal_updates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "goals" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "employee_id" CHAR(36) NOT NULL,
    "department_id" CHAR(36),
    "team_id" CHAR(36),
    "title" VARCHAR(150) NOT NULL,
    "description" VARCHAR(500),
    "goal_type" VARCHAR(32) NOT NULL DEFAULT 'INDIVIDUAL',
    "target_value" DOUBLE PRECISION NOT NULL,
    "current_value" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "progress_percentage" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "status" VARCHAR(32) NOT NULL DEFAULT 'DRAFT',
    "start_date" DATE NOT NULL,
    "due_date" DATE NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "goals_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "hiring_analytics_snapshots" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "snapshot_date" DATE NOT NULL,
    "total_requisitions" INTEGER NOT NULL DEFAULT 0,
    "open_requisitions" INTEGER NOT NULL DEFAULT 0,
    "total_candidates" INTEGER NOT NULL DEFAULT 0,
    "active_applications" INTEGER NOT NULL DEFAULT 0,
    "interviews_conducted" INTEGER NOT NULL DEFAULT 0,
    "offers_extended" INTEGER NOT NULL DEFAULT 0,
    "offers_accepted" INTEGER NOT NULL DEFAULT 0,
    "hires_completed" INTEGER NOT NULL DEFAULT 0,
    "avg_time_to_fill_days" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "offer_acceptance_rate" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "diversity_ratio" DOUBLE PRECISION DEFAULT 0,
    "source_breakdown" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "hiring_analytics_snapshots_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "holidays" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "name" VARCHAR(150) NOT NULL,
    "date" DATE NOT NULL,
    "holiday_type" VARCHAR(50) NOT NULL DEFAULT 'NATIONAL',
    "is_optional" BOOLEAN NOT NULL DEFAULT false,
    "description" VARCHAR(500),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "holidays_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "internal_applications" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "internal_posting_id" CHAR(36) NOT NULL,
    "employee_id" CHAR(36) NOT NULL,
    "current_manager_approved" BOOLEAN,
    "manager_approval_notes" VARCHAR(500),
    "cover_letter" TEXT,
    "status" VARCHAR(32) NOT NULL DEFAULT 'SUBMITTED',
    "applied_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "internal_applications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "internal_job_postings" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "job_posting_id" CHAR(36) NOT NULL,
    "min_tenure_months" INTEGER NOT NULL DEFAULT 6,
    "min_performance_rating" DOUBLE PRECISION NOT NULL DEFAULT 3.0,
    "requires_manager_approval" BOOLEAN NOT NULL DEFAULT true,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "internal_job_postings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "interview_feedbacks" (
    "id" CHAR(36) NOT NULL,
    "interview_id" CHAR(36) NOT NULL,
    "panel_member_id" CHAR(36) NOT NULL,
    "recommendation" "InterviewRecommendation" NOT NULL DEFAULT 'HIRE',
    "technical_rating" DOUBLE PRECISION NOT NULL,
    "communication_rating" DOUBLE PRECISION NOT NULL,
    "problem_solving_rating" DOUBLE PRECISION NOT NULL,
    "culture_fit_rating" DOUBLE PRECISION NOT NULL,
    "overall_rating" DOUBLE PRECISION NOT NULL,
    "strengths" TEXT,
    "weaknesses" TEXT,
    "comments" TEXT,
    "submitted_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "interview_feedbacks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "interview_panel_members" (
    "id" CHAR(36) NOT NULL,
    "interview_id" CHAR(36) NOT NULL,
    "employee_id" CHAR(36) NOT NULL,
    "is_lead" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "interview_panel_members_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "interview_schedules" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "application_id" CHAR(36) NOT NULL,
    "round_number" INTEGER NOT NULL DEFAULT 1,
    "round_type" "InterviewRoundType" NOT NULL DEFAULT 'TECHNICAL',
    "title" VARCHAR(150) NOT NULL,
    "scheduled_start_time" TIMESTAMP(3) NOT NULL,
    "scheduled_end_time" TIMESTAMP(3) NOT NULL,
    "meeting_link" VARCHAR(500),
    "meeting_location" VARCHAR(200),
    "status" "InterviewStatus" NOT NULL DEFAULT 'SCHEDULED',
    "calendar_event_id" VARCHAR(100),
    "notes" TEXT,
    "completed_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "interview_schedules_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "job_offers" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "application_id" CHAR(36) NOT NULL,
    "offer_number" VARCHAR(50) NOT NULL,
    "base_salary" DOUBLE PRECISION NOT NULL,
    "variable_bonus" DOUBLE PRECISION DEFAULT 0,
    "signing_bonus" DOUBLE PRECISION DEFAULT 0,
    "stock_options" DOUBLE PRECISION DEFAULT 0,
    "total_compensation" DOUBLE PRECISION NOT NULL,
    "currency" VARCHAR(10) NOT NULL DEFAULT 'USD',
    "designation_title" VARCHAR(150) NOT NULL,
    "target_joining_date" TIMESTAMP(3) NOT NULL,
    "expiry_date" TIMESTAMP(3) NOT NULL,
    "status" "OfferStatus" NOT NULL DEFAULT 'DRAFT',
    "offer_letter_url" VARCHAR(500),
    "acceptance_probability" DOUBLE PRECISION,
    "candidate_comments" TEXT,
    "rescind_reason" VARCHAR(500),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "job_offers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "job_postings" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "requisition_id" CHAR(36) NOT NULL,
    "posting_code" VARCHAR(50) NOT NULL,
    "title" VARCHAR(150) NOT NULL,
    "slug" VARCHAR(200) NOT NULL,
    "description" TEXT NOT NULL,
    "requirements" TEXT,
    "benefits" TEXT,
    "location" VARCHAR(150),
    "workplace_type" "WorkplaceType" NOT NULL DEFAULT 'ON_SITE',
    "employment_type" VARCHAR(50) NOT NULL DEFAULT 'FULL_TIME',
    "is_published" BOOLEAN NOT NULL DEFAULT false,
    "is_internal_only" BOOLEAN NOT NULL DEFAULT false,
    "status" "JobPostingStatus" NOT NULL DEFAULT 'DRAFT',
    "published_at" TIMESTAMP(3),
    "expires_at" TIMESTAMP(3),
    "views_count" INTEGER NOT NULL DEFAULT 0,
    "applications_count" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "job_postings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "job_requisitions" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "requisition_number" VARCHAR(50) NOT NULL,
    "title" VARCHAR(150) NOT NULL,
    "department_id" CHAR(36) NOT NULL,
    "designation_id" CHAR(36),
    "hiring_manager_id" CHAR(36) NOT NULL,
    "headcount" INTEGER NOT NULL DEFAULT 1,
    "employment_type" VARCHAR(50) NOT NULL DEFAULT 'FULL_TIME',
    "workplace_type" "WorkplaceType" NOT NULL DEFAULT 'ON_SITE',
    "min_salary" DOUBLE PRECISION,
    "max_salary" DOUBLE PRECISION,
    "currency" VARCHAR(10) NOT NULL DEFAULT 'USD',
    "status" "RequisitionStatus" NOT NULL DEFAULT 'DRAFT',
    "approved_by_id" CHAR(36),
    "approved_at" TIMESTAMP(3),
    "rejection_reason" VARCHAR(500),
    "target_start_date" TIMESTAMP(3),
    "job_description" TEXT,
    "skills_required" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "job_requisitions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "key_results" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "objective_id" CHAR(36) NOT NULL,
    "title" VARCHAR(150) NOT NULL,
    "target_value" DOUBLE PRECISION NOT NULL,
    "current_value" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "progress_percentage" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "status" VARCHAR(32) NOT NULL DEFAULT 'ACTIVE',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "key_results_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "kpi_templates" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "name" VARCHAR(150) NOT NULL,
    "description" VARCHAR(500),
    "unit" VARCHAR(50) NOT NULL,
    "weight" DOUBLE PRECISION NOT NULL DEFAULT 1,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "kpi_templates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "leadership_development_programs" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "title" VARCHAR(150) NOT NULL,
    "description" TEXT,
    "cohort_name" VARCHAR(100) NOT NULL,
    "start_date" TIMESTAMP(3) NOT NULL,
    "end_date" TIMESTAMP(3) NOT NULL,
    "status" "LeadershipProgramStatus" NOT NULL DEFAULT 'UPCOMING',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "leadership_development_programs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "leadership_profiles" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "employee_id" CHAR(36) NOT NULL,
    "target_role" VARCHAR(120) NOT NULL,
    "readiness_score" DOUBLE PRECISION NOT NULL DEFAULT 50.0,
    "readiness_level" "LeadershipReadinessLevel" NOT NULL DEFAULT 'DEVELOPING',
    "mentor_id" CHAR(36),
    "current_program_id" CHAR(36),
    "flight_risk" VARCHAR(32) NOT NULL DEFAULT 'LOW',
    "last_assessed_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "strengths" JSONB,
    "development_areas" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "leadership_profiles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "leadership_program_participants" (
    "id" CHAR(36) NOT NULL,
    "program_id" CHAR(36) NOT NULL,
    "employee_id" CHAR(36) NOT NULL,
    "status" "LeadershipParticipantStatus" NOT NULL DEFAULT 'ENROLLED',
    "capstone_project_score" DOUBLE PRECISION,
    "mentor_feedback" TEXT,
    "graduated_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "leadership_program_participants_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "learning_analytics_snapshots" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "snapshot_date" DATE NOT NULL,
    "total_courses" INTEGER NOT NULL DEFAULT 0,
    "total_enrollments" INTEGER NOT NULL DEFAULT 0,
    "completion_rate" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    "avg_training_hours_per_employee" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    "certification_rate" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    "compliance_rate" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    "skill_growth_index" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    "leadership_readiness_index" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    "department_breakdown" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "learning_analytics_snapshots_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "learning_path_enrollments" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "learning_path_id" CHAR(36) NOT NULL,
    "employee_id" CHAR(36) NOT NULL,
    "status" "LearningPathEnrollmentStatus" NOT NULL DEFAULT 'ENROLLED',
    "progress_percentage" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    "started_at" TIMESTAMP(3),
    "completed_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "learning_path_enrollments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "learning_path_steps" (
    "id" CHAR(36) NOT NULL,
    "learning_path_id" CHAR(36) NOT NULL,
    "course_id" CHAR(36) NOT NULL,
    "step_order" INTEGER NOT NULL DEFAULT 1,
    "is_mandatory" BOOLEAN NOT NULL DEFAULT true,
    "prerequisites" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "learning_path_steps_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "learning_paths" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "title" VARCHAR(200) NOT NULL,
    "slug" VARCHAR(150) NOT NULL,
    "code" VARCHAR(32) NOT NULL,
    "description" TEXT,
    "target_role" VARCHAR(100),
    "department_id" CHAR(36),
    "level" "CourseLevel" NOT NULL DEFAULT 'INTERMEDIATE',
    "status" "LearningPathStatus" NOT NULL DEFAULT 'DRAFT',
    "estimated_hours" INTEGER NOT NULL DEFAULT 40,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "learning_paths_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "learning_recommendations" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "employee_id" CHAR(36) NOT NULL,
    "course_id" CHAR(36),
    "learning_path_id" CHAR(36),
    "reason" "RecommendationReason" NOT NULL DEFAULT 'SKILL_GAP',
    "priority" "RecommendationPriority" NOT NULL DEFAULT 'MEDIUM',
    "status" "RecommendationStatus" NOT NULL DEFAULT 'PENDING',
    "score" DOUBLE PRECISION NOT NULL DEFAULT 0.8,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "learning_recommendations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "leave_balances" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "employee_id" CHAR(36) NOT NULL,
    "leave_type_id" CHAR(36) NOT NULL,
    "year" INTEGER NOT NULL,
    "allocated_days" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "used_days" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "pending_days" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "available_days" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "leave_balances_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "leave_requests" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "employee_id" CHAR(36) NOT NULL,
    "leave_type_id" CHAR(36) NOT NULL,
    "manager_id" CHAR(36),
    "start_date" DATE NOT NULL,
    "end_date" DATE NOT NULL,
    "total_days" DOUBLE PRECISION NOT NULL,
    "reason" VARCHAR(500) NOT NULL,
    "status" VARCHAR(32) NOT NULL DEFAULT 'PENDING',
    "approved_by_id" CHAR(36),
    "review_comment" VARCHAR(500),
    "reviewed_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "leave_requests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "leave_types" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "name" VARCHAR(150) NOT NULL,
    "code" VARCHAR(50) NOT NULL,
    "description" VARCHAR(500),
    "annual_quota" DOUBLE PRECISION NOT NULL DEFAULT 12,
    "is_paid" BOOLEAN NOT NULL DEFAULT true,
    "carry_forward_allowed" BOOLEAN NOT NULL DEFAULT false,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "leave_types_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "manager_reviews" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "review_id" CHAR(36) NOT NULL,
    "manager_id" CHAR(36) NOT NULL,
    "rating" DOUBLE PRECISION NOT NULL,
    "strengths" TEXT NOT NULL,
    "weaknesses" TEXT NOT NULL,
    "recommendations" TEXT NOT NULL,
    "promotion_recommended" BOOLEAN NOT NULL DEFAULT false,
    "submitted_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "manager_reviews_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "objectives" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "employee_id" CHAR(36) NOT NULL,
    "title" VARCHAR(150) NOT NULL,
    "description" VARCHAR(500),
    "quarter" INTEGER NOT NULL,
    "year" INTEGER NOT NULL,
    "status" VARCHAR(32) NOT NULL DEFAULT 'ACTIVE',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "objectives_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "offer_approvals" (
    "id" CHAR(36) NOT NULL,
    "offer_id" CHAR(36) NOT NULL,
    "approver_role" "OfferApproverRole" NOT NULL,
    "approver_id" CHAR(36) NOT NULL,
    "approval_order" INTEGER NOT NULL DEFAULT 1,
    "status" "ApprovalStatus" NOT NULL DEFAULT 'PENDING',
    "comments" VARCHAR(500),
    "action_date" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "offer_approvals_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "onboarding_tasks" (
    "id" CHAR(36) NOT NULL,
    "workflow_id" CHAR(36) NOT NULL,
    "title" VARCHAR(150) NOT NULL,
    "description" TEXT,
    "category" "OnboardingTaskCategory" NOT NULL DEFAULT 'DOCUMENTATION',
    "assigned_role" "OnboardingTaskRole" NOT NULL DEFAULT 'CANDIDATE',
    "assignee_id" CHAR(36),
    "due_date" TIMESTAMP(3) NOT NULL,
    "status" "OnboardingTaskStatus" NOT NULL DEFAULT 'PENDING',
    "requires_document" BOOLEAN NOT NULL DEFAULT false,
    "document_url" VARCHAR(500),
    "verified_by_id" CHAR(36),
    "verified_at" TIMESTAMP(3),
    "order_index" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "onboarding_tasks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "onboarding_workflows" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "candidate_id" CHAR(36),
    "employee_id" CHAR(36),
    "start_date" TIMESTAMP(3) NOT NULL,
    "target_completion_date" TIMESTAMP(3) NOT NULL,
    "actual_completion_date" TIMESTAMP(3),
    "status" "OnboardingStatus" NOT NULL DEFAULT 'PRE_BOARDING',
    "progress_percentage" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "buddy_id" CHAR(36),
    "it_admin_id" CHAR(36),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "onboarding_workflows_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "organization_features" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "feature_key" VARCHAR(100) NOT NULL,
    "is_enabled" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "organization_features_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "organization_settings" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "timezone" VARCHAR(64) NOT NULL DEFAULT 'UTC',
    "date_format" VARCHAR(32) NOT NULL DEFAULT 'YYYY-MM-DD',
    "currency" VARCHAR(10) NOT NULL DEFAULT 'USD',
    "language" VARCHAR(16) NOT NULL DEFAULT 'en',
    "theme" VARCHAR(32) NOT NULL DEFAULT 'light',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "organization_settings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "organizations" (
    "id" CHAR(36) NOT NULL,
    "name" VARCHAR(150) NOT NULL,
    "slug" VARCHAR(150) NOT NULL,
    "domain" VARCHAR(150),
    "industry" VARCHAR(100),
    "size" VARCHAR(50),
    "logo_url" VARCHAR(500),
    "settings" JSONB,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "organizations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payroll_cycles" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "name" VARCHAR(150) NOT NULL,
    "month" INTEGER NOT NULL,
    "year" INTEGER NOT NULL,
    "start_date" DATE NOT NULL,
    "end_date" DATE NOT NULL,
    "status" VARCHAR(32) NOT NULL DEFAULT 'DRAFT',
    "processed_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "payroll_cycles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payroll_runs" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "payroll_cycle_id" CHAR(36) NOT NULL,
    "employee_id" CHAR(36) NOT NULL,
    "attendance_days" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "leave_days" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "paid_days" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "lwp_days" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "gross_salary" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "total_allowances" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "total_bonuses" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "total_deductions" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "net_salary" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "status" VARCHAR(32) NOT NULL DEFAULT 'PROCESSED',
    "processed_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "payroll_runs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payslips" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "payroll_run_id" CHAR(36) NOT NULL,
    "employee_id" CHAR(36) NOT NULL,
    "month" INTEGER NOT NULL,
    "year" INTEGER NOT NULL,
    "pdf_url" VARCHAR(500) NOT NULL,
    "generated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "payslips_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "performance_reviews" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "review_cycle_id" CHAR(36) NOT NULL,
    "employee_id" CHAR(36) NOT NULL,
    "manager_id" CHAR(36) NOT NULL,
    "overall_rating" DOUBLE PRECISION,
    "status" VARCHAR(32) NOT NULL DEFAULT 'PENDING',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "performance_reviews_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "permissions" (
    "id" CHAR(36) NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "module" VARCHAR(50) NOT NULL,
    "action" VARCHAR(50) NOT NULL,
    "description" VARCHAR(500),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "permissions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "project_budgets" (
    "id" CHAR(36) NOT NULL,
    "project_id" CHAR(36) NOT NULL,
    "planned_budget" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "actual_cost" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "forecast_cost" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "remaining_budget" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "burn_rate" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "project_budgets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "project_expenses" (
    "id" CHAR(36) NOT NULL,
    "project_id" CHAR(36) NOT NULL,
    "category" VARCHAR(100) NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "description" TEXT,
    "expense_date" DATE NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "project_expenses_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "project_members" (
    "id" CHAR(36) NOT NULL,
    "project_id" CHAR(36) NOT NULL,
    "employee_id" CHAR(36) NOT NULL,
    "role" VARCHAR(100) NOT NULL,
    "allocation_percentage" DOUBLE PRECISION NOT NULL DEFAULT 100,
    "start_date" DATE NOT NULL,
    "end_date" DATE,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "project_members_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "project_milestones" (
    "id" CHAR(36) NOT NULL,
    "project_id" CHAR(36) NOT NULL,
    "title" VARCHAR(150) NOT NULL,
    "description" TEXT,
    "target_date" DATE NOT NULL,
    "completion_date" DATE,
    "status" VARCHAR(32) NOT NULL DEFAULT 'PENDING',
    "weight" DOUBLE PRECISION NOT NULL DEFAULT 1.0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "project_milestones_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "project_revenue" (
    "id" CHAR(36) NOT NULL,
    "project_id" CHAR(36) NOT NULL,
    "milestone_id" CHAR(36),
    "invoice_amount" DOUBLE PRECISION NOT NULL,
    "received_amount" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "pending_amount" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "invoice_date" DATE NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "project_revenue_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "projects" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "client_id" CHAR(36),
    "name" VARCHAR(150) NOT NULL,
    "code" VARCHAR(50) NOT NULL,
    "description" TEXT,
    "budget" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "start_date" DATE NOT NULL,
    "end_date" DATE NOT NULL,
    "actual_end_date" DATE,
    "project_manager_id" CHAR(36),
    "status" "ProjectStatus" NOT NULL DEFAULT 'PLANNED',
    "health" "ProjectHealth" NOT NULL DEFAULT 'GREEN',
    "completion_percentage" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "projects_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "promotion_recommendations" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "employee_id" CHAR(36) NOT NULL,
    "current_designation_id" CHAR(36) NOT NULL,
    "recommended_designation_id" CHAR(36) NOT NULL,
    "readiness_score" DOUBLE PRECISION NOT NULL,
    "status" VARCHAR(32) NOT NULL DEFAULT 'PENDING',
    "recommended_by" CHAR(36) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "promotion_recommendations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pulse_survey_campaigns" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "title" VARCHAR(200) NOT NULL,
    "cadence" "PulseCadence" NOT NULL DEFAULT 'WEEKLY',
    "question_text" TEXT NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "last_sent_at" TIMESTAMP(3),
    "next_scheduled_at" TIMESTAMP(3),
    "average_score" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    "response_count" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "pulse_survey_campaigns_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pulse_survey_responses" (
    "id" CHAR(36) NOT NULL,
    "campaign_id" CHAR(36) NOT NULL,
    "user_id" CHAR(36),
    "score" INTEGER NOT NULL,
    "comment" TEXT,
    "sentiment" VARCHAR(50),
    "submitted_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pulse_survey_responses_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "recognition_awards" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "giver_id" CHAR(36) NOT NULL,
    "receiver_id" CHAR(36) NOT NULL,
    "category_id" CHAR(36),
    "recognition_type" "RecognitionType" NOT NULL DEFAULT 'PEER_TO_PEER',
    "title" VARCHAR(200) NOT NULL,
    "message" TEXT NOT NULL,
    "points" INTEGER NOT NULL DEFAULT 0,
    "badge_url" VARCHAR(500),
    "is_public" BOOLEAN NOT NULL DEFAULT true,
    "performance_review_id" CHAR(36),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "recognition_awards_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "recognition_categories" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "name" VARCHAR(150) NOT NULL,
    "code" VARCHAR(50) NOT NULL,
    "description" TEXT,
    "default_points" INTEGER NOT NULL DEFAULT 100,
    "badge_icon" VARCHAR(100),
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "recognition_categories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "recognition_nominations" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "nominator_id" CHAR(36) NOT NULL,
    "nominee_id" CHAR(36) NOT NULL,
    "category_id" CHAR(36) NOT NULL,
    "reason" TEXT NOT NULL,
    "status" VARCHAR(50) NOT NULL DEFAULT 'PENDING',
    "reviewed_by_id" CHAR(36),
    "reviewed_at" TIMESTAMP(3),
    "review_notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "recognition_nominations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "recruiter_metrics" (
    "id" CHAR(36) NOT NULL,
    "recruiter_id" CHAR(36) NOT NULL,
    "period" VARCHAR(20) NOT NULL,
    "positions_managed" INTEGER NOT NULL DEFAULT 0,
    "candidates_reviewed" INTEGER NOT NULL DEFAULT 0,
    "interviews_scheduled" INTEGER NOT NULL DEFAULT 0,
    "offers_released" INTEGER NOT NULL DEFAULT 0,
    "hires_completed" INTEGER NOT NULL DEFAULT 0,
    "time_to_hire_days" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "offer_acceptance_rate" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "recruiter_metrics_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "recruiters" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "employee_id" CHAR(36) NOT NULL,
    "title" VARCHAR(100) NOT NULL DEFAULT 'Talent Acquisition Specialist',
    "assigned_requisitions" INTEGER NOT NULL DEFAULT 0,
    "active_candidates" INTEGER NOT NULL DEFAULT 0,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "recruiters_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reimbursements" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "employee_id" CHAR(36) NOT NULL,
    "title" VARCHAR(150) NOT NULL,
    "category" VARCHAR(100) NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "receipt_url" VARCHAR(500),
    "reason" VARCHAR(500),
    "status" VARCHAR(32) NOT NULL DEFAULT 'PENDING',
    "approved_by_id" CHAR(36),
    "review_comment" VARCHAR(500),
    "reviewed_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "reimbursements_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "resource_allocations" (
    "id" CHAR(36) NOT NULL,
    "employee_id" CHAR(36) NOT NULL,
    "project_id" CHAR(36) NOT NULL,
    "allocation_percentage" DOUBLE PRECISION NOT NULL,
    "allocation_type" "AllocationType" NOT NULL DEFAULT 'BILLABLE',
    "start_date" DATE NOT NULL,
    "end_date" DATE,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "resource_allocations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "review_cycles" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "name" VARCHAR(150) NOT NULL,
    "review_type" VARCHAR(32) NOT NULL,
    "start_date" DATE NOT NULL,
    "end_date" DATE NOT NULL,
    "status" VARCHAR(32) NOT NULL DEFAULT 'DRAFT',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "review_cycles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reward_catalogs" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "title" VARCHAR(200) NOT NULL,
    "description" TEXT,
    "reward_type" "RewardType" NOT NULL DEFAULT 'MERCHANDISE',
    "points_cost" INTEGER NOT NULL,
    "stock_quantity" INTEGER NOT NULL DEFAULT 100,
    "image_url" VARCHAR(500),
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "expiry_date" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "reward_catalogs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reward_redemptions" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "catalog_item_id" CHAR(36) NOT NULL,
    "user_id" CHAR(36) NOT NULL,
    "points_spent" INTEGER NOT NULL,
    "status" "RewardRedemptionStatus" NOT NULL DEFAULT 'PENDING',
    "shipping_address" TEXT,
    "voucher_code" VARCHAR(100),
    "fulfilled_at" TIMESTAMP(3),
    "fulfilled_by_id" CHAR(36),
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "reward_redemptions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reward_transactions" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "user_id" CHAR(36) NOT NULL,
    "amount" INTEGER NOT NULL,
    "balance_after" INTEGER NOT NULL,
    "transaction_type" VARCHAR(50) NOT NULL,
    "reference_id" CHAR(36),
    "description" VARCHAR(255) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "reward_transactions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "role_permissions" (
    "id" CHAR(36) NOT NULL,
    "role_id" CHAR(36) NOT NULL,
    "permission_id" CHAR(36) NOT NULL,
    "assigned_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "role_permissions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "roles" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "description" VARCHAR(500),
    "is_system" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "roles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "salary_components" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "name" VARCHAR(150) NOT NULL,
    "code" VARCHAR(50) NOT NULL,
    "component_type" VARCHAR(50) NOT NULL,
    "calculation_type" VARCHAR(50) NOT NULL DEFAULT 'FIXED',
    "is_taxable" BOOLEAN NOT NULL DEFAULT true,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "description" VARCHAR(500),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "salary_components_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "salary_revisions" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "employee_id" CHAR(36) NOT NULL,
    "previous_ctc" DOUBLE PRECISION NOT NULL,
    "new_ctc" DOUBLE PRECISION NOT NULL,
    "effective_date" DATE NOT NULL,
    "reason" VARCHAR(500),
    "approved_by_id" CHAR(36),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "salary_revisions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "salary_structure_items" (
    "id" CHAR(36) NOT NULL,
    "salary_structure_id" CHAR(36) NOT NULL,
    "salary_component_id" CHAR(36) NOT NULL,
    "value" DOUBLE PRECISION NOT NULL,
    "value_type" VARCHAR(50) NOT NULL DEFAULT 'FIXED',
    "display_order" INTEGER NOT NULL DEFAULT 1,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "salary_structure_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "salary_structures" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "name" VARCHAR(150) NOT NULL,
    "description" VARCHAR(500),
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "salary_structures_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "self_assessments" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "review_id" CHAR(36) NOT NULL,
    "employee_id" CHAR(36) NOT NULL,
    "achievements" TEXT NOT NULL,
    "challenges" TEXT NOT NULL,
    "learning" TEXT NOT NULL,
    "improvements" TEXT NOT NULL,
    "future_goals" TEXT NOT NULL,
    "submitted_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "self_assessments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "shifts" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "name" VARCHAR(150) NOT NULL,
    "description" VARCHAR(500),
    "start_time" VARCHAR(16) NOT NULL,
    "end_time" VARCHAR(16) NOT NULL,
    "grace_minutes" INTEGER NOT NULL DEFAULT 15,
    "working_days" JSONB NOT NULL,
    "is_default" BOOLEAN NOT NULL DEFAULT false,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "shifts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "skill_gap_items" (
    "id" CHAR(36) NOT NULL,
    "profile_id" CHAR(36) NOT NULL,
    "skill_name" VARCHAR(100) NOT NULL,
    "current_level" VARCHAR(32) NOT NULL DEFAULT 'BEGINNER',
    "target_level" VARCHAR(32) NOT NULL DEFAULT 'ADVANCED',
    "gap_numeric" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    "priority" "SkillGapPriority" NOT NULL DEFAULT 'MEDIUM',
    "recommended_course_id" CHAR(36),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "skill_gap_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "skill_gap_profiles" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "employee_id" CHAR(36) NOT NULL,
    "designation_id" CHAR(36),
    "assessed_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "overall_gap_score" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    "critical_gaps_count" INTEGER NOT NULL DEFAULT 0,
    "readiness_level" "LeadershipReadinessLevel" NOT NULL DEFAULT 'DEVELOPING',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "skill_gap_profiles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "succession_candidates" (
    "id" CHAR(36) NOT NULL,
    "plan_id" CHAR(36) NOT NULL,
    "employee_id" CHAR(36) NOT NULL,
    "readiness" "SuccessionReadiness" NOT NULL DEFAULT 'READY_IN_1_YEAR',
    "readiness_score" DOUBLE PRECISION NOT NULL DEFAULT 75.0,
    "development_plan" TEXT,
    "nomination_notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "succession_candidates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "succession_plans" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "designation_id" CHAR(36) NOT NULL,
    "current_incumbent_id" CHAR(36),
    "criticality" VARCHAR(32) NOT NULL DEFAULT 'HIGH',
    "risk_of_vacancy" VARCHAR(32) NOT NULL DEFAULT 'MEDIUM',
    "impact_of_vacancy" VARCHAR(32) NOT NULL DEFAULT 'HIGH',
    "emergency_successor_id" CHAR(36),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "succession_plans_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "survey_questions" (
    "id" CHAR(36) NOT NULL,
    "survey_id" CHAR(36) NOT NULL,
    "question_text" TEXT NOT NULL,
    "question_type" "SurveyQuestionType" NOT NULL DEFAULT 'RATING_SCALE',
    "question_order" INTEGER NOT NULL DEFAULT 1,
    "is_required" BOOLEAN NOT NULL DEFAULT true,
    "options_json" JSONB,
    "scale_min" INTEGER,
    "scale_max" INTEGER,

    CONSTRAINT "survey_questions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "survey_response_answers" (
    "id" CHAR(36) NOT NULL,
    "response_id" CHAR(36) NOT NULL,
    "question_id" CHAR(36) NOT NULL,
    "numeric_value" DOUBLE PRECISION,
    "text_value" TEXT,
    "selected_options" JSONB,

    CONSTRAINT "survey_response_answers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "survey_responses" (
    "id" CHAR(36) NOT NULL,
    "survey_id" CHAR(36) NOT NULL,
    "user_id" CHAR(36),
    "department_id" CHAR(36),
    "submitted_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "survey_responses_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "surveys" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "title" VARCHAR(255) NOT NULL,
    "description" TEXT,
    "survey_type" "SurveyType" NOT NULL DEFAULT 'ENGAGEMENT',
    "status" "SurveyStatus" NOT NULL DEFAULT 'DRAFT',
    "is_anonymous" BOOLEAN NOT NULL DEFAULT true,
    "start_date" TIMESTAMP(3),
    "end_date" TIMESTAMP(3),
    "target_department_id" CHAR(36),
    "target_location" VARCHAR(100),
    "response_count" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "surveys_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "talent_pool_members" (
    "id" CHAR(36) NOT NULL,
    "pool_id" CHAR(36) NOT NULL,
    "candidate_id" CHAR(36) NOT NULL,
    "added_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "notes" VARCHAR(500),

    CONSTRAINT "talent_pool_members_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "talent_pools" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "name" VARCHAR(150) NOT NULL,
    "description" VARCHAR(500),
    "tags" JSONB,
    "candidate_count" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "talent_pools_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "talent_profiles" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "employee_id" CHAR(36) NOT NULL,
    "performance_score" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "potential_score" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "talent_category" VARCHAR(50) NOT NULL,
    "attrition_risk" VARCHAR(32) NOT NULL DEFAULT 'LOW',
    "promotion_readiness" VARCHAR(32) NOT NULL DEFAULT 'NOT_READY',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "talent_profiles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "task_attachments" (
    "id" CHAR(36) NOT NULL,
    "task_id" CHAR(36) NOT NULL,
    "file_url" VARCHAR(500) NOT NULL,
    "uploaded_by" CHAR(36) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "task_attachments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "task_comments" (
    "id" CHAR(36) NOT NULL,
    "task_id" CHAR(36) NOT NULL,
    "employee_id" CHAR(36) NOT NULL,
    "comment" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "task_comments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tasks" (
    "id" CHAR(36) NOT NULL,
    "project_id" CHAR(36) NOT NULL,
    "assigned_to" CHAR(36),
    "reporter_id" CHAR(36),
    "parent_task_id" CHAR(36),
    "title" VARCHAR(255) NOT NULL,
    "description" TEXT,
    "priority" "TaskPriority" NOT NULL DEFAULT 'MEDIUM',
    "status" "TaskStatus" NOT NULL DEFAULT 'BACKLOG',
    "start_date" DATE,
    "due_date" DATE,
    "completed_at" TIMESTAMP(3),
    "story_points" INTEGER,
    "estimated_hours" DOUBLE PRECISION,
    "actual_hours" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "tasks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "teams" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "department_id" CHAR(36) NOT NULL,
    "name" VARCHAR(150) NOT NULL,
    "description" VARCHAR(500),
    "team_lead_id" CHAR(36),
    "status" VARCHAR(32) NOT NULL DEFAULT 'ACTIVE',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "teams_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "timesheet_entries" (
    "id" CHAR(36) NOT NULL,
    "timesheet_id" CHAR(36) NOT NULL,
    "project_id" CHAR(36) NOT NULL,
    "task_id" CHAR(36),
    "work_date" DATE NOT NULL,
    "hours_worked" DOUBLE PRECISION NOT NULL,
    "billable_hours" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "description" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "timesheet_entries_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "timesheets" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "employee_id" CHAR(36) NOT NULL,
    "week_start_date" DATE NOT NULL,
    "week_end_date" DATE NOT NULL,
    "status" "TimesheetStatus" NOT NULL DEFAULT 'DRAFT',
    "submitted_at" TIMESTAMP(3),
    "approved_at" TIMESTAMP(3),
    "approved_by" CHAR(36),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "timesheets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "training_attendances" (
    "id" CHAR(36) NOT NULL,
    "training_event_id" CHAR(36) NOT NULL,
    "employee_id" CHAR(36) NOT NULL,
    "status" "TrainingAttendanceStatus" NOT NULL DEFAULT 'REGISTERED',
    "feedback_rating" INTEGER,
    "feedback_notes" TEXT,
    "attended_minutes" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "training_attendances_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "training_events" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "course_id" CHAR(36),
    "title" VARCHAR(200) NOT NULL,
    "description" TEXT,
    "event_type" "TrainingEventType" NOT NULL DEFAULT 'INSTRUCTOR_LED',
    "instructor_id" CHAR(36),
    "instructor_name" VARCHAR(120),
    "location" VARCHAR(200),
    "meeting_url" VARCHAR(500),
    "start_time" TIMESTAMP(3) NOT NULL,
    "end_time" TIMESTAMP(3) NOT NULL,
    "capacity" INTEGER NOT NULL DEFAULT 30,
    "enrolled_count" INTEGER NOT NULL DEFAULT 0,
    "status" "TrainingEventStatus" NOT NULL DEFAULT 'SCHEDULED',
    "is_compliance" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "training_events_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_roles" (
    "id" CHAR(36) NOT NULL,
    "user_id" CHAR(36) NOT NULL,
    "role_id" CHAR(36) NOT NULL,
    "assigned_by" CHAR(36),
    "assigned_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_roles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_sessions" (
    "id" CHAR(36) NOT NULL,
    "user_id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "refresh_token_hash" VARCHAR(255) NOT NULL,
    "token_family" CHAR(36) NOT NULL,
    "user_agent" VARCHAR(500),
    "ip_address" CHAR(64),
    "is_revoked" BOOLEAN NOT NULL DEFAULT false,
    "revoked_at" TIMESTAMP(3),
    "revoked_reason" VARCHAR(255),
    "replaced_by_session_id" CHAR(36),
    "expires_at" TIMESTAMP(3) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "user_sessions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "users" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "email" VARCHAR(255) NOT NULL,
    "password_hash" VARCHAR(255) NOT NULL,
    "first_name" VARCHAR(100) NOT NULL,
    "last_name" VARCHAR(100) NOT NULL,
    "status" "UserStatus" NOT NULL DEFAULT 'ACTIVE',
    "invite_token_hash" VARCHAR(255),
    "invite_expires_at" TIMESTAMP(3),
    "invited_by_id" CHAR(36),
    "password_reset_token_hash" VARCHAR(255),
    "password_reset_expires_at" TIMESTAMP(3),
    "last_login_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "workflow_analytics_snapshots" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "snapshot_date" DATE NOT NULL,
    "total_workflows" INTEGER NOT NULL DEFAULT 0,
    "completed_workflows" INTEGER NOT NULL DEFAULT 0,
    "rejected_workflows" INTEGER NOT NULL DEFAULT 0,
    "escalated_workflows" INTEGER NOT NULL DEFAULT 0,
    "pending_workflows" INTEGER NOT NULL DEFAULT 0,
    "sla_compliance_percent" DOUBLE PRECISION NOT NULL DEFAULT 100.0,
    "avg_cycle_time_hours" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    "median_cycle_time_hours" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    "bottlenecks_json" JSONB,
    "department_breakdown_json" JSONB,
    "type_breakdown_json" JSONB,
    "top_delays_json" JSONB,
    "top_escalations_json" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "workflow_analytics_snapshots_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "workflow_approvals" (
    "id" CHAR(36) NOT NULL,
    "instance_id" CHAR(36) NOT NULL,
    "instance_step_id" CHAR(36) NOT NULL,
    "approver_id" CHAR(36) NOT NULL,
    "approver_role" VARCHAR(100),
    "original_approver_id" CHAR(36),
    "is_delegated" BOOLEAN NOT NULL DEFAULT false,
    "decision" "WorkflowApprovalDecision" NOT NULL DEFAULT 'PENDING',
    "comments" TEXT,
    "weight" DOUBLE PRECISION NOT NULL DEFAULT 1.0,
    "decided_at" TIMESTAMP(3),
    "ip_address" VARCHAR(64),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "workflow_approvals_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "workflow_assignments" (
    "id" CHAR(36) NOT NULL,
    "instance_id" CHAR(36) NOT NULL,
    "instance_step_id" CHAR(36) NOT NULL,
    "assignee_id" CHAR(36) NOT NULL,
    "assignee_role" VARCHAR(100),
    "assignment_type" VARCHAR(50) NOT NULL DEFAULT 'PRIMARY',
    "status" VARCHAR(50) NOT NULL DEFAULT 'ASSIGNED',
    "assigned_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completed_at" TIMESTAMP(3),

    CONSTRAINT "workflow_assignments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "workflow_audit_events" (
    "id" CHAR(36) NOT NULL,
    "instance_id" CHAR(36) NOT NULL,
    "event_type" "WorkflowAuditEventType" NOT NULL,
    "actor_id" CHAR(36) NOT NULL,
    "actor_role" VARCHAR(100),
    "step_order" INTEGER,
    "details_json" JSONB,
    "ip_address" VARCHAR(64),
    "user_agent" VARCHAR(255),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "workflow_audit_events_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "workflow_comments" (
    "id" CHAR(36) NOT NULL,
    "instance_id" CHAR(36) NOT NULL,
    "author_id" CHAR(36) NOT NULL,
    "author_role" VARCHAR(100),
    "comment_text" TEXT NOT NULL,
    "attachments_json" JSONB,
    "mentioned_user_ids" JSONB,
    "is_internal_only" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "workflow_comments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "workflow_conditions" (
    "id" CHAR(36) NOT NULL,
    "step_id" CHAR(36),
    "rule_id" CHAR(36),
    "field" VARCHAR(100) NOT NULL,
    "operator" VARCHAR(50) NOT NULL,
    "value" TEXT NOT NULL,
    "logical_operator" VARCHAR(20) NOT NULL DEFAULT 'AND',
    "next_step_order_on_true" INTEGER,
    "next_step_order_on_false" INTEGER,
    "metadata_json" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "workflow_conditions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "workflow_delegations" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "delegator_id" CHAR(36) NOT NULL,
    "delegate_id" CHAR(36) NOT NULL,
    "workflow_type" "WorkflowType",
    "start_date" TIMESTAMP(3) NOT NULL,
    "end_date" TIMESTAMP(3) NOT NULL,
    "status" "WorkflowDelegationStatus" NOT NULL DEFAULT 'ACTIVE',
    "reason" VARCHAR(500),
    "revoked_at" TIMESTAMP(3),
    "revoked_reason" VARCHAR(500),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "workflow_delegations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "workflow_escalations" (
    "id" CHAR(36) NOT NULL,
    "instance_id" CHAR(36) NOT NULL,
    "instance_step_id" CHAR(36),
    "escalation_type" "WorkflowEscalationType" NOT NULL DEFAULT 'TIME_BASED',
    "status" "WorkflowEscalationStatus" NOT NULL DEFAULT 'PENDING',
    "trigger_after_minutes" INTEGER NOT NULL,
    "escalate_to_role" VARCHAR(100),
    "escalate_to_user_id" CHAR(36),
    "reason" VARCHAR(500) NOT NULL,
    "triggered_at" TIMESTAMP(3),
    "resolved_at" TIMESTAMP(3),
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "workflow_escalations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "workflow_histories" (
    "id" CHAR(36) NOT NULL,
    "instance_id" CHAR(36) NOT NULL,
    "from_status" "WorkflowStatus" NOT NULL,
    "to_status" "WorkflowStatus" NOT NULL,
    "triggered_by" CHAR(36) NOT NULL,
    "action" VARCHAR(100) NOT NULL,
    "comment" TEXT,
    "metadata_json" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "workflow_histories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "workflow_instance_steps" (
    "id" CHAR(36) NOT NULL,
    "instance_id" CHAR(36) NOT NULL,
    "step_id" CHAR(36),
    "step_order" INTEGER NOT NULL,
    "name" VARCHAR(200) NOT NULL,
    "step_type" "WorkflowStepType" NOT NULL DEFAULT 'APPROVAL',
    "approval_mode" "WorkflowApprovalMode" NOT NULL DEFAULT 'SINGLE',
    "status" "WorkflowStepStatus" NOT NULL DEFAULT 'PENDING',
    "started_at" TIMESTAMP(3),
    "completed_at" TIMESTAMP(3),
    "due_at" TIMESTAMP(3),
    "execution_data" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "workflow_instance_steps_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "workflow_instances" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "template_id" CHAR(36) NOT NULL,
    "version_id" CHAR(36) NOT NULL,
    "workflow_number" VARCHAR(100) NOT NULL,
    "title" VARCHAR(255) NOT NULL,
    "workflow_type" "WorkflowType" NOT NULL,
    "status" "WorkflowStatus" NOT NULL DEFAULT 'SUBMITTED',
    "priority" VARCHAR(50) NOT NULL DEFAULT 'MEDIUM',
    "requester_id" CHAR(36) NOT NULL,
    "target_entity" VARCHAR(100) NOT NULL,
    "target_entity_id" VARCHAR(100) NOT NULL,
    "current_step_order" INTEGER NOT NULL DEFAULT 1,
    "payload_json" JSONB,
    "context_data" JSONB,
    "sla_status" "WorkflowSlaStatus" NOT NULL DEFAULT 'WITHIN_SLA',
    "sla_due_at" TIMESTAMP(3),
    "submitted_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completed_at" TIMESTAMP(3),
    "cancelled_at" TIMESTAMP(3),
    "cancelled_reason" VARCHAR(500),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "workflow_instances_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "workflow_notifications" (
    "id" CHAR(36) NOT NULL,
    "instance_id" CHAR(36) NOT NULL,
    "recipient_id" CHAR(36) NOT NULL,
    "notification_type" "WorkflowNotificationType" NOT NULL,
    "title" VARCHAR(255) NOT NULL,
    "message" TEXT NOT NULL,
    "is_read" BOOLEAN NOT NULL DEFAULT false,
    "sent_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "read_at" TIMESTAMP(3),
    "metadata_json" JSONB,

    CONSTRAINT "workflow_notifications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "workflow_queue" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "queue_name" VARCHAR(100) NOT NULL,
    "task_type" VARCHAR(100) NOT NULL,
    "payload_json" JSONB NOT NULL,
    "status" VARCHAR(50) NOT NULL DEFAULT 'PENDING',
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "max_attempts" INTEGER NOT NULL DEFAULT 3,
    "next_run_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "locked_at" TIMESTAMP(3),
    "locked_by" VARCHAR(100),
    "last_error" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "workflow_queue_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "workflow_rules" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "template_id" CHAR(36),
    "name" VARCHAR(200) NOT NULL,
    "description" VARCHAR(500),
    "trigger_event" VARCHAR(100) NOT NULL,
    "condition_expression" TEXT NOT NULL,
    "action_type" VARCHAR(100) NOT NULL,
    "action_payload" JSONB,
    "priority" INTEGER NOT NULL DEFAULT 1,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "workflow_rules_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "workflow_sla_rules" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "template_id" CHAR(36),
    "step_id" CHAR(36),
    "name" VARCHAR(200) NOT NULL,
    "workflow_type" "WorkflowType",
    "priority" VARCHAR(50) NOT NULL DEFAULT 'ALL',
    "max_duration_minutes" INTEGER NOT NULL,
    "warning_threshold_percent" INTEGER NOT NULL DEFAULT 80,
    "breach_action" VARCHAR(100) NOT NULL DEFAULT 'ESCALATE',
    "escalate_to_role" VARCHAR(100),
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "workflow_sla_rules_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "workflow_steps" (
    "id" CHAR(36) NOT NULL,
    "version_id" CHAR(36) NOT NULL,
    "step_order" INTEGER NOT NULL,
    "name" VARCHAR(200) NOT NULL,
    "description" VARCHAR(500),
    "step_type" "WorkflowStepType" NOT NULL DEFAULT 'APPROVAL',
    "approval_mode" "WorkflowApprovalMode" NOT NULL DEFAULT 'SINGLE',
    "approver_role" VARCHAR(100),
    "approver_user_id" CHAR(36),
    "required_approvals" INTEGER NOT NULL DEFAULT 1,
    "weight" DOUBLE PRECISION NOT NULL DEFAULT 1.0,
    "timeout_hours" INTEGER,
    "auto_approve_timeout" BOOLEAN NOT NULL DEFAULT false,
    "allow_delegation" BOOLEAN NOT NULL DEFAULT true,
    "metadata_json" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "workflow_steps_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "workflow_template_versions" (
    "id" CHAR(36) NOT NULL,
    "template_id" CHAR(36) NOT NULL,
    "version_number" INTEGER NOT NULL,
    "is_published" BOOLEAN NOT NULL DEFAULT true,
    "schema_definition" JSONB,
    "change_notes" VARCHAR(500),
    "created_by" CHAR(36),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "workflow_template_versions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "workflow_templates" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "code" VARCHAR(100) NOT NULL,
    "name" VARCHAR(200) NOT NULL,
    "description" TEXT,
    "workflow_type" "WorkflowType" NOT NULL,
    "category" VARCHAR(100),
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "current_version" INTEGER NOT NULL DEFAULT 1,
    "is_default" BOOLEAN NOT NULL DEFAULT false,
    "metadata_json" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "workflow_templates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "workforce_forecasts" (
    "id" CHAR(36) NOT NULL,
    "organization_id" CHAR(36) NOT NULL,
    "forecast_date" DATE NOT NULL,
    "resource_demand" DOUBLE PRECISION NOT NULL,
    "resource_capacity" DOUBLE PRECISION NOT NULL,
    "hiring_gap" DOUBLE PRECISION NOT NULL,
    "forecast_type" VARCHAR(50) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "workforce_forecasts_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "announcement_attachments_announcement_id_idx" ON "announcement_attachments"("announcement_id" ASC);

-- CreateIndex
CREATE INDEX "announcement_audiences_announcement_id_idx" ON "announcement_audiences"("announcement_id" ASC);

-- CreateIndex
CREATE INDEX "announcement_audiences_user_id_idx" ON "announcement_audiences"("user_id" ASC);

-- CreateIndex
CREATE INDEX "announcements_organization_id_published_at_idx" ON "announcements"("organization_id" ASC, "published_at" ASC);

-- CreateIndex
CREATE INDEX "announcements_organization_id_status_idx" ON "announcements"("organization_id" ASC, "status" ASC);

-- CreateIndex
CREATE INDEX "application_stages_application_id_idx" ON "application_stages"("application_id" ASC);

-- CreateIndex
CREATE INDEX "application_stages_stage_type_idx" ON "application_stages"("stage_type" ASC);

-- CreateIndex
CREATE INDEX "applications_candidate_id_idx" ON "applications"("candidate_id" ASC);

-- CreateIndex
CREATE INDEX "applications_current_stage_idx" ON "applications"("current_stage" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "applications_organization_id_application_number_key" ON "applications"("organization_id" ASC, "application_number" ASC);

-- CreateIndex
CREATE INDEX "applications_organization_id_idx" ON "applications"("organization_id" ASC);

-- CreateIndex
CREATE INDEX "applications_requisition_id_idx" ON "applications"("requisition_id" ASC);

-- CreateIndex
CREATE INDEX "assessment_attempts_assessment_id_idx" ON "assessment_attempts"("assessment_id" ASC);

-- CreateIndex
CREATE INDEX "assessment_questions_template_id_idx" ON "assessment_questions"("template_id" ASC);

-- CreateIndex
CREATE INDEX "assessment_results_assessment_id_idx" ON "assessment_results"("assessment_id" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "assessment_results_assessment_id_key" ON "assessment_results"("assessment_id" ASC);

-- CreateIndex
CREATE INDEX "assessment_templates_organization_id_idx" ON "assessment_templates"("organization_id" ASC);

-- CreateIndex
CREATE INDEX "assessment_templates_type_idx" ON "assessment_templates"("type" ASC);

-- CreateIndex
CREATE INDEX "assessments_application_id_idx" ON "assessments"("application_id" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "assessments_invitation_token_key" ON "assessments"("invitation_token" ASC);

-- CreateIndex
CREATE INDEX "assessments_organization_id_idx" ON "assessments"("organization_id" ASC);

-- CreateIndex
CREATE INDEX "assessments_status_idx" ON "assessments"("status" ASC);

-- CreateIndex
CREATE INDEX "assessments_template_id_idx" ON "assessments"("template_id" ASC);

-- CreateIndex
CREATE INDEX "attendance_logs_attendance_date_idx" ON "attendance_logs"("attendance_date" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "attendance_logs_employee_id_attendance_date_key" ON "attendance_logs"("employee_id" ASC, "attendance_date" ASC);

-- CreateIndex
CREATE INDEX "attendance_logs_employee_id_idx" ON "attendance_logs"("employee_id" ASC);

-- CreateIndex
CREATE INDEX "attendance_logs_organization_id_idx" ON "attendance_logs"("organization_id" ASC);

-- CreateIndex
CREATE INDEX "attendance_logs_status_idx" ON "attendance_logs"("status" ASC);

-- CreateIndex
CREATE INDEX "audit_logs_action_idx" ON "audit_logs"("action" ASC);

-- CreateIndex
CREATE INDEX "audit_logs_created_at_idx" ON "audit_logs"("created_at" ASC);

-- CreateIndex
CREATE INDEX "audit_logs_organization_id_idx" ON "audit_logs"("organization_id" ASC);

-- CreateIndex
CREATE INDEX "audit_logs_resource_idx" ON "audit_logs"("resource" ASC);

-- CreateIndex
CREATE INDEX "audit_logs_user_id_idx" ON "audit_logs"("user_id" ASC);

-- CreateIndex
CREATE INDEX "candidate_activities_candidate_id_idx" ON "candidate_activities"("candidate_id" ASC);

-- CreateIndex
CREATE INDEX "candidate_activities_created_at_idx" ON "candidate_activities"("created_at" ASC);

-- CreateIndex
CREATE INDEX "candidate_activities_organization_id_idx" ON "candidate_activities"("organization_id" ASC);

-- CreateIndex
CREATE INDEX "candidate_messages_candidate_id_idx" ON "candidate_messages"("candidate_id" ASC);

-- CreateIndex
CREATE INDEX "candidate_messages_channel_idx" ON "candidate_messages"("channel" ASC);

-- CreateIndex
CREATE INDEX "candidate_messages_organization_id_idx" ON "candidate_messages"("organization_id" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "candidates_converted_employee_id_key" ON "candidates"("converted_employee_id" ASC);

-- CreateIndex
CREATE INDEX "candidates_email_idx" ON "candidates"("email" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "candidates_organization_id_email_key" ON "candidates"("organization_id" ASC, "email" ASC);

-- CreateIndex
CREATE INDEX "candidates_organization_id_idx" ON "candidates"("organization_id" ASC);

-- CreateIndex
CREATE INDEX "candidates_status_idx" ON "candidates"("status" ASC);

-- CreateIndex
CREATE INDEX "career_moves_employee_id_idx" ON "career_moves"("employee_id" ASC);

-- CreateIndex
CREATE INDEX "career_moves_organization_id_idx" ON "career_moves"("organization_id" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "certifications_organization_id_code_key" ON "certifications"("organization_id" ASC, "code" ASC);

-- CreateIndex
CREATE INDEX "certifications_organization_id_idx" ON "certifications"("organization_id" ASC);

-- CreateIndex
CREATE INDEX "client_contacts_client_id_idx" ON "client_contacts"("client_id" ASC);

-- CreateIndex
CREATE INDEX "clients_account_manager_id_idx" ON "clients"("account_manager_id" ASC);

-- CreateIndex
CREATE INDEX "clients_organization_id_idx" ON "clients"("organization_id" ASC);

-- CreateIndex
CREATE INDEX "clients_status_idx" ON "clients"("status" ASC);

-- CreateIndex
CREATE INDEX "communication_logs_candidate_id_idx" ON "communication_logs"("candidate_id" ASC);

-- CreateIndex
CREATE INDEX "communication_logs_channel_idx" ON "communication_logs"("channel" ASC);

-- CreateIndex
CREATE INDEX "communication_logs_organization_id_idx" ON "communication_logs"("organization_id" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "communication_templates_organization_id_code_key" ON "communication_templates"("organization_id" ASC, "code" ASC);

-- CreateIndex
CREATE INDEX "communication_templates_organization_id_idx" ON "communication_templates"("organization_id" ASC);

-- CreateIndex
CREATE INDEX "communities_organization_id_community_type_idx" ON "communities"("organization_id" ASC, "community_type" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "communities_organization_id_slug_key" ON "communities"("organization_id" ASC, "slug" ASC);

-- CreateIndex
CREATE INDEX "community_comments_author_id_idx" ON "community_comments"("author_id" ASC);

-- CreateIndex
CREATE INDEX "community_comments_post_id_idx" ON "community_comments"("post_id" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "community_members_community_id_user_id_key" ON "community_members"("community_id" ASC, "user_id" ASC);

-- CreateIndex
CREATE INDEX "community_members_user_id_idx" ON "community_members"("user_id" ASC);

-- CreateIndex
CREATE INDEX "community_posts_author_id_idx" ON "community_posts"("author_id" ASC);

-- CreateIndex
CREATE INDEX "community_posts_community_id_idx" ON "community_posts"("community_id" ASC);

-- CreateIndex
CREATE INDEX "company_events_event_type_idx" ON "company_events"("event_type" ASC);

-- CreateIndex
CREATE INDEX "company_events_organization_id_starts_at_idx" ON "company_events"("organization_id" ASC, "starts_at" ASC);

-- CreateIndex
CREATE INDEX "company_feed_posts_author_id_idx" ON "company_feed_posts"("author_id" ASC);

-- CreateIndex
CREATE INDEX "company_feed_posts_created_at_idx" ON "company_feed_posts"("created_at" ASC);

-- CreateIndex
CREATE INDEX "company_feed_posts_organization_id_feed_type_idx" ON "company_feed_posts"("organization_id" ASC, "feed_type" ASC);

-- CreateIndex
CREATE INDEX "course_assessment_attempts_assessment_id_idx" ON "course_assessment_attempts"("assessment_id" ASC);

-- CreateIndex
CREATE INDEX "course_assessment_attempts_employee_id_idx" ON "course_assessment_attempts"("employee_id" ASC);

-- CreateIndex
CREATE INDEX "course_assessment_attempts_enrollment_id_idx" ON "course_assessment_attempts"("enrollment_id" ASC);

-- CreateIndex
CREATE INDEX "course_assessment_questions_assessment_id_idx" ON "course_assessment_questions"("assessment_id" ASC);

-- CreateIndex
CREATE INDEX "course_assessment_results_attempt_id_idx" ON "course_assessment_results"("attempt_id" ASC);

-- CreateIndex
CREATE INDEX "course_assessment_results_question_id_idx" ON "course_assessment_results"("question_id" ASC);

-- CreateIndex
CREATE INDEX "course_assessments_course_id_idx" ON "course_assessments"("course_id" ASC);

-- CreateIndex
CREATE INDEX "course_categories_organization_id_idx" ON "course_categories"("organization_id" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "course_categories_organization_id_slug_key" ON "course_categories"("organization_id" ASC, "slug" ASC);

-- CreateIndex
CREATE INDEX "course_contents_module_id_idx" ON "course_contents"("module_id" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "course_enrollments_course_id_employee_id_key" ON "course_enrollments"("course_id" ASC, "employee_id" ASC);

-- CreateIndex
CREATE INDEX "course_enrollments_employee_id_idx" ON "course_enrollments"("employee_id" ASC);

-- CreateIndex
CREATE INDEX "course_enrollments_organization_id_idx" ON "course_enrollments"("organization_id" ASC);

-- CreateIndex
CREATE INDEX "course_enrollments_status_idx" ON "course_enrollments"("status" ASC);

-- CreateIndex
CREATE INDEX "course_modules_course_id_idx" ON "course_modules"("course_id" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "course_progress_enrollment_id_content_id_key" ON "course_progress"("enrollment_id" ASC, "content_id" ASC);

-- CreateIndex
CREATE INDEX "course_progress_enrollment_id_idx" ON "course_progress"("enrollment_id" ASC);

-- CreateIndex
CREATE INDEX "courses_category_id_idx" ON "courses"("category_id" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "courses_organization_id_code_key" ON "courses"("organization_id" ASC, "code" ASC);

-- CreateIndex
CREATE INDEX "courses_organization_id_idx" ON "courses"("organization_id" ASC);

-- CreateIndex
CREATE INDEX "courses_status_idx" ON "courses"("status" ASC);

-- CreateIndex
CREATE INDEX "departments_organization_id_idx" ON "departments"("organization_id" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "departments_organization_id_name_key" ON "departments"("organization_id" ASC, "name" ASC);

-- CreateIndex
CREATE INDEX "departments_parent_department_id_idx" ON "departments"("parent_department_id" ASC);

-- CreateIndex
CREATE INDEX "designations_organization_id_idx" ON "designations"("organization_id" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "designations_organization_id_title_key" ON "designations"("organization_id" ASC, "title" ASC);

-- CreateIndex
CREATE INDEX "document_access_logs_action_idx" ON "document_access_logs"("action" ASC);

-- CreateIndex
CREATE INDEX "document_access_logs_document_id_idx" ON "document_access_logs"("document_id" ASC);

-- CreateIndex
CREATE INDEX "document_access_logs_user_id_idx" ON "document_access_logs"("user_id" ASC);

-- CreateIndex
CREATE INDEX "document_analytics_snapshots_organization_id_idx" ON "document_analytics_snapshots"("organization_id" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "document_analytics_snapshots_organization_id_snapshot_date_key" ON "document_analytics_snapshots"("organization_id" ASC, "snapshot_date" ASC);

-- CreateIndex
CREATE INDEX "document_analytics_snapshots_snapshot_date_idx" ON "document_analytics_snapshots"("snapshot_date" ASC);

-- CreateIndex
CREATE INDEX "document_approvals_approver_id_idx" ON "document_approvals"("approver_id" ASC);

-- CreateIndex
CREATE INDEX "document_approvals_document_id_idx" ON "document_approvals"("document_id" ASC);

-- CreateIndex
CREATE INDEX "document_approvals_status_idx" ON "document_approvals"("status" ASC);

-- CreateIndex
CREATE INDEX "document_audit_events_actor_id_idx" ON "document_audit_events"("actor_id" ASC);

-- CreateIndex
CREATE INDEX "document_audit_events_document_id_idx" ON "document_audit_events"("document_id" ASC);

-- CreateIndex
CREATE INDEX "document_audit_events_event_type_idx" ON "document_audit_events"("event_type" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "document_categories_organization_id_code_key" ON "document_categories"("organization_id" ASC, "code" ASC);

-- CreateIndex
CREATE INDEX "document_categories_organization_id_idx" ON "document_categories"("organization_id" ASC);

-- CreateIndex
CREATE INDEX "document_comments_author_id_idx" ON "document_comments"("author_id" ASC);

-- CreateIndex
CREATE INDEX "document_comments_document_id_idx" ON "document_comments"("document_id" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "document_expiry_rules_organization_id_document_type_key" ON "document_expiry_rules"("organization_id" ASC, "document_type" ASC);

-- CreateIndex
CREATE INDEX "document_expiry_rules_organization_id_idx" ON "document_expiry_rules"("organization_id" ASC);

-- CreateIndex
CREATE INDEX "document_folders_organization_id_idx" ON "document_folders"("organization_id" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "document_folders_organization_id_path_key" ON "document_folders"("organization_id" ASC, "path" ASC);

-- CreateIndex
CREATE INDEX "document_folders_parent_folder_id_idx" ON "document_folders"("parent_folder_id" ASC);

-- CreateIndex
CREATE INDEX "document_metadata_document_id_idx" ON "document_metadata"("document_id" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "document_metadata_document_id_meta_key_key" ON "document_metadata"("document_id" ASC, "meta_key" ASC);

-- CreateIndex
CREATE INDEX "document_notifications_document_id_idx" ON "document_notifications"("document_id" ASC);

-- CreateIndex
CREATE INDEX "document_notifications_is_read_idx" ON "document_notifications"("is_read" ASC);

-- CreateIndex
CREATE INDEX "document_notifications_recipient_id_idx" ON "document_notifications"("recipient_id" ASC);

-- CreateIndex
CREATE INDEX "document_permissions_document_id_idx" ON "document_permissions"("document_id" ASC);

-- CreateIndex
CREATE INDEX "document_permissions_role_id_idx" ON "document_permissions"("role_id" ASC);

-- CreateIndex
CREATE INDEX "document_permissions_user_id_idx" ON "document_permissions"("user_id" ASC);

-- CreateIndex
CREATE INDEX "document_retention_events_document_id_idx" ON "document_retention_events"("document_id" ASC);

-- CreateIndex
CREATE INDEX "document_retention_events_policy_id_idx" ON "document_retention_events"("policy_id" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "document_retention_policies_organization_id_document_type_key" ON "document_retention_policies"("organization_id" ASC, "document_type" ASC);

-- CreateIndex
CREATE INDEX "document_retention_policies_organization_id_idx" ON "document_retention_policies"("organization_id" ASC);

-- CreateIndex
CREATE INDEX "document_review_history_document_id_idx" ON "document_review_history"("document_id" ASC);

-- CreateIndex
CREATE INDEX "document_review_history_reviewer_id_idx" ON "document_review_history"("reviewer_id" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "document_search_index_document_id_key" ON "document_search_index"("document_id" ASC);

-- CreateIndex
CREATE INDEX "document_search_index_organization_id_idx" ON "document_search_index"("organization_id" ASC);

-- CreateIndex
CREATE INDEX "document_shares_document_id_idx" ON "document_shares"("document_id" ASC);

-- CreateIndex
CREATE INDEX "document_shares_share_token_idx" ON "document_shares"("share_token" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "document_shares_share_token_key" ON "document_shares"("share_token" ASC);

-- CreateIndex
CREATE INDEX "document_signatures_document_id_idx" ON "document_signatures"("document_id" ASC);

-- CreateIndex
CREATE INDEX "document_signatures_signature_hash_idx" ON "document_signatures"("signature_hash" ASC);

-- CreateIndex
CREATE INDEX "document_signatures_signer_id_idx" ON "document_signatures"("signer_id" ASC);

-- CreateIndex
CREATE INDEX "document_tag_mappings_document_id_idx" ON "document_tag_mappings"("document_id" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "document_tag_mappings_document_id_tag_id_key" ON "document_tag_mappings"("document_id" ASC, "tag_id" ASC);

-- CreateIndex
CREATE INDEX "document_tag_mappings_tag_id_idx" ON "document_tag_mappings"("tag_id" ASC);

-- CreateIndex
CREATE INDEX "document_tags_organization_id_idx" ON "document_tags"("organization_id" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "document_tags_organization_id_name_key" ON "document_tags"("organization_id" ASC, "name" ASC);

-- CreateIndex
CREATE INDEX "document_versions_document_id_idx" ON "document_versions"("document_id" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "document_versions_document_id_version_number_key" ON "document_versions"("document_id" ASC, "version_number" ASC);

-- CreateIndex
CREATE INDEX "documents_candidate_id_idx" ON "documents"("candidate_id" ASC);

-- CreateIndex
CREATE INDEX "documents_category_id_idx" ON "documents"("category_id" ASC);

-- CreateIndex
CREATE INDEX "documents_classification_idx" ON "documents"("classification" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "documents_document_number_key" ON "documents"("document_number" ASC);

-- CreateIndex
CREATE INDEX "documents_document_type_idx" ON "documents"("document_type" ASC);

-- CreateIndex
CREATE INDEX "documents_employee_id_idx" ON "documents"("employee_id" ASC);

-- CreateIndex
CREATE INDEX "documents_expiry_date_idx" ON "documents"("expiry_date" ASC);

-- CreateIndex
CREATE INDEX "documents_folder_id_idx" ON "documents"("folder_id" ASC);

-- CreateIndex
CREATE INDEX "documents_organization_id_idx" ON "documents"("organization_id" ASC);

-- CreateIndex
CREATE INDEX "documents_owner_id_idx" ON "documents"("owner_id" ASC);

-- CreateIndex
CREATE INDEX "documents_retention_until_idx" ON "documents"("retention_until" ASC);

-- CreateIndex
CREATE INDEX "documents_status_idx" ON "documents"("status" ASC);

-- CreateIndex
CREATE INDEX "employee_assets_employee_id_idx" ON "employee_assets"("employee_id" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "employee_certifications_certificate_number_key" ON "employee_certifications"("certificate_number" ASC);

-- CreateIndex
CREATE INDEX "employee_certifications_certification_id_idx" ON "employee_certifications"("certification_id" ASC);

-- CreateIndex
CREATE INDEX "employee_certifications_employee_id_idx" ON "employee_certifications"("employee_id" ASC);

-- CreateIndex
CREATE INDEX "employee_certifications_organization_id_idx" ON "employee_certifications"("organization_id" ASC);

-- CreateIndex
CREATE INDEX "employee_certifications_status_idx" ON "employee_certifications"("status" ASC);

-- CreateIndex
CREATE INDEX "employee_documents_employee_id_idx" ON "employee_documents"("employee_id" ASC);

-- CreateIndex
CREATE INDEX "employee_feedbacks_organization_id_feedback_type_idx" ON "employee_feedbacks"("organization_id" ASC, "feedback_type" ASC);

-- CreateIndex
CREATE INDEX "employee_feedbacks_recipient_id_idx" ON "employee_feedbacks"("recipient_id" ASC);

-- CreateIndex
CREATE INDEX "employee_kpis_employee_id_idx" ON "employee_kpis"("employee_id" ASC);

-- CreateIndex
CREATE INDEX "employee_kpis_kpi_template_id_idx" ON "employee_kpis"("kpi_template_id" ASC);

-- CreateIndex
CREATE INDEX "employee_kpis_organization_id_idx" ON "employee_kpis"("organization_id" ASC);

-- CreateIndex
CREATE INDEX "employee_loans_employee_id_idx" ON "employee_loans"("employee_id" ASC);

-- CreateIndex
CREATE INDEX "employee_loans_organization_id_idx" ON "employee_loans"("organization_id" ASC);

-- CreateIndex
CREATE INDEX "employee_loans_status_idx" ON "employee_loans"("status" ASC);

-- CreateIndex
CREATE INDEX "employee_referrals_job_posting_id_idx" ON "employee_referrals"("job_posting_id" ASC);

-- CreateIndex
CREATE INDEX "employee_referrals_organization_id_idx" ON "employee_referrals"("organization_id" ASC);

-- CreateIndex
CREATE INDEX "employee_referrals_referrer_id_idx" ON "employee_referrals"("referrer_id" ASC);

-- CreateIndex
CREATE INDEX "employee_salary_employee_id_idx" ON "employee_salary"("employee_id" ASC);

-- CreateIndex
CREATE INDEX "employee_salary_is_active_idx" ON "employee_salary"("is_active" ASC);

-- CreateIndex
CREATE INDEX "employee_salary_organization_id_idx" ON "employee_salary"("organization_id" ASC);

-- CreateIndex
CREATE INDEX "employee_salary_salary_structure_id_idx" ON "employee_salary"("salary_structure_id" ASC);

-- CreateIndex
CREATE INDEX "employee_sentiment_snapshots_department_id_idx" ON "employee_sentiment_snapshots"("department_id" ASC);

-- CreateIndex
CREATE INDEX "employee_sentiment_snapshots_organization_id_snapshot_date_idx" ON "employee_sentiment_snapshots"("organization_id" ASC, "snapshot_date" ASC);

-- CreateIndex
CREATE INDEX "employee_skills_employee_id_idx" ON "employee_skills"("employee_id" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "employee_skills_employee_id_skill_name_key" ON "employee_skills"("employee_id" ASC, "skill_name" ASC);

-- CreateIndex
CREATE INDEX "employees_department_id_idx" ON "employees"("department_id" ASC);

-- CreateIndex
CREATE INDEX "employees_designation_id_idx" ON "employees"("designation_id" ASC);

-- CreateIndex
CREATE INDEX "employees_manager_id_idx" ON "employees"("manager_id" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "employees_organization_id_employee_code_key" ON "employees"("organization_id" ASC, "employee_code" ASC);

-- CreateIndex
CREATE INDEX "employees_organization_id_idx" ON "employees"("organization_id" ASC);

-- CreateIndex
CREATE INDEX "employees_shift_id_idx" ON "employees"("shift_id" ASC);

-- CreateIndex
CREATE INDEX "employees_team_id_idx" ON "employees"("team_id" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "employees_user_id_key" ON "employees"("user_id" ASC);

-- CreateIndex
CREATE INDEX "engagement_analytics_snapshots_organization_id_period_start_idx" ON "engagement_analytics_snapshots"("organization_id" ASC, "period_start" ASC, "period_end" ASC);

-- CreateIndex
CREATE INDEX "engagement_scores_calculation_date_idx" ON "engagement_scores"("calculation_date" ASC);

-- CreateIndex
CREATE INDEX "engagement_scores_organization_id_user_id_idx" ON "engagement_scores"("organization_id" ASC, "user_id" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "event_registrations_event_id_user_id_key" ON "event_registrations"("event_id" ASC, "user_id" ASC);

-- CreateIndex
CREATE INDEX "event_registrations_user_id_idx" ON "event_registrations"("user_id" ASC);

-- CreateIndex
CREATE INDEX "feed_comments_author_id_idx" ON "feed_comments"("author_id" ASC);

-- CreateIndex
CREATE INDEX "feed_comments_post_id_idx" ON "feed_comments"("post_id" ASC);

-- CreateIndex
CREATE INDEX "feed_mentions_mentioned_user_id_idx" ON "feed_mentions"("mentioned_user_id" ASC);

-- CreateIndex
CREATE INDEX "feed_mentions_post_id_idx" ON "feed_mentions"("post_id" ASC);

-- CreateIndex
CREATE INDEX "feed_reactions_comment_id_idx" ON "feed_reactions"("comment_id" ASC);

-- CreateIndex
CREATE INDEX "feed_reactions_post_id_idx" ON "feed_reactions"("post_id" ASC);

-- CreateIndex
CREATE INDEX "feed_reactions_user_id_idx" ON "feed_reactions"("user_id" ASC);

-- CreateIndex
CREATE INDEX "feedback_requests_employee_id_idx" ON "feedback_requests"("employee_id" ASC);

-- CreateIndex
CREATE INDEX "feedback_requests_organization_id_idx" ON "feedback_requests"("organization_id" ASC);

-- CreateIndex
CREATE INDEX "feedback_requests_review_id_idx" ON "feedback_requests"("review_id" ASC);

-- CreateIndex
CREATE INDEX "feedback_requests_reviewer_id_idx" ON "feedback_requests"("reviewer_id" ASC);

-- CreateIndex
CREATE INDEX "feedback_requests_status_idx" ON "feedback_requests"("status" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "feedback_responses_feedback_request_id_key" ON "feedback_responses"("feedback_request_id" ASC);

-- CreateIndex
CREATE INDEX "feedback_responses_organization_id_idx" ON "feedback_responses"("organization_id" ASC);

-- CreateIndex
CREATE INDEX "goal_updates_employee_id_idx" ON "goal_updates"("employee_id" ASC);

-- CreateIndex
CREATE INDEX "goal_updates_goal_id_idx" ON "goal_updates"("goal_id" ASC);

-- CreateIndex
CREATE INDEX "goal_updates_organization_id_idx" ON "goal_updates"("organization_id" ASC);

-- CreateIndex
CREATE INDEX "goals_department_id_idx" ON "goals"("department_id" ASC);

-- CreateIndex
CREATE INDEX "goals_employee_id_idx" ON "goals"("employee_id" ASC);

-- CreateIndex
CREATE INDEX "goals_organization_id_idx" ON "goals"("organization_id" ASC);

-- CreateIndex
CREATE INDEX "goals_status_idx" ON "goals"("status" ASC);

-- CreateIndex
CREATE INDEX "goals_team_id_idx" ON "goals"("team_id" ASC);

-- CreateIndex
CREATE INDEX "hiring_analytics_snapshots_organization_id_idx" ON "hiring_analytics_snapshots"("organization_id" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "hiring_analytics_snapshots_organization_id_snapshot_date_key" ON "hiring_analytics_snapshots"("organization_id" ASC, "snapshot_date" ASC);

-- CreateIndex
CREATE INDEX "hiring_analytics_snapshots_snapshot_date_idx" ON "hiring_analytics_snapshots"("snapshot_date" ASC);

-- CreateIndex
CREATE INDEX "holidays_date_idx" ON "holidays"("date" ASC);

-- CreateIndex
CREATE INDEX "holidays_holiday_type_idx" ON "holidays"("holiday_type" ASC);

-- CreateIndex
CREATE INDEX "holidays_organization_id_idx" ON "holidays"("organization_id" ASC);

-- CreateIndex
CREATE INDEX "internal_applications_employee_id_idx" ON "internal_applications"("employee_id" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "internal_applications_internal_posting_id_employee_id_key" ON "internal_applications"("internal_posting_id" ASC, "employee_id" ASC);

-- CreateIndex
CREATE INDEX "internal_applications_internal_posting_id_idx" ON "internal_applications"("internal_posting_id" ASC);

-- CreateIndex
CREATE INDEX "internal_applications_organization_id_idx" ON "internal_applications"("organization_id" ASC);

-- CreateIndex
CREATE INDEX "internal_job_postings_job_posting_id_idx" ON "internal_job_postings"("job_posting_id" ASC);

-- CreateIndex
CREATE INDEX "internal_job_postings_organization_id_idx" ON "internal_job_postings"("organization_id" ASC);

-- CreateIndex
CREATE INDEX "interview_feedbacks_interview_id_idx" ON "interview_feedbacks"("interview_id" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "interview_feedbacks_interview_id_panel_member_id_key" ON "interview_feedbacks"("interview_id" ASC, "panel_member_id" ASC);

-- CreateIndex
CREATE INDEX "interview_feedbacks_panel_member_id_idx" ON "interview_feedbacks"("panel_member_id" ASC);

-- CreateIndex
CREATE INDEX "interview_panel_members_employee_id_idx" ON "interview_panel_members"("employee_id" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "interview_panel_members_interview_id_employee_id_key" ON "interview_panel_members"("interview_id" ASC, "employee_id" ASC);

-- CreateIndex
CREATE INDEX "interview_panel_members_interview_id_idx" ON "interview_panel_members"("interview_id" ASC);

-- CreateIndex
CREATE INDEX "interview_schedules_application_id_idx" ON "interview_schedules"("application_id" ASC);

-- CreateIndex
CREATE INDEX "interview_schedules_organization_id_idx" ON "interview_schedules"("organization_id" ASC);

-- CreateIndex
CREATE INDEX "interview_schedules_status_idx" ON "interview_schedules"("status" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "job_offers_application_id_key" ON "job_offers"("application_id" ASC);

-- CreateIndex
CREATE INDEX "job_offers_organization_id_idx" ON "job_offers"("organization_id" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "job_offers_organization_id_offer_number_key" ON "job_offers"("organization_id" ASC, "offer_number" ASC);

-- CreateIndex
CREATE INDEX "job_offers_status_idx" ON "job_offers"("status" ASC);

-- CreateIndex
CREATE INDEX "job_postings_is_published_idx" ON "job_postings"("is_published" ASC);

-- CreateIndex
CREATE INDEX "job_postings_organization_id_idx" ON "job_postings"("organization_id" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "job_postings_organization_id_posting_code_key" ON "job_postings"("organization_id" ASC, "posting_code" ASC);

-- CreateIndex
CREATE INDEX "job_postings_requisition_id_idx" ON "job_postings"("requisition_id" ASC);

-- CreateIndex
CREATE INDEX "job_postings_status_idx" ON "job_postings"("status" ASC);

-- CreateIndex
CREATE INDEX "job_requisitions_department_id_idx" ON "job_requisitions"("department_id" ASC);

-- CreateIndex
CREATE INDEX "job_requisitions_organization_id_idx" ON "job_requisitions"("organization_id" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "job_requisitions_organization_id_requisition_number_key" ON "job_requisitions"("organization_id" ASC, "requisition_number" ASC);

-- CreateIndex
CREATE INDEX "job_requisitions_status_idx" ON "job_requisitions"("status" ASC);

-- CreateIndex
CREATE INDEX "key_results_objective_id_idx" ON "key_results"("objective_id" ASC);

-- CreateIndex
CREATE INDEX "key_results_organization_id_idx" ON "key_results"("organization_id" ASC);

-- CreateIndex
CREATE INDEX "key_results_status_idx" ON "key_results"("status" ASC);

-- CreateIndex
CREATE INDEX "kpi_templates_organization_id_idx" ON "kpi_templates"("organization_id" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "kpi_templates_organization_id_name_key" ON "kpi_templates"("organization_id" ASC, "name" ASC);

-- CreateIndex
CREATE INDEX "leadership_development_programs_organization_id_idx" ON "leadership_development_programs"("organization_id" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "leadership_profiles_employee_id_key" ON "leadership_profiles"("employee_id" ASC);

-- CreateIndex
CREATE INDEX "leadership_profiles_organization_id_idx" ON "leadership_profiles"("organization_id" ASC);

-- CreateIndex
CREATE INDEX "leadership_profiles_readiness_level_idx" ON "leadership_profiles"("readiness_level" ASC);

-- CreateIndex
CREATE INDEX "leadership_program_participants_employee_id_idx" ON "leadership_program_participants"("employee_id" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "leadership_program_participants_program_id_employee_id_key" ON "leadership_program_participants"("program_id" ASC, "employee_id" ASC);

-- CreateIndex
CREATE INDEX "leadership_program_participants_program_id_idx" ON "leadership_program_participants"("program_id" ASC);

-- CreateIndex
CREATE INDEX "learning_analytics_snapshots_organization_id_idx" ON "learning_analytics_snapshots"("organization_id" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "learning_analytics_snapshots_organization_id_snapshot_date_key" ON "learning_analytics_snapshots"("organization_id" ASC, "snapshot_date" ASC);

-- CreateIndex
CREATE INDEX "learning_analytics_snapshots_snapshot_date_idx" ON "learning_analytics_snapshots"("snapshot_date" ASC);

-- CreateIndex
CREATE INDEX "learning_path_enrollments_employee_id_idx" ON "learning_path_enrollments"("employee_id" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "learning_path_enrollments_learning_path_id_employee_id_key" ON "learning_path_enrollments"("learning_path_id" ASC, "employee_id" ASC);

-- CreateIndex
CREATE INDEX "learning_path_enrollments_organization_id_idx" ON "learning_path_enrollments"("organization_id" ASC);

-- CreateIndex
CREATE INDEX "learning_path_steps_learning_path_id_idx" ON "learning_path_steps"("learning_path_id" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "learning_path_steps_learning_path_id_step_order_key" ON "learning_path_steps"("learning_path_id" ASC, "step_order" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "learning_paths_organization_id_code_key" ON "learning_paths"("organization_id" ASC, "code" ASC);

-- CreateIndex
CREATE INDEX "learning_paths_organization_id_idx" ON "learning_paths"("organization_id" ASC);

-- CreateIndex
CREATE INDEX "learning_recommendations_employee_id_idx" ON "learning_recommendations"("employee_id" ASC);

-- CreateIndex
CREATE INDEX "learning_recommendations_organization_id_idx" ON "learning_recommendations"("organization_id" ASC);

-- CreateIndex
CREATE INDEX "learning_recommendations_status_idx" ON "learning_recommendations"("status" ASC);

-- CreateIndex
CREATE INDEX "leave_balances_employee_id_idx" ON "leave_balances"("employee_id" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "leave_balances_employee_id_leave_type_id_year_key" ON "leave_balances"("employee_id" ASC, "leave_type_id" ASC, "year" ASC);

-- CreateIndex
CREATE INDEX "leave_balances_leave_type_id_idx" ON "leave_balances"("leave_type_id" ASC);

-- CreateIndex
CREATE INDEX "leave_balances_organization_id_idx" ON "leave_balances"("organization_id" ASC);

-- CreateIndex
CREATE INDEX "leave_requests_employee_id_idx" ON "leave_requests"("employee_id" ASC);

-- CreateIndex
CREATE INDEX "leave_requests_manager_id_idx" ON "leave_requests"("manager_id" ASC);

-- CreateIndex
CREATE INDEX "leave_requests_organization_id_idx" ON "leave_requests"("organization_id" ASC);

-- CreateIndex
CREATE INDEX "leave_requests_status_idx" ON "leave_requests"("status" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "leave_types_organization_id_code_key" ON "leave_types"("organization_id" ASC, "code" ASC);

-- CreateIndex
CREATE INDEX "leave_types_organization_id_idx" ON "leave_types"("organization_id" ASC);

-- CreateIndex
CREATE INDEX "manager_reviews_manager_id_idx" ON "manager_reviews"("manager_id" ASC);

-- CreateIndex
CREATE INDEX "manager_reviews_organization_id_idx" ON "manager_reviews"("organization_id" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "manager_reviews_review_id_key" ON "manager_reviews"("review_id" ASC);

-- CreateIndex
CREATE INDEX "objectives_employee_id_idx" ON "objectives"("employee_id" ASC);

-- CreateIndex
CREATE INDEX "objectives_organization_id_idx" ON "objectives"("organization_id" ASC);

-- CreateIndex
CREATE INDEX "objectives_quarter_year_idx" ON "objectives"("quarter" ASC, "year" ASC);

-- CreateIndex
CREATE INDEX "objectives_status_idx" ON "objectives"("status" ASC);

-- CreateIndex
CREATE INDEX "offer_approvals_approver_id_idx" ON "offer_approvals"("approver_id" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "offer_approvals_offer_id_approver_role_key" ON "offer_approvals"("offer_id" ASC, "approver_role" ASC);

-- CreateIndex
CREATE INDEX "offer_approvals_offer_id_idx" ON "offer_approvals"("offer_id" ASC);

-- CreateIndex
CREATE INDEX "onboarding_tasks_assignee_id_idx" ON "onboarding_tasks"("assignee_id" ASC);

-- CreateIndex
CREATE INDEX "onboarding_tasks_status_idx" ON "onboarding_tasks"("status" ASC);

-- CreateIndex
CREATE INDEX "onboarding_tasks_workflow_id_idx" ON "onboarding_tasks"("workflow_id" ASC);

-- CreateIndex
CREATE INDEX "onboarding_workflows_candidate_id_idx" ON "onboarding_workflows"("candidate_id" ASC);

-- CreateIndex
CREATE INDEX "onboarding_workflows_employee_id_idx" ON "onboarding_workflows"("employee_id" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "onboarding_workflows_employee_id_key" ON "onboarding_workflows"("employee_id" ASC);

-- CreateIndex
CREATE INDEX "onboarding_workflows_organization_id_idx" ON "onboarding_workflows"("organization_id" ASC);

-- CreateIndex
CREATE INDEX "onboarding_workflows_status_idx" ON "onboarding_workflows"("status" ASC);

-- CreateIndex
CREATE INDEX "organization_features_feature_key_idx" ON "organization_features"("feature_key" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "organization_features_organization_id_feature_key_key" ON "organization_features"("organization_id" ASC, "feature_key" ASC);

-- CreateIndex
CREATE INDEX "organization_features_organization_id_idx" ON "organization_features"("organization_id" ASC);

-- CreateIndex
CREATE INDEX "organization_settings_organization_id_idx" ON "organization_settings"("organization_id" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "organization_settings_organization_id_key" ON "organization_settings"("organization_id" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "organizations_domain_key" ON "organizations"("domain" ASC);

-- CreateIndex
CREATE INDEX "organizations_slug_idx" ON "organizations"("slug" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "organizations_slug_key" ON "organizations"("slug" ASC);

-- CreateIndex
CREATE INDEX "payroll_cycles_organization_id_idx" ON "payroll_cycles"("organization_id" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "payroll_cycles_organization_id_month_year_key" ON "payroll_cycles"("organization_id" ASC, "month" ASC, "year" ASC);

-- CreateIndex
CREATE INDEX "payroll_cycles_status_idx" ON "payroll_cycles"("status" ASC);

-- CreateIndex
CREATE INDEX "payroll_runs_employee_id_idx" ON "payroll_runs"("employee_id" ASC);

-- CreateIndex
CREATE INDEX "payroll_runs_organization_id_idx" ON "payroll_runs"("organization_id" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "payroll_runs_payroll_cycle_id_employee_id_key" ON "payroll_runs"("payroll_cycle_id" ASC, "employee_id" ASC);

-- CreateIndex
CREATE INDEX "payroll_runs_payroll_cycle_id_idx" ON "payroll_runs"("payroll_cycle_id" ASC);

-- CreateIndex
CREATE INDEX "payslips_employee_id_idx" ON "payslips"("employee_id" ASC);

-- CreateIndex
CREATE INDEX "payslips_month_year_idx" ON "payslips"("month" ASC, "year" ASC);

-- CreateIndex
CREATE INDEX "payslips_organization_id_idx" ON "payslips"("organization_id" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "payslips_payroll_run_id_key" ON "payslips"("payroll_run_id" ASC);

-- CreateIndex
CREATE INDEX "performance_reviews_employee_id_idx" ON "performance_reviews"("employee_id" ASC);

-- CreateIndex
CREATE INDEX "performance_reviews_manager_id_idx" ON "performance_reviews"("manager_id" ASC);

-- CreateIndex
CREATE INDEX "performance_reviews_organization_id_idx" ON "performance_reviews"("organization_id" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "performance_reviews_organization_id_review_cycle_id_employe_key" ON "performance_reviews"("organization_id" ASC, "review_cycle_id" ASC, "employee_id" ASC);

-- CreateIndex
CREATE INDEX "performance_reviews_review_cycle_id_idx" ON "performance_reviews"("review_cycle_id" ASC);

-- CreateIndex
CREATE INDEX "performance_reviews_status_idx" ON "performance_reviews"("status" ASC);

-- CreateIndex
CREATE INDEX "permissions_module_idx" ON "permissions"("module" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "permissions_name_key" ON "permissions"("name" ASC);

-- CreateIndex
CREATE INDEX "project_budgets_project_id_idx" ON "project_budgets"("project_id" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "project_budgets_project_id_key" ON "project_budgets"("project_id" ASC);

-- CreateIndex
CREATE INDEX "project_expenses_category_idx" ON "project_expenses"("category" ASC);

-- CreateIndex
CREATE INDEX "project_expenses_project_id_idx" ON "project_expenses"("project_id" ASC);

-- CreateIndex
CREATE INDEX "project_members_employee_id_idx" ON "project_members"("employee_id" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "project_members_project_id_employee_id_key" ON "project_members"("project_id" ASC, "employee_id" ASC);

-- CreateIndex
CREATE INDEX "project_members_project_id_idx" ON "project_members"("project_id" ASC);

-- CreateIndex
CREATE INDEX "project_milestones_project_id_idx" ON "project_milestones"("project_id" ASC);

-- CreateIndex
CREATE INDEX "project_milestones_status_idx" ON "project_milestones"("status" ASC);

-- CreateIndex
CREATE INDEX "project_revenue_milestone_id_idx" ON "project_revenue"("milestone_id" ASC);

-- CreateIndex
CREATE INDEX "project_revenue_project_id_idx" ON "project_revenue"("project_id" ASC);

-- CreateIndex
CREATE INDEX "projects_client_id_idx" ON "projects"("client_id" ASC);

-- CreateIndex
CREATE INDEX "projects_health_idx" ON "projects"("health" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "projects_organization_id_code_key" ON "projects"("organization_id" ASC, "code" ASC);

-- CreateIndex
CREATE INDEX "projects_organization_id_idx" ON "projects"("organization_id" ASC);

-- CreateIndex
CREATE INDEX "projects_project_manager_id_idx" ON "projects"("project_manager_id" ASC);

-- CreateIndex
CREATE INDEX "projects_status_idx" ON "projects"("status" ASC);

-- CreateIndex
CREATE INDEX "promotion_recommendations_employee_id_idx" ON "promotion_recommendations"("employee_id" ASC);

-- CreateIndex
CREATE INDEX "promotion_recommendations_organization_id_idx" ON "promotion_recommendations"("organization_id" ASC);

-- CreateIndex
CREATE INDEX "promotion_recommendations_status_idx" ON "promotion_recommendations"("status" ASC);

-- CreateIndex
CREATE INDEX "pulse_survey_campaigns_organization_id_is_active_idx" ON "pulse_survey_campaigns"("organization_id" ASC, "is_active" ASC);

-- CreateIndex
CREATE INDEX "pulse_survey_responses_campaign_id_idx" ON "pulse_survey_responses"("campaign_id" ASC);

-- CreateIndex
CREATE INDEX "pulse_survey_responses_user_id_idx" ON "pulse_survey_responses"("user_id" ASC);

-- CreateIndex
CREATE INDEX "recognition_awards_created_at_idx" ON "recognition_awards"("created_at" ASC);

-- CreateIndex
CREATE INDEX "recognition_awards_giver_id_idx" ON "recognition_awards"("giver_id" ASC);

-- CreateIndex
CREATE INDEX "recognition_awards_organization_id_receiver_id_idx" ON "recognition_awards"("organization_id" ASC, "receiver_id" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "recognition_categories_organization_id_code_key" ON "recognition_categories"("organization_id" ASC, "code" ASC);

-- CreateIndex
CREATE INDEX "recognition_nominations_nominee_id_idx" ON "recognition_nominations"("nominee_id" ASC);

-- CreateIndex
CREATE INDEX "recognition_nominations_organization_id_status_idx" ON "recognition_nominations"("organization_id" ASC, "status" ASC);

-- CreateIndex
CREATE INDEX "recruiter_metrics_recruiter_id_idx" ON "recruiter_metrics"("recruiter_id" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "recruiter_metrics_recruiter_id_period_key" ON "recruiter_metrics"("recruiter_id" ASC, "period" ASC);

-- CreateIndex
CREATE INDEX "recruiters_employee_id_idx" ON "recruiters"("employee_id" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "recruiters_employee_id_key" ON "recruiters"("employee_id" ASC);

-- CreateIndex
CREATE INDEX "recruiters_organization_id_idx" ON "recruiters"("organization_id" ASC);

-- CreateIndex
CREATE INDEX "reimbursements_employee_id_idx" ON "reimbursements"("employee_id" ASC);

-- CreateIndex
CREATE INDEX "reimbursements_organization_id_idx" ON "reimbursements"("organization_id" ASC);

-- CreateIndex
CREATE INDEX "reimbursements_status_idx" ON "reimbursements"("status" ASC);

-- CreateIndex
CREATE INDEX "resource_allocations_allocation_type_idx" ON "resource_allocations"("allocation_type" ASC);

-- CreateIndex
CREATE INDEX "resource_allocations_employee_id_idx" ON "resource_allocations"("employee_id" ASC);

-- CreateIndex
CREATE INDEX "resource_allocations_project_id_idx" ON "resource_allocations"("project_id" ASC);

-- CreateIndex
CREATE INDEX "review_cycles_organization_id_idx" ON "review_cycles"("organization_id" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "review_cycles_organization_id_name_key" ON "review_cycles"("organization_id" ASC, "name" ASC);

-- CreateIndex
CREATE INDEX "review_cycles_status_idx" ON "review_cycles"("status" ASC);

-- CreateIndex
CREATE INDEX "reward_catalogs_organization_id_is_active_idx" ON "reward_catalogs"("organization_id" ASC, "is_active" ASC);

-- CreateIndex
CREATE INDEX "reward_redemptions_catalog_item_id_idx" ON "reward_redemptions"("catalog_item_id" ASC);

-- CreateIndex
CREATE INDEX "reward_redemptions_organization_id_user_id_idx" ON "reward_redemptions"("organization_id" ASC, "user_id" ASC);

-- CreateIndex
CREATE INDEX "reward_transactions_organization_id_user_id_idx" ON "reward_transactions"("organization_id" ASC, "user_id" ASC);

-- CreateIndex
CREATE INDEX "role_permissions_permission_id_idx" ON "role_permissions"("permission_id" ASC);

-- CreateIndex
CREATE INDEX "role_permissions_role_id_idx" ON "role_permissions"("role_id" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "role_permissions_role_id_permission_id_key" ON "role_permissions"("role_id" ASC, "permission_id" ASC);

-- CreateIndex
CREATE INDEX "roles_organization_id_idx" ON "roles"("organization_id" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "roles_organization_id_name_key" ON "roles"("organization_id" ASC, "name" ASC);

-- CreateIndex
CREATE INDEX "salary_components_component_type_idx" ON "salary_components"("component_type" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "salary_components_organization_id_code_key" ON "salary_components"("organization_id" ASC, "code" ASC);

-- CreateIndex
CREATE INDEX "salary_components_organization_id_idx" ON "salary_components"("organization_id" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "salary_components_organization_id_name_key" ON "salary_components"("organization_id" ASC, "name" ASC);

-- CreateIndex
CREATE INDEX "salary_revisions_employee_id_idx" ON "salary_revisions"("employee_id" ASC);

-- CreateIndex
CREATE INDEX "salary_revisions_organization_id_idx" ON "salary_revisions"("organization_id" ASC);

-- CreateIndex
CREATE INDEX "salary_structure_items_salary_component_id_idx" ON "salary_structure_items"("salary_component_id" ASC);

-- CreateIndex
CREATE INDEX "salary_structure_items_salary_structure_id_idx" ON "salary_structure_items"("salary_structure_id" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "salary_structure_items_salary_structure_id_salary_component_key" ON "salary_structure_items"("salary_structure_id" ASC, "salary_component_id" ASC);

-- CreateIndex
CREATE INDEX "salary_structures_organization_id_idx" ON "salary_structures"("organization_id" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "salary_structures_organization_id_name_key" ON "salary_structures"("organization_id" ASC, "name" ASC);

-- CreateIndex
CREATE INDEX "self_assessments_employee_id_idx" ON "self_assessments"("employee_id" ASC);

-- CreateIndex
CREATE INDEX "self_assessments_organization_id_idx" ON "self_assessments"("organization_id" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "self_assessments_review_id_key" ON "self_assessments"("review_id" ASC);

-- CreateIndex
CREATE INDEX "shifts_is_active_idx" ON "shifts"("is_active" ASC);

-- CreateIndex
CREATE INDEX "shifts_is_default_idx" ON "shifts"("is_default" ASC);

-- CreateIndex
CREATE INDEX "shifts_organization_id_idx" ON "shifts"("organization_id" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "shifts_organization_id_name_key" ON "shifts"("organization_id" ASC, "name" ASC);

-- CreateIndex
CREATE INDEX "skill_gap_items_profile_id_idx" ON "skill_gap_items"("profile_id" ASC);

-- CreateIndex
CREATE INDEX "skill_gap_profiles_employee_id_idx" ON "skill_gap_profiles"("employee_id" ASC);

-- CreateIndex
CREATE INDEX "skill_gap_profiles_organization_id_idx" ON "skill_gap_profiles"("organization_id" ASC);

-- CreateIndex
CREATE INDEX "succession_candidates_employee_id_idx" ON "succession_candidates"("employee_id" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "succession_candidates_plan_id_employee_id_key" ON "succession_candidates"("plan_id" ASC, "employee_id" ASC);

-- CreateIndex
CREATE INDEX "succession_candidates_plan_id_idx" ON "succession_candidates"("plan_id" ASC);

-- CreateIndex
CREATE INDEX "succession_plans_designation_id_idx" ON "succession_plans"("designation_id" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "succession_plans_organization_id_designation_id_key" ON "succession_plans"("organization_id" ASC, "designation_id" ASC);

-- CreateIndex
CREATE INDEX "succession_plans_organization_id_idx" ON "succession_plans"("organization_id" ASC);

-- CreateIndex
CREATE INDEX "survey_questions_survey_id_idx" ON "survey_questions"("survey_id" ASC);

-- CreateIndex
CREATE INDEX "survey_response_answers_question_id_idx" ON "survey_response_answers"("question_id" ASC);

-- CreateIndex
CREATE INDEX "survey_response_answers_response_id_idx" ON "survey_response_answers"("response_id" ASC);

-- CreateIndex
CREATE INDEX "survey_responses_survey_id_idx" ON "survey_responses"("survey_id" ASC);

-- CreateIndex
CREATE INDEX "survey_responses_user_id_idx" ON "survey_responses"("user_id" ASC);

-- CreateIndex
CREATE INDEX "surveys_organization_id_status_idx" ON "surveys"("organization_id" ASC, "status" ASC);

-- CreateIndex
CREATE INDEX "talent_pool_members_candidate_id_idx" ON "talent_pool_members"("candidate_id" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "talent_pool_members_pool_id_candidate_id_key" ON "talent_pool_members"("pool_id" ASC, "candidate_id" ASC);

-- CreateIndex
CREATE INDEX "talent_pool_members_pool_id_idx" ON "talent_pool_members"("pool_id" ASC);

-- CreateIndex
CREATE INDEX "talent_pools_organization_id_idx" ON "talent_pools"("organization_id" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "talent_pools_organization_id_name_key" ON "talent_pools"("organization_id" ASC, "name" ASC);

-- CreateIndex
CREATE INDEX "talent_profiles_attrition_risk_idx" ON "talent_profiles"("attrition_risk" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "talent_profiles_employee_id_key" ON "talent_profiles"("employee_id" ASC);

-- CreateIndex
CREATE INDEX "talent_profiles_organization_id_idx" ON "talent_profiles"("organization_id" ASC);

-- CreateIndex
CREATE INDEX "talent_profiles_promotion_readiness_idx" ON "talent_profiles"("promotion_readiness" ASC);

-- CreateIndex
CREATE INDEX "talent_profiles_talent_category_idx" ON "talent_profiles"("talent_category" ASC);

-- CreateIndex
CREATE INDEX "task_attachments_task_id_idx" ON "task_attachments"("task_id" ASC);

-- CreateIndex
CREATE INDEX "task_attachments_uploaded_by_idx" ON "task_attachments"("uploaded_by" ASC);

-- CreateIndex
CREATE INDEX "task_comments_employee_id_idx" ON "task_comments"("employee_id" ASC);

-- CreateIndex
CREATE INDEX "task_comments_task_id_idx" ON "task_comments"("task_id" ASC);

-- CreateIndex
CREATE INDEX "tasks_assigned_to_idx" ON "tasks"("assigned_to" ASC);

-- CreateIndex
CREATE INDEX "tasks_parent_task_id_idx" ON "tasks"("parent_task_id" ASC);

-- CreateIndex
CREATE INDEX "tasks_priority_idx" ON "tasks"("priority" ASC);

-- CreateIndex
CREATE INDEX "tasks_project_id_idx" ON "tasks"("project_id" ASC);

-- CreateIndex
CREATE INDEX "tasks_reporter_id_idx" ON "tasks"("reporter_id" ASC);

-- CreateIndex
CREATE INDEX "tasks_status_idx" ON "tasks"("status" ASC);

-- CreateIndex
CREATE INDEX "teams_department_id_idx" ON "teams"("department_id" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "teams_organization_id_department_id_name_key" ON "teams"("organization_id" ASC, "department_id" ASC, "name" ASC);

-- CreateIndex
CREATE INDEX "teams_organization_id_idx" ON "teams"("organization_id" ASC);

-- CreateIndex
CREATE INDEX "timesheet_entries_project_id_idx" ON "timesheet_entries"("project_id" ASC);

-- CreateIndex
CREATE INDEX "timesheet_entries_task_id_idx" ON "timesheet_entries"("task_id" ASC);

-- CreateIndex
CREATE INDEX "timesheet_entries_timesheet_id_idx" ON "timesheet_entries"("timesheet_id" ASC);

-- CreateIndex
CREATE INDEX "timesheet_entries_work_date_idx" ON "timesheet_entries"("work_date" ASC);

-- CreateIndex
CREATE INDEX "timesheets_employee_id_idx" ON "timesheets"("employee_id" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "timesheets_organization_id_employee_id_week_start_date_key" ON "timesheets"("organization_id" ASC, "employee_id" ASC, "week_start_date" ASC);

-- CreateIndex
CREATE INDEX "timesheets_organization_id_idx" ON "timesheets"("organization_id" ASC);

-- CreateIndex
CREATE INDEX "timesheets_status_idx" ON "timesheets"("status" ASC);

-- CreateIndex
CREATE INDEX "training_attendances_employee_id_idx" ON "training_attendances"("employee_id" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "training_attendances_training_event_id_employee_id_key" ON "training_attendances"("training_event_id" ASC, "employee_id" ASC);

-- CreateIndex
CREATE INDEX "training_attendances_training_event_id_idx" ON "training_attendances"("training_event_id" ASC);

-- CreateIndex
CREATE INDEX "training_events_organization_id_idx" ON "training_events"("organization_id" ASC);

-- CreateIndex
CREATE INDEX "training_events_start_time_idx" ON "training_events"("start_time" ASC);

-- CreateIndex
CREATE INDEX "training_events_status_idx" ON "training_events"("status" ASC);

-- CreateIndex
CREATE INDEX "user_roles_role_id_idx" ON "user_roles"("role_id" ASC);

-- CreateIndex
CREATE INDEX "user_roles_user_id_idx" ON "user_roles"("user_id" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "user_roles_user_id_role_id_key" ON "user_roles"("user_id" ASC, "role_id" ASC);

-- CreateIndex
CREATE INDEX "user_sessions_organization_id_idx" ON "user_sessions"("organization_id" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "user_sessions_refresh_token_hash_key" ON "user_sessions"("refresh_token_hash" ASC);

-- CreateIndex
CREATE INDEX "user_sessions_token_family_idx" ON "user_sessions"("token_family" ASC);

-- CreateIndex
CREATE INDEX "user_sessions_user_id_idx" ON "user_sessions"("user_id" ASC);

-- CreateIndex
CREATE INDEX "users_email_idx" ON "users"("email" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "users_invite_token_hash_key" ON "users"("invite_token_hash" ASC);

-- CreateIndex
CREATE INDEX "users_organization_id_idx" ON "users"("organization_id" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "users_password_reset_token_hash_key" ON "users"("password_reset_token_hash" ASC);

-- CreateIndex
CREATE INDEX "workflow_analytics_snapshots_organization_id_idx" ON "workflow_analytics_snapshots"("organization_id" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "workflow_analytics_snapshots_organization_id_snapshot_date_key" ON "workflow_analytics_snapshots"("organization_id" ASC, "snapshot_date" ASC);

-- CreateIndex
CREATE INDEX "workflow_analytics_snapshots_snapshot_date_idx" ON "workflow_analytics_snapshots"("snapshot_date" ASC);

-- CreateIndex
CREATE INDEX "workflow_approvals_approver_id_idx" ON "workflow_approvals"("approver_id" ASC);

-- CreateIndex
CREATE INDEX "workflow_approvals_decision_idx" ON "workflow_approvals"("decision" ASC);

-- CreateIndex
CREATE INDEX "workflow_approvals_instance_id_idx" ON "workflow_approvals"("instance_id" ASC);

-- CreateIndex
CREATE INDEX "workflow_approvals_instance_step_id_idx" ON "workflow_approvals"("instance_step_id" ASC);

-- CreateIndex
CREATE INDEX "workflow_assignments_assignee_id_idx" ON "workflow_assignments"("assignee_id" ASC);

-- CreateIndex
CREATE INDEX "workflow_assignments_instance_id_idx" ON "workflow_assignments"("instance_id" ASC);

-- CreateIndex
CREATE INDEX "workflow_assignments_instance_step_id_idx" ON "workflow_assignments"("instance_step_id" ASC);

-- CreateIndex
CREATE INDEX "workflow_audit_events_actor_id_idx" ON "workflow_audit_events"("actor_id" ASC);

-- CreateIndex
CREATE INDEX "workflow_audit_events_event_type_idx" ON "workflow_audit_events"("event_type" ASC);

-- CreateIndex
CREATE INDEX "workflow_audit_events_instance_id_idx" ON "workflow_audit_events"("instance_id" ASC);

-- CreateIndex
CREATE INDEX "workflow_comments_author_id_idx" ON "workflow_comments"("author_id" ASC);

-- CreateIndex
CREATE INDEX "workflow_comments_instance_id_idx" ON "workflow_comments"("instance_id" ASC);

-- CreateIndex
CREATE INDEX "workflow_conditions_rule_id_idx" ON "workflow_conditions"("rule_id" ASC);

-- CreateIndex
CREATE INDEX "workflow_conditions_step_id_idx" ON "workflow_conditions"("step_id" ASC);

-- CreateIndex
CREATE INDEX "workflow_delegations_delegate_id_idx" ON "workflow_delegations"("delegate_id" ASC);

-- CreateIndex
CREATE INDEX "workflow_delegations_delegator_id_idx" ON "workflow_delegations"("delegator_id" ASC);

-- CreateIndex
CREATE INDEX "workflow_delegations_organization_id_idx" ON "workflow_delegations"("organization_id" ASC);

-- CreateIndex
CREATE INDEX "workflow_delegations_status_idx" ON "workflow_delegations"("status" ASC);

-- CreateIndex
CREATE INDEX "workflow_escalations_instance_id_idx" ON "workflow_escalations"("instance_id" ASC);

-- CreateIndex
CREATE INDEX "workflow_escalations_instance_step_id_idx" ON "workflow_escalations"("instance_step_id" ASC);

-- CreateIndex
CREATE INDEX "workflow_escalations_status_idx" ON "workflow_escalations"("status" ASC);

-- CreateIndex
CREATE INDEX "workflow_histories_instance_id_idx" ON "workflow_histories"("instance_id" ASC);

-- CreateIndex
CREATE INDEX "workflow_histories_triggered_by_idx" ON "workflow_histories"("triggered_by" ASC);

-- CreateIndex
CREATE INDEX "workflow_instance_steps_instance_id_idx" ON "workflow_instance_steps"("instance_id" ASC);

-- CreateIndex
CREATE INDEX "workflow_instance_steps_status_idx" ON "workflow_instance_steps"("status" ASC);

-- CreateIndex
CREATE INDEX "workflow_instance_steps_step_id_idx" ON "workflow_instance_steps"("step_id" ASC);

-- CreateIndex
CREATE INDEX "workflow_instances_organization_id_idx" ON "workflow_instances"("organization_id" ASC);

-- CreateIndex
CREATE INDEX "workflow_instances_status_idx" ON "workflow_instances"("status" ASC);

-- CreateIndex
CREATE INDEX "workflow_instances_target_entity_target_entity_id_idx" ON "workflow_instances"("target_entity" ASC, "target_entity_id" ASC);

-- CreateIndex
CREATE INDEX "workflow_instances_template_id_idx" ON "workflow_instances"("template_id" ASC);

-- CreateIndex
CREATE INDEX "workflow_instances_version_id_idx" ON "workflow_instances"("version_id" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "workflow_instances_workflow_number_key" ON "workflow_instances"("workflow_number" ASC);

-- CreateIndex
CREATE INDEX "workflow_instances_workflow_type_idx" ON "workflow_instances"("workflow_type" ASC);

-- CreateIndex
CREATE INDEX "workflow_notifications_instance_id_idx" ON "workflow_notifications"("instance_id" ASC);

-- CreateIndex
CREATE INDEX "workflow_notifications_is_read_idx" ON "workflow_notifications"("is_read" ASC);

-- CreateIndex
CREATE INDEX "workflow_notifications_recipient_id_idx" ON "workflow_notifications"("recipient_id" ASC);

-- CreateIndex
CREATE INDEX "workflow_queue_next_run_at_idx" ON "workflow_queue"("next_run_at" ASC);

-- CreateIndex
CREATE INDEX "workflow_queue_organization_id_idx" ON "workflow_queue"("organization_id" ASC);

-- CreateIndex
CREATE INDEX "workflow_queue_status_idx" ON "workflow_queue"("status" ASC);

-- CreateIndex
CREATE INDEX "workflow_rules_organization_id_idx" ON "workflow_rules"("organization_id" ASC);

-- CreateIndex
CREATE INDEX "workflow_rules_template_id_idx" ON "workflow_rules"("template_id" ASC);

-- CreateIndex
CREATE INDEX "workflow_sla_rules_organization_id_idx" ON "workflow_sla_rules"("organization_id" ASC);

-- CreateIndex
CREATE INDEX "workflow_sla_rules_step_id_idx" ON "workflow_sla_rules"("step_id" ASC);

-- CreateIndex
CREATE INDEX "workflow_sla_rules_template_id_idx" ON "workflow_sla_rules"("template_id" ASC);

-- CreateIndex
CREATE INDEX "workflow_steps_step_order_idx" ON "workflow_steps"("step_order" ASC);

-- CreateIndex
CREATE INDEX "workflow_steps_version_id_idx" ON "workflow_steps"("version_id" ASC);

-- CreateIndex
CREATE INDEX "workflow_template_versions_template_id_idx" ON "workflow_template_versions"("template_id" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "workflow_template_versions_template_id_version_number_key" ON "workflow_template_versions"("template_id" ASC, "version_number" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "workflow_templates_organization_id_code_key" ON "workflow_templates"("organization_id" ASC, "code" ASC);

-- CreateIndex
CREATE INDEX "workflow_templates_organization_id_idx" ON "workflow_templates"("organization_id" ASC);

-- CreateIndex
CREATE INDEX "workflow_templates_workflow_type_idx" ON "workflow_templates"("workflow_type" ASC);

-- CreateIndex
CREATE INDEX "workforce_forecasts_forecast_date_idx" ON "workforce_forecasts"("forecast_date" ASC);

-- CreateIndex
CREATE INDEX "workforce_forecasts_forecast_type_idx" ON "workforce_forecasts"("forecast_type" ASC);

-- CreateIndex
CREATE INDEX "workforce_forecasts_organization_id_idx" ON "workforce_forecasts"("organization_id" ASC);

-- AddForeignKey
ALTER TABLE "announcement_attachments" ADD CONSTRAINT "announcement_attachments_announcement_id_fkey" FOREIGN KEY ("announcement_id") REFERENCES "announcements"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "announcement_audiences" ADD CONSTRAINT "announcement_audiences_announcement_id_fkey" FOREIGN KEY ("announcement_id") REFERENCES "announcements"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "announcements" ADD CONSTRAINT "announcements_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "application_stages" ADD CONSTRAINT "application_stages_application_id_fkey" FOREIGN KEY ("application_id") REFERENCES "applications"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "application_stages" ADD CONSTRAINT "application_stages_changed_by_id_fkey" FOREIGN KEY ("changed_by_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "applications" ADD CONSTRAINT "applications_candidate_id_fkey" FOREIGN KEY ("candidate_id") REFERENCES "candidates"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "applications" ADD CONSTRAINT "applications_job_posting_id_fkey" FOREIGN KEY ("job_posting_id") REFERENCES "job_postings"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "applications" ADD CONSTRAINT "applications_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "applications" ADD CONSTRAINT "applications_requisition_id_fkey" FOREIGN KEY ("requisition_id") REFERENCES "job_requisitions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "assessment_attempts" ADD CONSTRAINT "assessment_attempts_assessment_id_fkey" FOREIGN KEY ("assessment_id") REFERENCES "assessments"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "assessment_questions" ADD CONSTRAINT "assessment_questions_template_id_fkey" FOREIGN KEY ("template_id") REFERENCES "assessment_templates"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "assessment_results" ADD CONSTRAINT "assessment_results_assessment_id_fkey" FOREIGN KEY ("assessment_id") REFERENCES "assessments"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "assessment_templates" ADD CONSTRAINT "assessment_templates_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "assessments" ADD CONSTRAINT "assessments_application_id_fkey" FOREIGN KEY ("application_id") REFERENCES "applications"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "assessments" ADD CONSTRAINT "assessments_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "assessments" ADD CONSTRAINT "assessments_template_id_fkey" FOREIGN KEY ("template_id") REFERENCES "assessment_templates"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "attendance_logs" ADD CONSTRAINT "attendance_logs_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "attendance_logs" ADD CONSTRAINT "attendance_logs_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "attendance_logs" ADD CONSTRAINT "attendance_logs_shift_id_fkey" FOREIGN KEY ("shift_id") REFERENCES "shifts"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "candidate_activities" ADD CONSTRAINT "candidate_activities_actor_id_fkey" FOREIGN KEY ("actor_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "candidate_activities" ADD CONSTRAINT "candidate_activities_candidate_id_fkey" FOREIGN KEY ("candidate_id") REFERENCES "candidates"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "candidate_activities" ADD CONSTRAINT "candidate_activities_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "candidate_messages" ADD CONSTRAINT "candidate_messages_candidate_id_fkey" FOREIGN KEY ("candidate_id") REFERENCES "candidates"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "candidate_messages" ADD CONSTRAINT "candidate_messages_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "candidate_messages" ADD CONSTRAINT "candidate_messages_sender_id_fkey" FOREIGN KEY ("sender_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "candidates" ADD CONSTRAINT "candidates_converted_employee_id_fkey" FOREIGN KEY ("converted_employee_id") REFERENCES "employees"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "candidates" ADD CONSTRAINT "candidates_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "candidates" ADD CONSTRAINT "candidates_referred_by_id_fkey" FOREIGN KEY ("referred_by_id") REFERENCES "employees"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "career_moves" ADD CONSTRAINT "career_moves_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "career_moves" ADD CONSTRAINT "career_moves_from_department_id_fkey" FOREIGN KEY ("from_department_id") REFERENCES "departments"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "career_moves" ADD CONSTRAINT "career_moves_from_designation_id_fkey" FOREIGN KEY ("from_designation_id") REFERENCES "designations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "career_moves" ADD CONSTRAINT "career_moves_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "career_moves" ADD CONSTRAINT "career_moves_to_department_id_fkey" FOREIGN KEY ("to_department_id") REFERENCES "departments"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "career_moves" ADD CONSTRAINT "career_moves_to_designation_id_fkey" FOREIGN KEY ("to_designation_id") REFERENCES "designations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "certifications" ADD CONSTRAINT "certifications_course_id_fkey" FOREIGN KEY ("course_id") REFERENCES "courses"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "certifications" ADD CONSTRAINT "certifications_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "client_contacts" ADD CONSTRAINT "client_contacts_client_id_fkey" FOREIGN KEY ("client_id") REFERENCES "clients"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "clients" ADD CONSTRAINT "clients_account_manager_id_fkey" FOREIGN KEY ("account_manager_id") REFERENCES "employees"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "clients" ADD CONSTRAINT "clients_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "communication_logs" ADD CONSTRAINT "communication_logs_candidate_id_fkey" FOREIGN KEY ("candidate_id") REFERENCES "candidates"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "communication_logs" ADD CONSTRAINT "communication_logs_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "communication_logs" ADD CONSTRAINT "communication_logs_template_id_fkey" FOREIGN KEY ("template_id") REFERENCES "communication_templates"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "communication_templates" ADD CONSTRAINT "communication_templates_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "communities" ADD CONSTRAINT "communities_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "community_comments" ADD CONSTRAINT "community_comments_post_id_fkey" FOREIGN KEY ("post_id") REFERENCES "community_posts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "community_members" ADD CONSTRAINT "community_members_community_id_fkey" FOREIGN KEY ("community_id") REFERENCES "communities"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "community_posts" ADD CONSTRAINT "community_posts_community_id_fkey" FOREIGN KEY ("community_id") REFERENCES "communities"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "company_events" ADD CONSTRAINT "company_events_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "company_feed_posts" ADD CONSTRAINT "company_feed_posts_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "course_assessment_attempts" ADD CONSTRAINT "course_assessment_attempts_assessment_id_fkey" FOREIGN KEY ("assessment_id") REFERENCES "course_assessments"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "course_assessment_attempts" ADD CONSTRAINT "course_assessment_attempts_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "course_assessment_attempts" ADD CONSTRAINT "course_assessment_attempts_enrollment_id_fkey" FOREIGN KEY ("enrollment_id") REFERENCES "course_enrollments"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "course_assessment_questions" ADD CONSTRAINT "course_assessment_questions_assessment_id_fkey" FOREIGN KEY ("assessment_id") REFERENCES "course_assessments"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "course_assessment_results" ADD CONSTRAINT "course_assessment_results_attempt_id_fkey" FOREIGN KEY ("attempt_id") REFERENCES "course_assessment_attempts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "course_assessment_results" ADD CONSTRAINT "course_assessment_results_question_id_fkey" FOREIGN KEY ("question_id") REFERENCES "course_assessment_questions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "course_assessments" ADD CONSTRAINT "course_assessments_course_id_fkey" FOREIGN KEY ("course_id") REFERENCES "courses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "course_categories" ADD CONSTRAINT "course_categories_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "course_categories" ADD CONSTRAINT "course_categories_parent_category_id_fkey" FOREIGN KEY ("parent_category_id") REFERENCES "course_categories"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "course_contents" ADD CONSTRAINT "course_contents_module_id_fkey" FOREIGN KEY ("module_id") REFERENCES "course_modules"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "course_enrollments" ADD CONSTRAINT "course_enrollments_course_id_fkey" FOREIGN KEY ("course_id") REFERENCES "courses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "course_enrollments" ADD CONSTRAINT "course_enrollments_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "course_enrollments" ADD CONSTRAINT "course_enrollments_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "course_modules" ADD CONSTRAINT "course_modules_course_id_fkey" FOREIGN KEY ("course_id") REFERENCES "courses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "course_progress" ADD CONSTRAINT "course_progress_content_id_fkey" FOREIGN KEY ("content_id") REFERENCES "course_contents"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "course_progress" ADD CONSTRAINT "course_progress_enrollment_id_fkey" FOREIGN KEY ("enrollment_id") REFERENCES "course_enrollments"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "courses" ADD CONSTRAINT "courses_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "course_categories"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "courses" ADD CONSTRAINT "courses_created_by_employee_id_fkey" FOREIGN KEY ("created_by_employee_id") REFERENCES "employees"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "courses" ADD CONSTRAINT "courses_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "departments" ADD CONSTRAINT "departments_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "departments" ADD CONSTRAINT "departments_parent_department_id_fkey" FOREIGN KEY ("parent_department_id") REFERENCES "departments"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "designations" ADD CONSTRAINT "designations_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "document_access_logs" ADD CONSTRAINT "document_access_logs_document_id_fkey" FOREIGN KEY ("document_id") REFERENCES "documents"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "document_analytics_snapshots" ADD CONSTRAINT "document_analytics_snapshots_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "document_approvals" ADD CONSTRAINT "document_approvals_document_id_fkey" FOREIGN KEY ("document_id") REFERENCES "documents"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "document_audit_events" ADD CONSTRAINT "document_audit_events_document_id_fkey" FOREIGN KEY ("document_id") REFERENCES "documents"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "document_categories" ADD CONSTRAINT "document_categories_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "document_comments" ADD CONSTRAINT "document_comments_document_id_fkey" FOREIGN KEY ("document_id") REFERENCES "documents"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "document_expiry_rules" ADD CONSTRAINT "document_expiry_rules_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "document_folders" ADD CONSTRAINT "document_folders_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "document_folders" ADD CONSTRAINT "document_folders_parent_folder_id_fkey" FOREIGN KEY ("parent_folder_id") REFERENCES "document_folders"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "document_metadata" ADD CONSTRAINT "document_metadata_document_id_fkey" FOREIGN KEY ("document_id") REFERENCES "documents"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "document_notifications" ADD CONSTRAINT "document_notifications_document_id_fkey" FOREIGN KEY ("document_id") REFERENCES "documents"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "document_permissions" ADD CONSTRAINT "document_permissions_document_id_fkey" FOREIGN KEY ("document_id") REFERENCES "documents"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "document_retention_events" ADD CONSTRAINT "document_retention_events_document_id_fkey" FOREIGN KEY ("document_id") REFERENCES "documents"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "document_retention_events" ADD CONSTRAINT "document_retention_events_policy_id_fkey" FOREIGN KEY ("policy_id") REFERENCES "document_retention_policies"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "document_retention_policies" ADD CONSTRAINT "document_retention_policies_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "document_review_history" ADD CONSTRAINT "document_review_history_document_id_fkey" FOREIGN KEY ("document_id") REFERENCES "documents"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "document_search_index" ADD CONSTRAINT "document_search_index_document_id_fkey" FOREIGN KEY ("document_id") REFERENCES "documents"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "document_shares" ADD CONSTRAINT "document_shares_document_id_fkey" FOREIGN KEY ("document_id") REFERENCES "documents"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "document_signatures" ADD CONSTRAINT "document_signatures_document_id_fkey" FOREIGN KEY ("document_id") REFERENCES "documents"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "document_tag_mappings" ADD CONSTRAINT "document_tag_mappings_document_id_fkey" FOREIGN KEY ("document_id") REFERENCES "documents"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "document_tag_mappings" ADD CONSTRAINT "document_tag_mappings_tag_id_fkey" FOREIGN KEY ("tag_id") REFERENCES "document_tags"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "document_versions" ADD CONSTRAINT "document_versions_document_id_fkey" FOREIGN KEY ("document_id") REFERENCES "documents"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "documents" ADD CONSTRAINT "documents_candidate_id_fkey" FOREIGN KEY ("candidate_id") REFERENCES "candidates"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "documents" ADD CONSTRAINT "documents_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "document_categories"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "documents" ADD CONSTRAINT "documents_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "documents" ADD CONSTRAINT "documents_folder_id_fkey" FOREIGN KEY ("folder_id") REFERENCES "document_folders"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "documents" ADD CONSTRAINT "documents_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employee_assets" ADD CONSTRAINT "employee_assets_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employee_certifications" ADD CONSTRAINT "employee_certifications_certification_id_fkey" FOREIGN KEY ("certification_id") REFERENCES "certifications"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employee_certifications" ADD CONSTRAINT "employee_certifications_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employee_certifications" ADD CONSTRAINT "employee_certifications_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employee_certifications" ADD CONSTRAINT "employee_certifications_verified_by_id_fkey" FOREIGN KEY ("verified_by_id") REFERENCES "employees"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employee_documents" ADD CONSTRAINT "employee_documents_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employee_feedbacks" ADD CONSTRAINT "employee_feedbacks_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employee_kpis" ADD CONSTRAINT "employee_kpis_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employee_kpis" ADD CONSTRAINT "employee_kpis_kpi_template_id_fkey" FOREIGN KEY ("kpi_template_id") REFERENCES "kpi_templates"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employee_kpis" ADD CONSTRAINT "employee_kpis_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employee_loans" ADD CONSTRAINT "employee_loans_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employee_loans" ADD CONSTRAINT "employee_loans_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employee_referrals" ADD CONSTRAINT "employee_referrals_candidate_id_fkey" FOREIGN KEY ("candidate_id") REFERENCES "candidates"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employee_referrals" ADD CONSTRAINT "employee_referrals_job_posting_id_fkey" FOREIGN KEY ("job_posting_id") REFERENCES "job_postings"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employee_referrals" ADD CONSTRAINT "employee_referrals_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employee_referrals" ADD CONSTRAINT "employee_referrals_referrer_id_fkey" FOREIGN KEY ("referrer_id") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employee_salary" ADD CONSTRAINT "employee_salary_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employee_salary" ADD CONSTRAINT "employee_salary_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employee_salary" ADD CONSTRAINT "employee_salary_salary_structure_id_fkey" FOREIGN KEY ("salary_structure_id") REFERENCES "salary_structures"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employee_sentiment_snapshots" ADD CONSTRAINT "employee_sentiment_snapshots_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employee_skills" ADD CONSTRAINT "employee_skills_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employees" ADD CONSTRAINT "employees_department_id_fkey" FOREIGN KEY ("department_id") REFERENCES "departments"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employees" ADD CONSTRAINT "employees_designation_id_fkey" FOREIGN KEY ("designation_id") REFERENCES "designations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employees" ADD CONSTRAINT "employees_manager_id_fkey" FOREIGN KEY ("manager_id") REFERENCES "employees"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employees" ADD CONSTRAINT "employees_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employees" ADD CONSTRAINT "employees_shift_id_fkey" FOREIGN KEY ("shift_id") REFERENCES "shifts"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employees" ADD CONSTRAINT "employees_team_id_fkey" FOREIGN KEY ("team_id") REFERENCES "teams"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employees" ADD CONSTRAINT "employees_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "engagement_analytics_snapshots" ADD CONSTRAINT "engagement_analytics_snapshots_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "engagement_scores" ADD CONSTRAINT "engagement_scores_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "event_registrations" ADD CONSTRAINT "event_registrations_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "company_events"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "feed_comments" ADD CONSTRAINT "feed_comments_post_id_fkey" FOREIGN KEY ("post_id") REFERENCES "company_feed_posts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "feed_mentions" ADD CONSTRAINT "feed_mentions_post_id_fkey" FOREIGN KEY ("post_id") REFERENCES "company_feed_posts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "feed_reactions" ADD CONSTRAINT "feed_reactions_post_id_fkey" FOREIGN KEY ("post_id") REFERENCES "company_feed_posts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "feedback_requests" ADD CONSTRAINT "feedback_requests_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "feedback_requests" ADD CONSTRAINT "feedback_requests_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "feedback_requests" ADD CONSTRAINT "feedback_requests_review_id_fkey" FOREIGN KEY ("review_id") REFERENCES "performance_reviews"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "feedback_requests" ADD CONSTRAINT "feedback_requests_reviewer_id_fkey" FOREIGN KEY ("reviewer_id") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "feedback_responses" ADD CONSTRAINT "feedback_responses_feedback_request_id_fkey" FOREIGN KEY ("feedback_request_id") REFERENCES "feedback_requests"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "feedback_responses" ADD CONSTRAINT "feedback_responses_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "goal_updates" ADD CONSTRAINT "goal_updates_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "goal_updates" ADD CONSTRAINT "goal_updates_goal_id_fkey" FOREIGN KEY ("goal_id") REFERENCES "goals"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "goal_updates" ADD CONSTRAINT "goal_updates_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "goals" ADD CONSTRAINT "goals_department_id_fkey" FOREIGN KEY ("department_id") REFERENCES "departments"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "goals" ADD CONSTRAINT "goals_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "goals" ADD CONSTRAINT "goals_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "goals" ADD CONSTRAINT "goals_team_id_fkey" FOREIGN KEY ("team_id") REFERENCES "teams"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hiring_analytics_snapshots" ADD CONSTRAINT "hiring_analytics_snapshots_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "holidays" ADD CONSTRAINT "holidays_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "internal_applications" ADD CONSTRAINT "internal_applications_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "internal_applications" ADD CONSTRAINT "internal_applications_internal_posting_id_fkey" FOREIGN KEY ("internal_posting_id") REFERENCES "internal_job_postings"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "internal_applications" ADD CONSTRAINT "internal_applications_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "internal_job_postings" ADD CONSTRAINT "internal_job_postings_job_posting_id_fkey" FOREIGN KEY ("job_posting_id") REFERENCES "job_postings"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "internal_job_postings" ADD CONSTRAINT "internal_job_postings_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "interview_feedbacks" ADD CONSTRAINT "interview_feedbacks_interview_id_fkey" FOREIGN KEY ("interview_id") REFERENCES "interview_schedules"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "interview_feedbacks" ADD CONSTRAINT "interview_feedbacks_panel_member_id_fkey" FOREIGN KEY ("panel_member_id") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "interview_panel_members" ADD CONSTRAINT "interview_panel_members_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "interview_panel_members" ADD CONSTRAINT "interview_panel_members_interview_id_fkey" FOREIGN KEY ("interview_id") REFERENCES "interview_schedules"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "interview_schedules" ADD CONSTRAINT "interview_schedules_application_id_fkey" FOREIGN KEY ("application_id") REFERENCES "applications"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "interview_schedules" ADD CONSTRAINT "interview_schedules_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "job_offers" ADD CONSTRAINT "job_offers_application_id_fkey" FOREIGN KEY ("application_id") REFERENCES "applications"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "job_offers" ADD CONSTRAINT "job_offers_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "job_postings" ADD CONSTRAINT "job_postings_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "job_postings" ADD CONSTRAINT "job_postings_requisition_id_fkey" FOREIGN KEY ("requisition_id") REFERENCES "job_requisitions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "job_requisitions" ADD CONSTRAINT "job_requisitions_approved_by_id_fkey" FOREIGN KEY ("approved_by_id") REFERENCES "employees"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "job_requisitions" ADD CONSTRAINT "job_requisitions_department_id_fkey" FOREIGN KEY ("department_id") REFERENCES "departments"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "job_requisitions" ADD CONSTRAINT "job_requisitions_designation_id_fkey" FOREIGN KEY ("designation_id") REFERENCES "designations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "job_requisitions" ADD CONSTRAINT "job_requisitions_hiring_manager_id_fkey" FOREIGN KEY ("hiring_manager_id") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "job_requisitions" ADD CONSTRAINT "job_requisitions_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "key_results" ADD CONSTRAINT "key_results_objective_id_fkey" FOREIGN KEY ("objective_id") REFERENCES "objectives"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "key_results" ADD CONSTRAINT "key_results_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kpi_templates" ADD CONSTRAINT "kpi_templates_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "leadership_development_programs" ADD CONSTRAINT "leadership_development_programs_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "leadership_profiles" ADD CONSTRAINT "leadership_profiles_current_program_id_fkey" FOREIGN KEY ("current_program_id") REFERENCES "leadership_development_programs"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "leadership_profiles" ADD CONSTRAINT "leadership_profiles_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "leadership_profiles" ADD CONSTRAINT "leadership_profiles_mentor_id_fkey" FOREIGN KEY ("mentor_id") REFERENCES "employees"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "leadership_profiles" ADD CONSTRAINT "leadership_profiles_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "leadership_program_participants" ADD CONSTRAINT "leadership_program_participants_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "leadership_program_participants" ADD CONSTRAINT "leadership_program_participants_program_id_fkey" FOREIGN KEY ("program_id") REFERENCES "leadership_development_programs"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "learning_analytics_snapshots" ADD CONSTRAINT "learning_analytics_snapshots_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "learning_path_enrollments" ADD CONSTRAINT "learning_path_enrollments_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "learning_path_enrollments" ADD CONSTRAINT "learning_path_enrollments_learning_path_id_fkey" FOREIGN KEY ("learning_path_id") REFERENCES "learning_paths"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "learning_path_enrollments" ADD CONSTRAINT "learning_path_enrollments_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "learning_path_steps" ADD CONSTRAINT "learning_path_steps_course_id_fkey" FOREIGN KEY ("course_id") REFERENCES "courses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "learning_path_steps" ADD CONSTRAINT "learning_path_steps_learning_path_id_fkey" FOREIGN KEY ("learning_path_id") REFERENCES "learning_paths"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "learning_paths" ADD CONSTRAINT "learning_paths_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "learning_recommendations" ADD CONSTRAINT "learning_recommendations_course_id_fkey" FOREIGN KEY ("course_id") REFERENCES "courses"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "learning_recommendations" ADD CONSTRAINT "learning_recommendations_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "learning_recommendations" ADD CONSTRAINT "learning_recommendations_learning_path_id_fkey" FOREIGN KEY ("learning_path_id") REFERENCES "learning_paths"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "learning_recommendations" ADD CONSTRAINT "learning_recommendations_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "leave_balances" ADD CONSTRAINT "leave_balances_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "leave_balances" ADD CONSTRAINT "leave_balances_leave_type_id_fkey" FOREIGN KEY ("leave_type_id") REFERENCES "leave_types"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "leave_balances" ADD CONSTRAINT "leave_balances_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "leave_requests" ADD CONSTRAINT "leave_requests_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "leave_requests" ADD CONSTRAINT "leave_requests_leave_type_id_fkey" FOREIGN KEY ("leave_type_id") REFERENCES "leave_types"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "leave_requests" ADD CONSTRAINT "leave_requests_manager_id_fkey" FOREIGN KEY ("manager_id") REFERENCES "employees"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "leave_requests" ADD CONSTRAINT "leave_requests_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "leave_types" ADD CONSTRAINT "leave_types_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "manager_reviews" ADD CONSTRAINT "manager_reviews_manager_id_fkey" FOREIGN KEY ("manager_id") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "manager_reviews" ADD CONSTRAINT "manager_reviews_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "manager_reviews" ADD CONSTRAINT "manager_reviews_review_id_fkey" FOREIGN KEY ("review_id") REFERENCES "performance_reviews"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "objectives" ADD CONSTRAINT "objectives_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "objectives" ADD CONSTRAINT "objectives_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "offer_approvals" ADD CONSTRAINT "offer_approvals_approver_id_fkey" FOREIGN KEY ("approver_id") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "offer_approvals" ADD CONSTRAINT "offer_approvals_offer_id_fkey" FOREIGN KEY ("offer_id") REFERENCES "job_offers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "onboarding_tasks" ADD CONSTRAINT "onboarding_tasks_assignee_id_fkey" FOREIGN KEY ("assignee_id") REFERENCES "employees"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "onboarding_tasks" ADD CONSTRAINT "onboarding_tasks_verified_by_id_fkey" FOREIGN KEY ("verified_by_id") REFERENCES "employees"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "onboarding_tasks" ADD CONSTRAINT "onboarding_tasks_workflow_id_fkey" FOREIGN KEY ("workflow_id") REFERENCES "onboarding_workflows"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "onboarding_workflows" ADD CONSTRAINT "onboarding_workflows_buddy_id_fkey" FOREIGN KEY ("buddy_id") REFERENCES "employees"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "onboarding_workflows" ADD CONSTRAINT "onboarding_workflows_candidate_id_fkey" FOREIGN KEY ("candidate_id") REFERENCES "candidates"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "onboarding_workflows" ADD CONSTRAINT "onboarding_workflows_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "onboarding_workflows" ADD CONSTRAINT "onboarding_workflows_it_admin_id_fkey" FOREIGN KEY ("it_admin_id") REFERENCES "employees"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "onboarding_workflows" ADD CONSTRAINT "onboarding_workflows_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "organization_features" ADD CONSTRAINT "organization_features_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "organization_settings" ADD CONSTRAINT "organization_settings_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payroll_cycles" ADD CONSTRAINT "payroll_cycles_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payroll_runs" ADD CONSTRAINT "payroll_runs_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payroll_runs" ADD CONSTRAINT "payroll_runs_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payroll_runs" ADD CONSTRAINT "payroll_runs_payroll_cycle_id_fkey" FOREIGN KEY ("payroll_cycle_id") REFERENCES "payroll_cycles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payslips" ADD CONSTRAINT "payslips_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payslips" ADD CONSTRAINT "payslips_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payslips" ADD CONSTRAINT "payslips_payroll_run_id_fkey" FOREIGN KEY ("payroll_run_id") REFERENCES "payroll_runs"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "performance_reviews" ADD CONSTRAINT "performance_reviews_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "performance_reviews" ADD CONSTRAINT "performance_reviews_manager_id_fkey" FOREIGN KEY ("manager_id") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "performance_reviews" ADD CONSTRAINT "performance_reviews_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "performance_reviews" ADD CONSTRAINT "performance_reviews_review_cycle_id_fkey" FOREIGN KEY ("review_cycle_id") REFERENCES "review_cycles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project_budgets" ADD CONSTRAINT "project_budgets_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project_expenses" ADD CONSTRAINT "project_expenses_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project_members" ADD CONSTRAINT "project_members_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project_members" ADD CONSTRAINT "project_members_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project_milestones" ADD CONSTRAINT "project_milestones_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project_revenue" ADD CONSTRAINT "project_revenue_milestone_id_fkey" FOREIGN KEY ("milestone_id") REFERENCES "project_milestones"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project_revenue" ADD CONSTRAINT "project_revenue_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "projects" ADD CONSTRAINT "projects_client_id_fkey" FOREIGN KEY ("client_id") REFERENCES "clients"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "projects" ADD CONSTRAINT "projects_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "projects" ADD CONSTRAINT "projects_project_manager_id_fkey" FOREIGN KEY ("project_manager_id") REFERENCES "employees"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "promotion_recommendations" ADD CONSTRAINT "promotion_recommendations_current_designation_id_fkey" FOREIGN KEY ("current_designation_id") REFERENCES "designations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "promotion_recommendations" ADD CONSTRAINT "promotion_recommendations_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "promotion_recommendations" ADD CONSTRAINT "promotion_recommendations_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "promotion_recommendations" ADD CONSTRAINT "promotion_recommendations_recommended_by_fkey" FOREIGN KEY ("recommended_by") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "promotion_recommendations" ADD CONSTRAINT "promotion_recommendations_recommended_designation_id_fkey" FOREIGN KEY ("recommended_designation_id") REFERENCES "designations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pulse_survey_campaigns" ADD CONSTRAINT "pulse_survey_campaigns_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pulse_survey_responses" ADD CONSTRAINT "pulse_survey_responses_campaign_id_fkey" FOREIGN KEY ("campaign_id") REFERENCES "pulse_survey_campaigns"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "recognition_awards" ADD CONSTRAINT "recognition_awards_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "recognition_categories"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "recognition_awards" ADD CONSTRAINT "recognition_awards_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "recognition_categories" ADD CONSTRAINT "recognition_categories_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "recognition_nominations" ADD CONSTRAINT "recognition_nominations_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "recognition_categories"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "recognition_nominations" ADD CONSTRAINT "recognition_nominations_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "recruiter_metrics" ADD CONSTRAINT "recruiter_metrics_recruiter_id_fkey" FOREIGN KEY ("recruiter_id") REFERENCES "recruiters"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "recruiters" ADD CONSTRAINT "recruiters_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "recruiters" ADD CONSTRAINT "recruiters_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reimbursements" ADD CONSTRAINT "reimbursements_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reimbursements" ADD CONSTRAINT "reimbursements_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "resource_allocations" ADD CONSTRAINT "resource_allocations_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "resource_allocations" ADD CONSTRAINT "resource_allocations_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "review_cycles" ADD CONSTRAINT "review_cycles_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reward_catalogs" ADD CONSTRAINT "reward_catalogs_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reward_redemptions" ADD CONSTRAINT "reward_redemptions_catalog_item_id_fkey" FOREIGN KEY ("catalog_item_id") REFERENCES "reward_catalogs"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reward_redemptions" ADD CONSTRAINT "reward_redemptions_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reward_transactions" ADD CONSTRAINT "reward_transactions_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "role_permissions" ADD CONSTRAINT "role_permissions_permission_id_fkey" FOREIGN KEY ("permission_id") REFERENCES "permissions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "role_permissions" ADD CONSTRAINT "role_permissions_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "roles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "roles" ADD CONSTRAINT "roles_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "salary_components" ADD CONSTRAINT "salary_components_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "salary_revisions" ADD CONSTRAINT "salary_revisions_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "salary_revisions" ADD CONSTRAINT "salary_revisions_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "salary_structure_items" ADD CONSTRAINT "salary_structure_items_salary_component_id_fkey" FOREIGN KEY ("salary_component_id") REFERENCES "salary_components"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "salary_structure_items" ADD CONSTRAINT "salary_structure_items_salary_structure_id_fkey" FOREIGN KEY ("salary_structure_id") REFERENCES "salary_structures"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "salary_structures" ADD CONSTRAINT "salary_structures_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "self_assessments" ADD CONSTRAINT "self_assessments_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "self_assessments" ADD CONSTRAINT "self_assessments_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "self_assessments" ADD CONSTRAINT "self_assessments_review_id_fkey" FOREIGN KEY ("review_id") REFERENCES "performance_reviews"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "shifts" ADD CONSTRAINT "shifts_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "skill_gap_items" ADD CONSTRAINT "skill_gap_items_profile_id_fkey" FOREIGN KEY ("profile_id") REFERENCES "skill_gap_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "skill_gap_profiles" ADD CONSTRAINT "skill_gap_profiles_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "skill_gap_profiles" ADD CONSTRAINT "skill_gap_profiles_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "succession_candidates" ADD CONSTRAINT "succession_candidates_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "succession_candidates" ADD CONSTRAINT "succession_candidates_plan_id_fkey" FOREIGN KEY ("plan_id") REFERENCES "succession_plans"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "succession_plans" ADD CONSTRAINT "succession_plans_current_incumbent_id_fkey" FOREIGN KEY ("current_incumbent_id") REFERENCES "employees"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "succession_plans" ADD CONSTRAINT "succession_plans_designation_id_fkey" FOREIGN KEY ("designation_id") REFERENCES "designations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "succession_plans" ADD CONSTRAINT "succession_plans_emergency_successor_id_fkey" FOREIGN KEY ("emergency_successor_id") REFERENCES "employees"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "succession_plans" ADD CONSTRAINT "succession_plans_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "survey_questions" ADD CONSTRAINT "survey_questions_survey_id_fkey" FOREIGN KEY ("survey_id") REFERENCES "surveys"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "survey_response_answers" ADD CONSTRAINT "survey_response_answers_question_id_fkey" FOREIGN KEY ("question_id") REFERENCES "survey_questions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "survey_response_answers" ADD CONSTRAINT "survey_response_answers_response_id_fkey" FOREIGN KEY ("response_id") REFERENCES "survey_responses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "survey_responses" ADD CONSTRAINT "survey_responses_survey_id_fkey" FOREIGN KEY ("survey_id") REFERENCES "surveys"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "surveys" ADD CONSTRAINT "surveys_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "talent_pool_members" ADD CONSTRAINT "talent_pool_members_candidate_id_fkey" FOREIGN KEY ("candidate_id") REFERENCES "candidates"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "talent_pool_members" ADD CONSTRAINT "talent_pool_members_pool_id_fkey" FOREIGN KEY ("pool_id") REFERENCES "talent_pools"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "talent_pools" ADD CONSTRAINT "talent_pools_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "talent_profiles" ADD CONSTRAINT "talent_profiles_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "talent_profiles" ADD CONSTRAINT "talent_profiles_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "task_attachments" ADD CONSTRAINT "task_attachments_task_id_fkey" FOREIGN KEY ("task_id") REFERENCES "tasks"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "task_attachments" ADD CONSTRAINT "task_attachments_uploaded_by_fkey" FOREIGN KEY ("uploaded_by") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "task_comments" ADD CONSTRAINT "task_comments_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "task_comments" ADD CONSTRAINT "task_comments_task_id_fkey" FOREIGN KEY ("task_id") REFERENCES "tasks"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tasks" ADD CONSTRAINT "tasks_assigned_to_fkey" FOREIGN KEY ("assigned_to") REFERENCES "employees"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tasks" ADD CONSTRAINT "tasks_parent_task_id_fkey" FOREIGN KEY ("parent_task_id") REFERENCES "tasks"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tasks" ADD CONSTRAINT "tasks_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tasks" ADD CONSTRAINT "tasks_reporter_id_fkey" FOREIGN KEY ("reporter_id") REFERENCES "employees"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "teams" ADD CONSTRAINT "teams_department_id_fkey" FOREIGN KEY ("department_id") REFERENCES "departments"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "teams" ADD CONSTRAINT "teams_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "timesheet_entries" ADD CONSTRAINT "timesheet_entries_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "timesheet_entries" ADD CONSTRAINT "timesheet_entries_task_id_fkey" FOREIGN KEY ("task_id") REFERENCES "tasks"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "timesheet_entries" ADD CONSTRAINT "timesheet_entries_timesheet_id_fkey" FOREIGN KEY ("timesheet_id") REFERENCES "timesheets"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "timesheets" ADD CONSTRAINT "timesheets_approved_by_fkey" FOREIGN KEY ("approved_by") REFERENCES "employees"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "timesheets" ADD CONSTRAINT "timesheets_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "timesheets" ADD CONSTRAINT "timesheets_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "training_attendances" ADD CONSTRAINT "training_attendances_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "training_attendances" ADD CONSTRAINT "training_attendances_training_event_id_fkey" FOREIGN KEY ("training_event_id") REFERENCES "training_events"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "training_events" ADD CONSTRAINT "training_events_course_id_fkey" FOREIGN KEY ("course_id") REFERENCES "courses"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "training_events" ADD CONSTRAINT "training_events_instructor_id_fkey" FOREIGN KEY ("instructor_id") REFERENCES "employees"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "training_events" ADD CONSTRAINT "training_events_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_roles" ADD CONSTRAINT "user_roles_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "roles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_roles" ADD CONSTRAINT "user_roles_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_sessions" ADD CONSTRAINT "user_sessions_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_sessions" ADD CONSTRAINT "user_sessions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "workflow_analytics_snapshots" ADD CONSTRAINT "workflow_analytics_snapshots_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "workflow_approvals" ADD CONSTRAINT "workflow_approvals_instance_id_fkey" FOREIGN KEY ("instance_id") REFERENCES "workflow_instances"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "workflow_approvals" ADD CONSTRAINT "workflow_approvals_instance_step_id_fkey" FOREIGN KEY ("instance_step_id") REFERENCES "workflow_instance_steps"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "workflow_assignments" ADD CONSTRAINT "workflow_assignments_instance_id_fkey" FOREIGN KEY ("instance_id") REFERENCES "workflow_instances"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "workflow_assignments" ADD CONSTRAINT "workflow_assignments_instance_step_id_fkey" FOREIGN KEY ("instance_step_id") REFERENCES "workflow_instance_steps"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "workflow_audit_events" ADD CONSTRAINT "workflow_audit_events_instance_id_fkey" FOREIGN KEY ("instance_id") REFERENCES "workflow_instances"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "workflow_comments" ADD CONSTRAINT "workflow_comments_instance_id_fkey" FOREIGN KEY ("instance_id") REFERENCES "workflow_instances"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "workflow_conditions" ADD CONSTRAINT "workflow_conditions_rule_id_fkey" FOREIGN KEY ("rule_id") REFERENCES "workflow_rules"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "workflow_conditions" ADD CONSTRAINT "workflow_conditions_step_id_fkey" FOREIGN KEY ("step_id") REFERENCES "workflow_steps"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "workflow_delegations" ADD CONSTRAINT "workflow_delegations_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "workflow_escalations" ADD CONSTRAINT "workflow_escalations_instance_id_fkey" FOREIGN KEY ("instance_id") REFERENCES "workflow_instances"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "workflow_escalations" ADD CONSTRAINT "workflow_escalations_instance_step_id_fkey" FOREIGN KEY ("instance_step_id") REFERENCES "workflow_instance_steps"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "workflow_histories" ADD CONSTRAINT "workflow_histories_instance_id_fkey" FOREIGN KEY ("instance_id") REFERENCES "workflow_instances"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "workflow_instance_steps" ADD CONSTRAINT "workflow_instance_steps_instance_id_fkey" FOREIGN KEY ("instance_id") REFERENCES "workflow_instances"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "workflow_instance_steps" ADD CONSTRAINT "workflow_instance_steps_step_id_fkey" FOREIGN KEY ("step_id") REFERENCES "workflow_steps"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "workflow_instances" ADD CONSTRAINT "workflow_instances_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "workflow_instances" ADD CONSTRAINT "workflow_instances_template_id_fkey" FOREIGN KEY ("template_id") REFERENCES "workflow_templates"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "workflow_instances" ADD CONSTRAINT "workflow_instances_version_id_fkey" FOREIGN KEY ("version_id") REFERENCES "workflow_template_versions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "workflow_notifications" ADD CONSTRAINT "workflow_notifications_instance_id_fkey" FOREIGN KEY ("instance_id") REFERENCES "workflow_instances"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "workflow_rules" ADD CONSTRAINT "workflow_rules_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "workflow_rules" ADD CONSTRAINT "workflow_rules_template_id_fkey" FOREIGN KEY ("template_id") REFERENCES "workflow_templates"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "workflow_sla_rules" ADD CONSTRAINT "workflow_sla_rules_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "workflow_sla_rules" ADD CONSTRAINT "workflow_sla_rules_step_id_fkey" FOREIGN KEY ("step_id") REFERENCES "workflow_steps"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "workflow_sla_rules" ADD CONSTRAINT "workflow_sla_rules_template_id_fkey" FOREIGN KEY ("template_id") REFERENCES "workflow_templates"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "workflow_steps" ADD CONSTRAINT "workflow_steps_version_id_fkey" FOREIGN KEY ("version_id") REFERENCES "workflow_template_versions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "workflow_template_versions" ADD CONSTRAINT "workflow_template_versions_template_id_fkey" FOREIGN KEY ("template_id") REFERENCES "workflow_templates"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "workflow_templates" ADD CONSTRAINT "workflow_templates_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "workforce_forecasts" ADD CONSTRAINT "workforce_forecasts_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
