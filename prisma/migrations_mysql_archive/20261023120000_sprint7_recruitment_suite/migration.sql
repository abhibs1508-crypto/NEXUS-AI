-- CreateTable
CREATE TABLE `job_requisitions` (
    `id` CHAR(36) NOT NULL,
    `organization_id` CHAR(36) NOT NULL,
    `requisition_number` VARCHAR(50) NOT NULL,
    `title` VARCHAR(150) NOT NULL,
    `department_id` CHAR(36) NOT NULL,
    `designation_id` CHAR(36) NULL,
    `hiring_manager_id` CHAR(36) NOT NULL,
    `headcount` INTEGER NOT NULL DEFAULT 1,
    `employment_type` VARCHAR(50) NOT NULL DEFAULT 'FULL_TIME',
    `workplace_type` ENUM('ON_SITE', 'REMOTE', 'HYBRID') NOT NULL DEFAULT 'ON_SITE',
    `min_salary` DOUBLE NULL,
    `max_salary` DOUBLE NULL,
    `currency` VARCHAR(10) NOT NULL DEFAULT 'USD',
    `status` ENUM('DRAFT', 'PENDING_APPROVAL', 'APPROVED', 'REJECTED', 'OPEN', 'ON_HOLD', 'FILLED', 'CANCELLED') NOT NULL DEFAULT 'DRAFT',
    `approved_by_id` CHAR(36) NULL,
    `approved_at` DATETIME(3) NULL,
    `rejection_reason` VARCHAR(500) NULL,
    `target_start_date` DATETIME(3) NULL,
    `job_description` TEXT NULL,
    `skills_required` JSON NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `job_requisitions_organization_id_idx`(`organization_id`),
    INDEX `job_requisitions_department_id_idx`(`department_id`),
    INDEX `job_requisitions_status_idx`(`status`),
    UNIQUE INDEX `job_requisitions_organization_id_requisition_number_key`(`organization_id`, `requisition_number`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `job_postings` (
    `id` CHAR(36) NOT NULL,
    `organization_id` CHAR(36) NOT NULL,
    `requisition_id` CHAR(36) NOT NULL,
    `posting_code` VARCHAR(50) NOT NULL,
    `title` VARCHAR(150) NOT NULL,
    `slug` VARCHAR(200) NOT NULL,
    `description` TEXT NOT NULL,
    `requirements` TEXT NULL,
    `benefits` TEXT NULL,
    `location` VARCHAR(150) NULL,
    `workplace_type` ENUM('ON_SITE', 'REMOTE', 'HYBRID') NOT NULL DEFAULT 'ON_SITE',
    `employment_type` VARCHAR(50) NOT NULL DEFAULT 'FULL_TIME',
    `is_published` BOOLEAN NOT NULL DEFAULT false,
    `is_internal_only` BOOLEAN NOT NULL DEFAULT false,
    `status` ENUM('DRAFT', 'PUBLISHED', 'PAUSED', 'CLOSED', 'ARCHIVED') NOT NULL DEFAULT 'DRAFT',
    `published_at` DATETIME(3) NULL,
    `expires_at` DATETIME(3) NULL,
    `views_count` INTEGER NOT NULL DEFAULT 0,
    `applications_count` INTEGER NOT NULL DEFAULT 0,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `job_postings_organization_id_idx`(`organization_id`),
    INDEX `job_postings_requisition_id_idx`(`requisition_id`),
    INDEX `job_postings_status_idx`(`status`),
    INDEX `job_postings_is_published_idx`(`is_published`),
    UNIQUE INDEX `job_postings_organization_id_posting_code_key`(`organization_id`, `posting_code`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `candidates` (
    `id` CHAR(36) NOT NULL,
    `organization_id` CHAR(36) NOT NULL,
    `first_name` VARCHAR(100) NOT NULL,
    `last_name` VARCHAR(100) NOT NULL,
    `email` VARCHAR(255) NOT NULL,
    `phone` VARCHAR(50) NULL,
    `headline` VARCHAR(255) NULL,
    `summary` TEXT NULL,
    `resume_url` VARCHAR(500) NULL,
    `portfolio_url` VARCHAR(500) NULL,
    `linkedin_url` VARCHAR(500) NULL,
    `github_url` VARCHAR(500) NULL,
    `current_company` VARCHAR(150) NULL,
    `current_title` VARCHAR(150) NULL,
    `experience_years` DOUBLE NULL,
    `skills` JSON NULL,
    `source` ENUM('CAREER_PORTAL', 'LINKEDIN', 'REFERRAL', 'AGENCY', 'INTERNAL', 'DIRECT_SOURCING', 'CAMPUS') NOT NULL DEFAULT 'CAREER_PORTAL',
    `referred_by_id` CHAR(36) NULL,
    `status` ENUM('NEW', 'SCREENING', 'ASSESSMENT', 'INTERVIEWING', 'OFFERED', 'HIRED', 'REJECTED', 'WITHDRAWN') NOT NULL DEFAULT 'NEW',
    `tags` JSON NULL,
    `match_score` DOUBLE NULL,
    `is_blacklisted` BOOLEAN NOT NULL DEFAULT false,
    `converted_employee_id` CHAR(36) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `candidates_organization_id_idx`(`organization_id`),
    INDEX `candidates_email_idx`(`email`),
    INDEX `candidates_status_idx`(`status`),
    UNIQUE INDEX `candidates_converted_employee_id_key`(`converted_employee_id`),
    UNIQUE INDEX `candidates_organization_id_email_key`(`organization_id`, `email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `applications` (
    `id` CHAR(36) NOT NULL,
    `organization_id` CHAR(36) NOT NULL,
    `candidate_id` CHAR(36) NOT NULL,
    `requisition_id` CHAR(36) NOT NULL,
    `job_posting_id` CHAR(36) NULL,
    `application_number` VARCHAR(50) NOT NULL,
    `current_stage` ENUM('SOURCED', 'APPLIED', 'SCREENING', 'ASSESSMENT', 'INTERVIEW', 'OFFER', 'HIRED', 'REJECTED', 'WITHDRAWN') NOT NULL DEFAULT 'APPLIED',
    `stage_index` INTEGER NOT NULL DEFAULT 1,
    `rating` DOUBLE NULL,
    `rejection_reason` VARCHAR(500) NULL,
    `match_score` DOUBLE NULL,
    `status` VARCHAR(32) NOT NULL DEFAULT 'ACTIVE',
    `applied_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `last_activity_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `applications_organization_id_idx`(`organization_id`),
    INDEX `applications_candidate_id_idx`(`candidate_id`),
    INDEX `applications_requisition_id_idx`(`requisition_id`),
    INDEX `applications_current_stage_idx`(`current_stage`),
    UNIQUE INDEX `applications_organization_id_application_number_key`(`organization_id`, `application_number`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `application_stages` (
    `id` CHAR(36) NOT NULL,
    `application_id` CHAR(36) NOT NULL,
    `stage_type` ENUM('SOURCED', 'APPLIED', 'SCREENING', 'ASSESSMENT', 'INTERVIEW', 'OFFER', 'HIRED', 'REJECTED', 'WITHDRAWN') NOT NULL,
    `stage_name` VARCHAR(100) NOT NULL,
    `stage_index` INTEGER NOT NULL,
    `status` VARCHAR(32) NOT NULL DEFAULT 'IN_PROGRESS',
    `notes` TEXT NULL,
    `entered_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `completed_at` DATETIME(3) NULL,
    `changed_by_id` CHAR(36) NULL,

    INDEX `application_stages_application_id_idx`(`application_id`),
    INDEX `application_stages_stage_type_idx`(`stage_type`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `candidate_activities` (
    `id` CHAR(36) NOT NULL,
    `organization_id` CHAR(36) NOT NULL,
    `candidate_id` CHAR(36) NOT NULL,
    `action` VARCHAR(100) NOT NULL,
    `actor_id` CHAR(36) NULL,
    `actor_name` VARCHAR(150) NULL,
    `actor_role` VARCHAR(100) NULL,
    `details` VARCHAR(500) NULL,
    `metadata` JSON NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `candidate_activities_organization_id_idx`(`organization_id`),
    INDEX `candidate_activities_candidate_id_idx`(`candidate_id`),
    INDEX `candidate_activities_created_at_idx`(`created_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `candidate_messages` (
    `id` CHAR(36) NOT NULL,
    `organization_id` CHAR(36) NOT NULL,
    `candidate_id` CHAR(36) NOT NULL,
    `sender_id` CHAR(36) NULL,
    `channel` ENUM('EMAIL', 'SMS', 'WHATSAPP', 'CALL_NOTE') NOT NULL DEFAULT 'EMAIL',
    `type` ENUM('INTERVIEW_INVITE', 'OFFER_LETTER', 'STATUS_UPDATE', 'ASSESSMENT_INVITE', 'REJECTION_NOTICE', 'GENERAL') NOT NULL DEFAULT 'GENERAL',
    `subject` VARCHAR(255) NULL,
    `body` TEXT NOT NULL,
    `status` VARCHAR(32) NOT NULL DEFAULT 'SENT',
    `is_incoming` BOOLEAN NOT NULL DEFAULT false,
    `sent_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `candidate_messages_organization_id_idx`(`organization_id`),
    INDEX `candidate_messages_candidate_id_idx`(`candidate_id`),
    INDEX `candidate_messages_channel_idx`(`channel`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `communication_templates` (
    `id` CHAR(36) NOT NULL,
    `organization_id` CHAR(36) NOT NULL,
    `name` VARCHAR(150) NOT NULL,
    `code` VARCHAR(50) NOT NULL,
    `channel` ENUM('EMAIL', 'SMS', 'WHATSAPP', 'CALL_NOTE') NOT NULL DEFAULT 'EMAIL',
    `type` ENUM('INTERVIEW_INVITE', 'OFFER_LETTER', 'STATUS_UPDATE', 'ASSESSMENT_INVITE', 'REJECTION_NOTICE', 'GENERAL') NOT NULL,
    `subject` VARCHAR(255) NULL,
    `body_template` TEXT NOT NULL,
    `variables` JSON NULL,
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `communication_templates_organization_id_idx`(`organization_id`),
    UNIQUE INDEX `communication_templates_organization_id_code_key`(`organization_id`, `code`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `communication_logs` (
    `id` CHAR(36) NOT NULL,
    `organization_id` CHAR(36) NOT NULL,
    `candidate_id` CHAR(36) NOT NULL,
    `template_id` CHAR(36) NULL,
    `channel` ENUM('EMAIL', 'SMS', 'WHATSAPP', 'CALL_NOTE') NOT NULL,
    `recipient` VARCHAR(255) NOT NULL,
    `status` VARCHAR(32) NOT NULL DEFAULT 'DELIVERED',
    `external_message_id` VARCHAR(100) NULL,
    `metadata` JSON NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `communication_logs_organization_id_idx`(`organization_id`),
    INDEX `communication_logs_candidate_id_idx`(`candidate_id`),
    INDEX `communication_logs_channel_idx`(`channel`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `assessment_templates` (
    `id` CHAR(36) NOT NULL,
    `organization_id` CHAR(36) NOT NULL,
    `title` VARCHAR(150) NOT NULL,
    `type` ENUM('CODING', 'TECHNICAL_MCQ', 'APTITUDE', 'BEHAVIORAL', 'LANGUAGE') NOT NULL DEFAULT 'TECHNICAL_MCQ',
    `duration_minutes` INTEGER NOT NULL DEFAULT 60,
    `passing_score` DOUBLE NOT NULL DEFAULT 70.0,
    `description` TEXT NULL,
    `instructions` TEXT NULL,
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `assessment_templates_organization_id_idx`(`organization_id`),
    INDEX `assessment_templates_type_idx`(`type`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `assessment_questions` (
    `id` CHAR(36) NOT NULL,
    `template_id` CHAR(36) NOT NULL,
    `question_type` ENUM('SINGLE_CHOICE', 'MULTIPLE_CHOICE', 'CODING_CHALLENGE', 'TEXT_ESSAY') NOT NULL DEFAULT 'MULTIPLE_CHOICE',
    `question_text` TEXT NOT NULL,
    `options` JSON NULL,
    `correct_answer` TEXT NULL,
    `points` DOUBLE NOT NULL DEFAULT 10.0,
    `difficulty` VARCHAR(32) NOT NULL DEFAULT 'MEDIUM',
    `order_index` INTEGER NOT NULL DEFAULT 0,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `assessment_questions_template_id_idx`(`template_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `assessments` (
    `id` CHAR(36) NOT NULL,
    `organization_id` CHAR(36) NOT NULL,
    `application_id` CHAR(36) NOT NULL,
    `template_id` CHAR(36) NOT NULL,
    `assessment_type` ENUM('CODING', 'TECHNICAL_MCQ', 'APTITUDE', 'BEHAVIORAL', 'LANGUAGE') NOT NULL,
    `status` ENUM('PENDING', 'IN_PROGRESS', 'COMPLETED', 'EXPIRED', 'CANCELLED') NOT NULL DEFAULT 'PENDING',
    `invitation_token` VARCHAR(100) NOT NULL,
    `expires_at` DATETIME(3) NOT NULL,
    `score` DOUBLE NULL,
    `percentage` DOUBLE NULL,
    `passed` BOOLEAN NULL,
    `feedback` TEXT NULL,
    `started_at` DATETIME(3) NULL,
    `completed_at` DATETIME(3) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `assessments_organization_id_idx`(`organization_id`),
    INDEX `assessments_application_id_idx`(`application_id`),
    INDEX `assessments_template_id_idx`(`template_id`),
    INDEX `assessments_status_idx`(`status`),
    UNIQUE INDEX `assessments_invitation_token_key`(`invitation_token`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `assessment_attempts` (
    `id` CHAR(36) NOT NULL,
    `assessment_id` CHAR(36) NOT NULL,
    `attempt_number` INTEGER NOT NULL DEFAULT 1,
    `answers` JSON NULL,
    `code_submissions` JSON NULL,
    `time_spent_seconds` INTEGER NOT NULL DEFAULT 0,
    `submitted_at` DATETIME(3) NULL,

    INDEX `assessment_attempts_assessment_id_idx`(`assessment_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `assessment_results` (
    `id` CHAR(36) NOT NULL,
    `assessment_id` CHAR(36) NOT NULL,
    `total_questions` INTEGER NOT NULL,
    `correct_answers` INTEGER NOT NULL,
    `score_earned` DOUBLE NOT NULL,
    `max_score` DOUBLE NOT NULL,
    `percentage` DOUBLE NOT NULL,
    `passed` BOOLEAN NOT NULL,
    `breakdown` JSON NULL,
    `evaluator_notes` TEXT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `assessment_results_assessment_id_key`(`assessment_id`),
    INDEX `assessment_results_assessment_id_idx`(`assessment_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `interview_schedules` (
    `id` CHAR(36) NOT NULL,
    `organization_id` CHAR(36) NOT NULL,
    `application_id` CHAR(36) NOT NULL,
    `round_number` INTEGER NOT NULL DEFAULT 1,
    `round_type` ENUM('INITIAL_SCREEN', 'TECHNICAL', 'SYSTEM_DESIGN', 'MANAGERIAL', 'CULTURE_FIT', 'EXECUTIVE') NOT NULL DEFAULT 'TECHNICAL',
    `title` VARCHAR(150) NOT NULL,
    `scheduled_start_time` DATETIME(3) NOT NULL,
    `scheduled_end_time` DATETIME(3) NOT NULL,
    `meeting_link` VARCHAR(500) NULL,
    `meeting_location` VARCHAR(200) NULL,
    `status` ENUM('SCHEDULED', 'RESCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'NO_SHOW') NOT NULL DEFAULT 'SCHEDULED',
    `calendar_event_id` VARCHAR(100) NULL,
    `notes` TEXT NULL,
    `completed_at` DATETIME(3) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `interview_schedules_organization_id_idx`(`organization_id`),
    INDEX `interview_schedules_application_id_idx`(`application_id`),
    INDEX `interview_schedules_status_idx`(`status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `interview_panel_members` (
    `id` CHAR(36) NOT NULL,
    `interview_id` CHAR(36) NOT NULL,
    `employee_id` CHAR(36) NOT NULL,
    `is_lead` BOOLEAN NOT NULL DEFAULT false,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `interview_panel_members_interview_id_idx`(`interview_id`),
    INDEX `interview_panel_members_employee_id_idx`(`employee_id`),
    UNIQUE INDEX `interview_panel_members_interview_id_employee_id_key`(`interview_id`, `employee_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `interview_feedbacks` (
    `id` CHAR(36) NOT NULL,
    `interview_id` CHAR(36) NOT NULL,
    `panel_member_id` CHAR(36) NOT NULL,
    `recommendation` ENUM('STRONG_HIRE', 'HIRE', 'LEAN_HIRE', 'LEAN_NO_HIRE', 'NO_HIRE', 'STRONG_NO_HIRE') NOT NULL DEFAULT 'HIRE',
    `technical_rating` DOUBLE NOT NULL,
    `communication_rating` DOUBLE NOT NULL,
    `problem_solving_rating` DOUBLE NOT NULL,
    `culture_fit_rating` DOUBLE NOT NULL,
    `overall_rating` DOUBLE NOT NULL,
    `strengths` TEXT NULL,
    `weaknesses` TEXT NULL,
    `comments` TEXT NULL,
    `submitted_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `interview_feedbacks_interview_id_idx`(`interview_id`),
    INDEX `interview_feedbacks_panel_member_id_idx`(`panel_member_id`),
    UNIQUE INDEX `interview_feedbacks_interview_id_panel_member_id_key`(`interview_id`, `panel_member_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `job_offers` (
    `id` CHAR(36) NOT NULL,
    `organization_id` CHAR(36) NOT NULL,
    `application_id` CHAR(36) NOT NULL,
    `offer_number` VARCHAR(50) NOT NULL,
    `base_salary` DOUBLE NOT NULL,
    `variable_bonus` DOUBLE NULL DEFAULT 0,
    `signing_bonus` DOUBLE NULL DEFAULT 0,
    `stock_options` DOUBLE NULL DEFAULT 0,
    `total_compensation` DOUBLE NOT NULL,
    `currency` VARCHAR(10) NOT NULL DEFAULT 'USD',
    `designation_title` VARCHAR(150) NOT NULL,
    `target_joining_date` DATETIME(3) NOT NULL,
    `expiry_date` DATETIME(3) NOT NULL,
    `status` ENUM('DRAFT', 'PENDING_APPROVAL', 'APPROVED', 'EXTENDED', 'ACCEPTED', 'DECLINED', 'RESCINDED', 'EXPIRED') NOT NULL DEFAULT 'DRAFT',
    `offer_letter_url` VARCHAR(500) NULL,
    `acceptance_probability` DOUBLE NULL,
    `candidate_comments` TEXT NULL,
    `rescind_reason` VARCHAR(500) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `job_offers_organization_id_idx`(`organization_id`),
    INDEX `job_offers_status_idx`(`status`),
    UNIQUE INDEX `job_offers_application_id_key`(`application_id`),
    UNIQUE INDEX `job_offers_organization_id_offer_number_key`(`organization_id`, `offer_number`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `offer_approvals` (
    `id` CHAR(36) NOT NULL,
    `offer_id` CHAR(36) NOT NULL,
    `approver_role` ENUM('HIRING_MANAGER', 'DEPARTMENT_HEAD', 'FINANCE_DIRECTOR', 'HR_DIRECTOR', 'VP_TALENT') NOT NULL,
    `approver_id` CHAR(36) NOT NULL,
    `approval_order` INTEGER NOT NULL DEFAULT 1,
    `status` ENUM('PENDING', 'APPROVED', 'REJECTED') NOT NULL DEFAULT 'PENDING',
    `comments` VARCHAR(500) NULL,
    `action_date` DATETIME(3) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `offer_approvals_offer_id_idx`(`offer_id`),
    INDEX `offer_approvals_approver_id_idx`(`approver_id`),
    UNIQUE INDEX `offer_approvals_offer_id_approver_role_key`(`offer_id`, `approver_role`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `employee_referrals` (
    `id` CHAR(36) NOT NULL,
    `organization_id` CHAR(36) NOT NULL,
    `job_posting_id` CHAR(36) NOT NULL,
    `referrer_id` CHAR(36) NOT NULL,
    `candidate_name` VARCHAR(150) NOT NULL,
    `candidate_email` VARCHAR(255) NOT NULL,
    `candidate_phone` VARCHAR(50) NULL,
    `relationship` VARCHAR(100) NULL,
    `resume_url` VARCHAR(500) NULL,
    `notes` TEXT NULL,
    `bonus_amount` DOUBLE NULL,
    `bonus_status` ENUM('ELIGIBLE', 'PENDING_CONFIRMATION', 'APPROVED', 'PAID', 'CANCELLED') NOT NULL DEFAULT 'ELIGIBLE',
    `bonus_paid_at` DATETIME(3) NULL,
    `candidate_id` CHAR(36) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `employee_referrals_organization_id_idx`(`organization_id`),
    INDEX `employee_referrals_job_posting_id_idx`(`job_posting_id`),
    INDEX `employee_referrals_referrer_id_idx`(`referrer_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `talent_pools` (
    `id` CHAR(36) NOT NULL,
    `organization_id` CHAR(36) NOT NULL,
    `name` VARCHAR(150) NOT NULL,
    `description` VARCHAR(500) NULL,
    `tags` JSON NULL,
    `candidate_count` INTEGER NOT NULL DEFAULT 0,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `talent_pools_organization_id_idx`(`organization_id`),
    UNIQUE INDEX `talent_pools_organization_id_name_key`(`organization_id`, `name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `talent_pool_members` (
    `id` CHAR(36) NOT NULL,
    `pool_id` CHAR(36) NOT NULL,
    `candidate_id` CHAR(36) NOT NULL,
    `added_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `notes` VARCHAR(500) NULL,

    INDEX `talent_pool_members_pool_id_idx`(`pool_id`),
    INDEX `talent_pool_members_candidate_id_idx`(`candidate_id`),
    UNIQUE INDEX `talent_pool_members_pool_id_candidate_id_key`(`pool_id`, `candidate_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `recruiters` (
    `id` CHAR(36) NOT NULL,
    `organization_id` CHAR(36) NOT NULL,
    `employee_id` CHAR(36) NOT NULL,
    `title` VARCHAR(100) NOT NULL DEFAULT 'Talent Acquisition Specialist',
    `assigned_requisitions` INTEGER NOT NULL DEFAULT 0,
    `active_candidates` INTEGER NOT NULL DEFAULT 0,
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `recruiters_organization_id_idx`(`organization_id`),
    INDEX `recruiters_employee_id_idx`(`employee_id`),
    UNIQUE INDEX `recruiters_employee_id_key`(`employee_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `recruiter_metrics` (
    `id` CHAR(36) NOT NULL,
    `recruiter_id` CHAR(36) NOT NULL,
    `period` VARCHAR(20) NOT NULL,
    `positions_managed` INTEGER NOT NULL DEFAULT 0,
    `candidates_reviewed` INTEGER NOT NULL DEFAULT 0,
    `interviews_scheduled` INTEGER NOT NULL DEFAULT 0,
    `offers_released` INTEGER NOT NULL DEFAULT 0,
    `hires_completed` INTEGER NOT NULL DEFAULT 0,
    `time_to_hire_days` DOUBLE NOT NULL DEFAULT 0,
    `offer_acceptance_rate` DOUBLE NOT NULL DEFAULT 0,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `recruiter_metrics_recruiter_id_idx`(`recruiter_id`),
    UNIQUE INDEX `recruiter_metrics_recruiter_id_period_key`(`recruiter_id`, `period`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `internal_job_postings` (
    `id` CHAR(36) NOT NULL,
    `organization_id` CHAR(36) NOT NULL,
    `job_posting_id` CHAR(36) NOT NULL,
    `min_tenure_months` INTEGER NOT NULL DEFAULT 6,
    `min_performance_rating` DOUBLE NOT NULL DEFAULT 3.0,
    `requires_manager_approval` BOOLEAN NOT NULL DEFAULT true,
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `internal_job_postings_organization_id_idx`(`organization_id`),
    INDEX `internal_job_postings_job_posting_id_idx`(`job_posting_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `internal_applications` (
    `id` CHAR(36) NOT NULL,
    `organization_id` CHAR(36) NOT NULL,
    `internal_posting_id` CHAR(36) NOT NULL,
    `employee_id` CHAR(36) NOT NULL,
    `current_manager_approved` BOOLEAN NULL,
    `manager_approval_notes` VARCHAR(500) NULL,
    `cover_letter` TEXT NULL,
    `status` VARCHAR(32) NOT NULL DEFAULT 'SUBMITTED',
    `applied_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `internal_applications_organization_id_idx`(`organization_id`),
    INDEX `internal_applications_internal_posting_id_idx`(`internal_posting_id`),
    INDEX `internal_applications_employee_id_idx`(`employee_id`),
    UNIQUE INDEX `internal_applications_internal_posting_id_employee_id_key`(`internal_posting_id`, `employee_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `career_moves` (
    `id` CHAR(36) NOT NULL,
    `organization_id` CHAR(36) NOT NULL,
    `employee_id` CHAR(36) NOT NULL,
    `move_type` ENUM('PROMOTION', 'LATERAL_TRANSFER', 'DEPARTMENT_CHANGE', 'INTERNATIONAL_RELOCATION') NOT NULL DEFAULT 'PROMOTION',
    `from_department_id` CHAR(36) NULL,
    `to_department_id` CHAR(36) NOT NULL,
    `from_designation_id` CHAR(36) NULL,
    `to_designation_id` CHAR(36) NOT NULL,
    `effective_date` DATETIME(3) NOT NULL,
    `notes` TEXT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `career_moves_organization_id_idx`(`organization_id`),
    INDEX `career_moves_employee_id_idx`(`employee_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `succession_plans` (
    `id` CHAR(36) NOT NULL,
    `organization_id` CHAR(36) NOT NULL,
    `designation_id` CHAR(36) NOT NULL,
    `current_incumbent_id` CHAR(36) NULL,
    `criticality` VARCHAR(32) NOT NULL DEFAULT 'HIGH',
    `risk_of_vacancy` VARCHAR(32) NOT NULL DEFAULT 'MEDIUM',
    `impact_of_vacancy` VARCHAR(32) NOT NULL DEFAULT 'HIGH',
    `emergency_successor_id` CHAR(36) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `succession_plans_organization_id_idx`(`organization_id`),
    INDEX `succession_plans_designation_id_idx`(`designation_id`),
    UNIQUE INDEX `succession_plans_organization_id_designation_id_key`(`organization_id`, `designation_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `succession_candidates` (
    `id` CHAR(36) NOT NULL,
    `plan_id` CHAR(36) NOT NULL,
    `employee_id` CHAR(36) NOT NULL,
    `readiness` ENUM('READY_NOW', 'READY_IN_1_YEAR', 'READY_IN_2_YEARS', 'HIGH_POTENTIAL_FUTURE') NOT NULL DEFAULT 'READY_IN_1_YEAR',
    `readiness_score` DOUBLE NOT NULL DEFAULT 75.0,
    `development_plan` TEXT NULL,
    `nomination_notes` TEXT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `succession_candidates_plan_id_idx`(`plan_id`),
    INDEX `succession_candidates_employee_id_idx`(`employee_id`),
    UNIQUE INDEX `succession_candidates_plan_id_employee_id_key`(`plan_id`, `employee_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `onboarding_workflows` (
    `id` CHAR(36) NOT NULL,
    `organization_id` CHAR(36) NOT NULL,
    `candidate_id` CHAR(36) NULL,
    `employee_id` CHAR(36) NULL,
    `start_date` DATETIME(3) NOT NULL,
    `target_completion_date` DATETIME(3) NOT NULL,
    `actual_completion_date` DATETIME(3) NULL,
    `status` ENUM('PRE_BOARDING', 'IN_PROGRESS', 'COMPLETED', 'DELAYED', 'CANCELLED') NOT NULL DEFAULT 'PRE_BOARDING',
    `progress_percentage` DOUBLE NOT NULL DEFAULT 0,
    `buddy_id` CHAR(36) NULL,
    `it_admin_id` CHAR(36) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `onboarding_workflows_organization_id_idx`(`organization_id`),
    INDEX `onboarding_workflows_candidate_id_idx`(`candidate_id`),
    INDEX `onboarding_workflows_employee_id_idx`(`employee_id`),
    INDEX `onboarding_workflows_status_idx`(`status`),
    UNIQUE INDEX `onboarding_workflows_employee_id_key`(`employee_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `onboarding_tasks` (
    `id` CHAR(36) NOT NULL,
    `workflow_id` CHAR(36) NOT NULL,
    `title` VARCHAR(150) NOT NULL,
    `description` TEXT NULL,
    `category` ENUM('DOCUMENTATION', 'HARDWARE_PROVISIONING', 'SOFTWARE_ACCESS', 'TRAINING_COMPLIANCE', 'TEAM_INTRODUCTION', 'BENEFITS_ENROLLMENT') NOT NULL DEFAULT 'DOCUMENTATION',
    `assigned_role` ENUM('CANDIDATE', 'HR', 'IT_ADMIN', 'HIRING_MANAGER', 'BUDDY') NOT NULL DEFAULT 'CANDIDATE',
    `assignee_id` CHAR(36) NULL,
    `due_date` DATETIME(3) NOT NULL,
    `status` ENUM('PENDING', 'SUBMITTED', 'IN_REVIEW', 'COMPLETED', 'REJECTED', 'SKIPPED') NOT NULL DEFAULT 'PENDING',
    `requires_document` BOOLEAN NOT NULL DEFAULT false,
    `document_url` VARCHAR(500) NULL,
    `verified_by_id` CHAR(36) NULL,
    `verified_at` DATETIME(3) NULL,
    `order_index` INTEGER NOT NULL DEFAULT 0,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `onboarding_tasks_workflow_id_idx`(`workflow_id`),
    INDEX `onboarding_tasks_assignee_id_idx`(`assignee_id`),
    INDEX `onboarding_tasks_status_idx`(`status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `hiring_analytics_snapshots` (
    `id` CHAR(36) NOT NULL,
    `organization_id` CHAR(36) NOT NULL,
    `snapshot_date` DATE NOT NULL,
    `total_requisitions` INTEGER NOT NULL DEFAULT 0,
    `open_requisitions` INTEGER NOT NULL DEFAULT 0,
    `total_candidates` INTEGER NOT NULL DEFAULT 0,
    `active_applications` INTEGER NOT NULL DEFAULT 0,
    `interviews_conducted` INTEGER NOT NULL DEFAULT 0,
    `offers_extended` INTEGER NOT NULL DEFAULT 0,
    `offers_accepted` INTEGER NOT NULL DEFAULT 0,
    `hires_completed` INTEGER NOT NULL DEFAULT 0,
    `avg_time_to_fill_days` DOUBLE NOT NULL DEFAULT 0,
    `offer_acceptance_rate` DOUBLE NOT NULL DEFAULT 0,
    `diversity_ratio` DOUBLE NULL DEFAULT 0,
    `source_breakdown` JSON NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `hiring_analytics_snapshots_organization_id_idx`(`organization_id`),
    INDEX `hiring_analytics_snapshots_snapshot_date_idx`(`snapshot_date`),
    UNIQUE INDEX `hiring_analytics_snapshots_organization_id_snapshot_date_key`(`organization_id`, `snapshot_date`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `job_requisitions` ADD CONSTRAINT `job_requisitions_organization_id_fkey` FOREIGN KEY (`organization_id`) REFERENCES `organizations`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `job_requisitions` ADD CONSTRAINT `job_requisitions_department_id_fkey` FOREIGN KEY (`department_id`) REFERENCES `departments`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `job_requisitions` ADD CONSTRAINT `job_requisitions_designation_id_fkey` FOREIGN KEY (`designation_id`) REFERENCES `designations`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `job_requisitions` ADD CONSTRAINT `job_requisitions_hiring_manager_id_fkey` FOREIGN KEY (`hiring_manager_id`) REFERENCES `employees`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `job_requisitions` ADD CONSTRAINT `job_requisitions_approved_by_id_fkey` FOREIGN KEY (`approved_by_id`) REFERENCES `employees`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `job_postings` ADD CONSTRAINT `job_postings_organization_id_fkey` FOREIGN KEY (`organization_id`) REFERENCES `organizations`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `job_postings` ADD CONSTRAINT `job_postings_requisition_id_fkey` FOREIGN KEY (`requisition_id`) REFERENCES `job_requisitions`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `candidates` ADD CONSTRAINT `candidates_organization_id_fkey` FOREIGN KEY (`organization_id`) REFERENCES `organizations`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `candidates` ADD CONSTRAINT `candidates_referred_by_id_fkey` FOREIGN KEY (`referred_by_id`) REFERENCES `employees`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `candidates` ADD CONSTRAINT `candidates_converted_employee_id_fkey` FOREIGN KEY (`converted_employee_id`) REFERENCES `employees`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `applications` ADD CONSTRAINT `applications_organization_id_fkey` FOREIGN KEY (`organization_id`) REFERENCES `organizations`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `applications` ADD CONSTRAINT `applications_candidate_id_fkey` FOREIGN KEY (`candidate_id`) REFERENCES `candidates`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `applications` ADD CONSTRAINT `applications_requisition_id_fkey` FOREIGN KEY (`requisition_id`) REFERENCES `job_requisitions`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `applications` ADD CONSTRAINT `applications_job_posting_id_fkey` FOREIGN KEY (`job_posting_id`) REFERENCES `job_postings`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `application_stages` ADD CONSTRAINT `application_stages_application_id_fkey` FOREIGN KEY (`application_id`) REFERENCES `applications`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `application_stages` ADD CONSTRAINT `application_stages_changed_by_id_fkey` FOREIGN KEY (`changed_by_id`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `candidate_activities` ADD CONSTRAINT `candidate_activities_organization_id_fkey` FOREIGN KEY (`organization_id`) REFERENCES `organizations`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `candidate_activities` ADD CONSTRAINT `candidate_activities_candidate_id_fkey` FOREIGN KEY (`candidate_id`) REFERENCES `candidates`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `candidate_activities` ADD CONSTRAINT `candidate_activities_actor_id_fkey` FOREIGN KEY (`actor_id`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `candidate_messages` ADD CONSTRAINT `candidate_messages_organization_id_fkey` FOREIGN KEY (`organization_id`) REFERENCES `organizations`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `candidate_messages` ADD CONSTRAINT `candidate_messages_candidate_id_fkey` FOREIGN KEY (`candidate_id`) REFERENCES `candidates`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `candidate_messages` ADD CONSTRAINT `candidate_messages_sender_id_fkey` FOREIGN KEY (`sender_id`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `communication_templates` ADD CONSTRAINT `communication_templates_organization_id_fkey` FOREIGN KEY (`organization_id`) REFERENCES `organizations`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `communication_logs` ADD CONSTRAINT `communication_logs_organization_id_fkey` FOREIGN KEY (`organization_id`) REFERENCES `organizations`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `communication_logs` ADD CONSTRAINT `communication_logs_candidate_id_fkey` FOREIGN KEY (`candidate_id`) REFERENCES `candidates`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `communication_logs` ADD CONSTRAINT `communication_logs_template_id_fkey` FOREIGN KEY (`template_id`) REFERENCES `communication_templates`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `assessment_templates` ADD CONSTRAINT `assessment_templates_organization_id_fkey` FOREIGN KEY (`organization_id`) REFERENCES `organizations`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `assessment_questions` ADD CONSTRAINT `assessment_questions_template_id_fkey` FOREIGN KEY (`template_id`) REFERENCES `assessment_templates`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `assessments` ADD CONSTRAINT `assessments_organization_id_fkey` FOREIGN KEY (`organization_id`) REFERENCES `organizations`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `assessments` ADD CONSTRAINT `assessments_application_id_fkey` FOREIGN KEY (`application_id`) REFERENCES `applications`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `assessments` ADD CONSTRAINT `assessments_template_id_fkey` FOREIGN KEY (`template_id`) REFERENCES `assessment_templates`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `assessment_attempts` ADD CONSTRAINT `assessment_attempts_assessment_id_fkey` FOREIGN KEY (`assessment_id`) REFERENCES `assessments`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `assessment_results` ADD CONSTRAINT `assessment_results_assessment_id_fkey` FOREIGN KEY (`assessment_id`) REFERENCES `assessments`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `interview_schedules` ADD CONSTRAINT `interview_schedules_organization_id_fkey` FOREIGN KEY (`organization_id`) REFERENCES `organizations`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `interview_schedules` ADD CONSTRAINT `interview_schedules_application_id_fkey` FOREIGN KEY (`application_id`) REFERENCES `applications`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `interview_panel_members` ADD CONSTRAINT `interview_panel_members_interview_id_fkey` FOREIGN KEY (`interview_id`) REFERENCES `interview_schedules`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `interview_panel_members` ADD CONSTRAINT `interview_panel_members_employee_id_fkey` FOREIGN KEY (`employee_id`) REFERENCES `employees`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `interview_feedbacks` ADD CONSTRAINT `interview_feedbacks_interview_id_fkey` FOREIGN KEY (`interview_id`) REFERENCES `interview_schedules`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `interview_feedbacks` ADD CONSTRAINT `interview_feedbacks_panel_member_id_fkey` FOREIGN KEY (`panel_member_id`) REFERENCES `employees`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `job_offers` ADD CONSTRAINT `job_offers_organization_id_fkey` FOREIGN KEY (`organization_id`) REFERENCES `organizations`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `job_offers` ADD CONSTRAINT `job_offers_application_id_fkey` FOREIGN KEY (`application_id`) REFERENCES `applications`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `offer_approvals` ADD CONSTRAINT `offer_approvals_offer_id_fkey` FOREIGN KEY (`offer_id`) REFERENCES `job_offers`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `offer_approvals` ADD CONSTRAINT `offer_approvals_approver_id_fkey` FOREIGN KEY (`approver_id`) REFERENCES `employees`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `employee_referrals` ADD CONSTRAINT `employee_referrals_organization_id_fkey` FOREIGN KEY (`organization_id`) REFERENCES `organizations`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `employee_referrals` ADD CONSTRAINT `employee_referrals_job_posting_id_fkey` FOREIGN KEY (`job_posting_id`) REFERENCES `job_postings`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `employee_referrals` ADD CONSTRAINT `employee_referrals_referrer_id_fkey` FOREIGN KEY (`referrer_id`) REFERENCES `employees`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `employee_referrals` ADD CONSTRAINT `employee_referrals_candidate_id_fkey` FOREIGN KEY (`candidate_id`) REFERENCES `candidates`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `talent_pools` ADD CONSTRAINT `talent_pools_organization_id_fkey` FOREIGN KEY (`organization_id`) REFERENCES `organizations`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `talent_pool_members` ADD CONSTRAINT `talent_pool_members_pool_id_fkey` FOREIGN KEY (`pool_id`) REFERENCES `talent_pools`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `talent_pool_members` ADD CONSTRAINT `talent_pool_members_candidate_id_fkey` FOREIGN KEY (`candidate_id`) REFERENCES `candidates`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `recruiters` ADD CONSTRAINT `recruiters_organization_id_fkey` FOREIGN KEY (`organization_id`) REFERENCES `organizations`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `recruiters` ADD CONSTRAINT `recruiters_employee_id_fkey` FOREIGN KEY (`employee_id`) REFERENCES `employees`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `recruiter_metrics` ADD CONSTRAINT `recruiter_metrics_recruiter_id_fkey` FOREIGN KEY (`recruiter_id`) REFERENCES `recruiters`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `internal_job_postings` ADD CONSTRAINT `internal_job_postings_organization_id_fkey` FOREIGN KEY (`organization_id`) REFERENCES `organizations`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `internal_job_postings` ADD CONSTRAINT `internal_job_postings_job_posting_id_fkey` FOREIGN KEY (`job_posting_id`) REFERENCES `job_postings`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `internal_applications` ADD CONSTRAINT `internal_applications_organization_id_fkey` FOREIGN KEY (`organization_id`) REFERENCES `organizations`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `internal_applications` ADD CONSTRAINT `internal_applications_internal_posting_id_fkey` FOREIGN KEY (`internal_posting_id`) REFERENCES `internal_job_postings`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `internal_applications` ADD CONSTRAINT `internal_applications_employee_id_fkey` FOREIGN KEY (`employee_id`) REFERENCES `employees`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `career_moves` ADD CONSTRAINT `career_moves_organization_id_fkey` FOREIGN KEY (`organization_id`) REFERENCES `organizations`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `career_moves` ADD CONSTRAINT `career_moves_employee_id_fkey` FOREIGN KEY (`employee_id`) REFERENCES `employees`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `career_moves` ADD CONSTRAINT `career_moves_from_department_id_fkey` FOREIGN KEY (`from_department_id`) REFERENCES `departments`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `career_moves` ADD CONSTRAINT `career_moves_to_department_id_fkey` FOREIGN KEY (`to_department_id`) REFERENCES `departments`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `career_moves` ADD CONSTRAINT `career_moves_from_designation_id_fkey` FOREIGN KEY (`from_designation_id`) REFERENCES `designations`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `career_moves` ADD CONSTRAINT `career_moves_to_designation_id_fkey` FOREIGN KEY (`to_designation_id`) REFERENCES `designations`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `succession_plans` ADD CONSTRAINT `succession_plans_organization_id_fkey` FOREIGN KEY (`organization_id`) REFERENCES `organizations`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `succession_plans` ADD CONSTRAINT `succession_plans_designation_id_fkey` FOREIGN KEY (`designation_id`) REFERENCES `designations`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `succession_plans` ADD CONSTRAINT `succession_plans_current_incumbent_id_fkey` FOREIGN KEY (`current_incumbent_id`) REFERENCES `employees`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `succession_plans` ADD CONSTRAINT `succession_plans_emergency_successor_id_fkey` FOREIGN KEY (`emergency_successor_id`) REFERENCES `employees`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `succession_candidates` ADD CONSTRAINT `succession_candidates_plan_id_fkey` FOREIGN KEY (`plan_id`) REFERENCES `succession_plans`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `succession_candidates` ADD CONSTRAINT `succession_candidates_employee_id_fkey` FOREIGN KEY (`employee_id`) REFERENCES `employees`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `onboarding_workflows` ADD CONSTRAINT `onboarding_workflows_organization_id_fkey` FOREIGN KEY (`organization_id`) REFERENCES `organizations`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `onboarding_workflows` ADD CONSTRAINT `onboarding_workflows_candidate_id_fkey` FOREIGN KEY (`candidate_id`) REFERENCES `candidates`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `onboarding_workflows` ADD CONSTRAINT `onboarding_workflows_employee_id_fkey` FOREIGN KEY (`employee_id`) REFERENCES `employees`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `onboarding_workflows` ADD CONSTRAINT `onboarding_workflows_buddy_id_fkey` FOREIGN KEY (`buddy_id`) REFERENCES `employees`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `onboarding_workflows` ADD CONSTRAINT `onboarding_workflows_it_admin_id_fkey` FOREIGN KEY (`it_admin_id`) REFERENCES `employees`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `onboarding_tasks` ADD CONSTRAINT `onboarding_tasks_workflow_id_fkey` FOREIGN KEY (`workflow_id`) REFERENCES `onboarding_workflows`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `onboarding_tasks` ADD CONSTRAINT `onboarding_tasks_assignee_id_fkey` FOREIGN KEY (`assignee_id`) REFERENCES `employees`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `onboarding_tasks` ADD CONSTRAINT `onboarding_tasks_verified_by_id_fkey` FOREIGN KEY (`verified_by_id`) REFERENCES `employees`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `hiring_analytics_snapshots` ADD CONSTRAINT `hiring_analytics_snapshots_organization_id_fkey` FOREIGN KEY (`organization_id`) REFERENCES `organizations`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
