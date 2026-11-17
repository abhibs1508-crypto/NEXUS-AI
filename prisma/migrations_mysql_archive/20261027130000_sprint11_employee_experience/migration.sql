-- ============================================================================
-- SPRINT 11 MIGRATION: Employee Experience Platform (EXP) & Engagement Platform
-- ============================================================================

CREATE TABLE IF NOT EXISTS `announcements` (
  `id` CHAR(36) NOT NULL,
  `organization_id` CHAR(36) NOT NULL,
  `author_id` CHAR(36) NOT NULL,
  `title` VARCHAR(255) NOT NULL,
  `content` TEXT NOT NULL,
  `priority` ENUM('LOW', 'NORMAL', 'HIGH', 'CRITICAL') NOT NULL DEFAULT 'NORMAL',
  `status` ENUM('DRAFT', 'PUBLISHED', 'SCHEDULED', 'ARCHIVED') NOT NULL DEFAULT 'DRAFT',
  `is_pinned` BOOLEAN NOT NULL DEFAULT FALSE,
  `requires_acknowledgement` BOOLEAN NOT NULL DEFAULT FALSE,
  `target_scope` VARCHAR(50) NOT NULL DEFAULT 'ALL',
  `scheduled_at` DATETIME(3) NULL,
  `published_at` DATETIME(3) NULL,
  `expires_at` DATETIME(3) NULL,
  `read_count` INT NOT NULL DEFAULT 0,
  `acknowledgement_count` INT NOT NULL DEFAULT 0,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NOT NULL,
  PRIMARY KEY (`id`),
  INDEX `announcements_organization_id_status_idx` (`organization_id`, `status`),
  INDEX `announcements_organization_id_published_at_idx` (`organization_id`, `published_at`),
  CONSTRAINT `announcements_organization_id_fkey` FOREIGN KEY (`organization_id`) REFERENCES `organizations`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `announcement_audiences` (
  `id` CHAR(36) NOT NULL,
  `announcement_id` CHAR(36) NOT NULL,
  `target_type` VARCHAR(50) NOT NULL,
  `target_id` VARCHAR(100) NULL,
  `user_id` CHAR(36) NULL,
  `read_at` DATETIME(3) NULL,
  `acknowledged_at` DATETIME(3) NULL,
  PRIMARY KEY (`id`),
  INDEX `announcement_audiences_announcement_id_idx` (`announcement_id`),
  INDEX `announcement_audiences_user_id_idx` (`user_id`),
  CONSTRAINT `announcement_audiences_announcement_id_fkey` FOREIGN KEY (`announcement_id`) REFERENCES `announcements`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `announcement_attachments` (
  `id` CHAR(36) NOT NULL,
  `announcement_id` CHAR(36) NOT NULL,
  `file_name` VARCHAR(255) NOT NULL,
  `file_url` VARCHAR(500) NOT NULL,
  `file_size` INT NOT NULL,
  `file_type` VARCHAR(100) NOT NULL,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  INDEX `announcement_attachments_announcement_id_idx` (`announcement_id`),
  CONSTRAINT `announcement_attachments_announcement_id_fkey` FOREIGN KEY (`announcement_id`) REFERENCES `announcements`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `company_feed_posts` (
  `id` CHAR(36) NOT NULL,
  `organization_id` CHAR(36) NOT NULL,
  `author_id` CHAR(36) NOT NULL,
  `content` TEXT NOT NULL,
  `feed_type` ENUM('PUBLIC', 'DEPARTMENT', 'PRIVATE_GROUP', 'LEADERSHIP') NOT NULL DEFAULT 'PUBLIC',
  `department_id` CHAR(36) NULL,
  `group_id` CHAR(36) NULL,
  `is_pinned` BOOLEAN NOT NULL DEFAULT FALSE,
  `like_count` INT NOT NULL DEFAULT 0,
  `comment_count` INT NOT NULL DEFAULT 0,
  `media_urls` JSON NULL,
  `tags` JSON NULL,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NOT NULL,
  PRIMARY KEY (`id`),
  INDEX `company_feed_posts_organization_id_feed_type_idx` (`organization_id`, `feed_type`),
  INDEX `company_feed_posts_author_id_idx` (`author_id`),
  INDEX `company_feed_posts_created_at_idx` (`created_at`),
  CONSTRAINT `company_feed_posts_organization_id_fkey` FOREIGN KEY (`organization_id`) REFERENCES `organizations`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `feed_comments` (
  `id` CHAR(36) NOT NULL,
  `post_id` CHAR(36) NOT NULL,
  `author_id` CHAR(36) NOT NULL,
  `content` TEXT NOT NULL,
  `parent_id` CHAR(36) NULL,
  `like_count` INT NOT NULL DEFAULT 0,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NOT NULL,
  PRIMARY KEY (`id`),
  INDEX `feed_comments_post_id_idx` (`post_id`),
  INDEX `feed_comments_author_id_idx` (`author_id`),
  CONSTRAINT `feed_comments_post_id_fkey` FOREIGN KEY (`post_id`) REFERENCES `company_feed_posts`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `feed_reactions` (
  `id` CHAR(36) NOT NULL,
  `post_id` CHAR(36) NULL,
  `comment_id` CHAR(36) NULL,
  `user_id` CHAR(36) NOT NULL,
  `reaction_type` ENUM('LIKE', 'LOVE', 'CELEBRATE', 'INSIGHTFUL', 'SUPPORT', 'THANK_YOU') NOT NULL DEFAULT 'LIKE',
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  INDEX `feed_reactions_post_id_idx` (`post_id`),
  INDEX `feed_reactions_comment_id_idx` (`comment_id`),
  INDEX `feed_reactions_user_id_idx` (`user_id`),
  CONSTRAINT `feed_reactions_post_id_fkey` FOREIGN KEY (`post_id`) REFERENCES `company_feed_posts`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `feed_mentions` (
  `id` CHAR(36) NOT NULL,
  `post_id` CHAR(36) NOT NULL,
  `mentioned_user_id` CHAR(36) NOT NULL,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  INDEX `feed_mentions_post_id_idx` (`post_id`),
  INDEX `feed_mentions_mentioned_user_id_idx` (`mentioned_user_id`),
  CONSTRAINT `feed_mentions_post_id_fkey` FOREIGN KEY (`post_id`) REFERENCES `company_feed_posts`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `recognition_categories` (
  `id` CHAR(36) NOT NULL,
  `organization_id` CHAR(36) NOT NULL,
  `name` VARCHAR(150) NOT NULL,
  `code` VARCHAR(50) NOT NULL,
  `description` TEXT NULL,
  `default_points` INT NOT NULL DEFAULT 100,
  `badge_icon` VARCHAR(100) NULL,
  `is_active` BOOLEAN NOT NULL DEFAULT TRUE,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `recognition_categories_org_code_uniq` (`organization_id`, `code`),
  CONSTRAINT `recognition_categories_organization_id_fkey` FOREIGN KEY (`organization_id`) REFERENCES `organizations`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `recognition_awards` (
  `id` CHAR(36) NOT NULL,
  `organization_id` CHAR(36) NOT NULL,
  `giver_id` CHAR(36) NOT NULL,
  `receiver_id` CHAR(36) NOT NULL,
  `category_id` CHAR(36) NULL,
  `recognition_type` ENUM('PEER_TO_PEER', 'MANAGER', 'LEADERSHIP', 'MILESTONE', 'VALUES_BASED') NOT NULL DEFAULT 'PEER_TO_PEER',
  `title` VARCHAR(200) NOT NULL,
  `message` TEXT NOT NULL,
  `points` INT NOT NULL DEFAULT 0,
  `badge_url` VARCHAR(500) NULL,
  `is_public` BOOLEAN NOT NULL DEFAULT TRUE,
  `performance_review_id` CHAR(36) NULL,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  INDEX `recognition_awards_org_receiver_idx` (`organization_id`, `receiver_id`),
  INDEX `recognition_awards_giver_id_idx` (`giver_id`),
  INDEX `recognition_awards_created_at_idx` (`created_at`),
  CONSTRAINT `recognition_awards_organization_id_fkey` FOREIGN KEY (`organization_id`) REFERENCES `organizations`(`id`) ON DELETE CASCADE,
  CONSTRAINT `recognition_awards_category_id_fkey` FOREIGN KEY (`category_id`) REFERENCES `recognition_categories`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `recognition_nominations` (
  `id` CHAR(36) NOT NULL,
  `organization_id` CHAR(36) NOT NULL,
  `nominator_id` CHAR(36) NOT NULL,
  `nominee_id` CHAR(36) NOT NULL,
  `category_id` CHAR(36) NOT NULL,
  `reason` TEXT NOT NULL,
  `status` VARCHAR(50) NOT NULL DEFAULT 'PENDING',
  `reviewed_by_id` CHAR(36) NULL,
  `reviewed_at` DATETIME(3) NULL,
  `review_notes` TEXT NULL,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NOT NULL,
  PRIMARY KEY (`id`),
  INDEX `recognition_nominations_org_status_idx` (`organization_id`, `status`),
  INDEX `recognition_nominations_nominee_id_idx` (`nominee_id`),
  CONSTRAINT `recognition_nominations_organization_id_fkey` FOREIGN KEY (`organization_id`) REFERENCES `organizations`(`id`) ON DELETE CASCADE,
  CONSTRAINT `recognition_nominations_category_id_fkey` FOREIGN KEY (`category_id`) REFERENCES `recognition_categories`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `reward_catalogs` (
  `id` CHAR(36) NOT NULL,
  `organization_id` CHAR(36) NOT NULL,
  `title` VARCHAR(200) NOT NULL,
  `description` TEXT NULL,
  `reward_type` ENUM('POINTS', 'MERCHANDISE', 'GIFT_CARD', 'TRAINING_CREDIT', 'EXPERIENCE') NOT NULL DEFAULT 'MERCHANDISE',
  `points_cost` INT NOT NULL,
  `stock_quantity` INT NOT NULL DEFAULT 100,
  `image_url` VARCHAR(500) NULL,
  `is_active` BOOLEAN NOT NULL DEFAULT TRUE,
  `expiry_date` DATETIME(3) NULL,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NOT NULL,
  PRIMARY KEY (`id`),
  INDEX `reward_catalogs_org_is_active_idx` (`organization_id`, `is_active`),
  CONSTRAINT `reward_catalogs_organization_id_fkey` FOREIGN KEY (`organization_id`) REFERENCES `organizations`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `reward_redemptions` (
  `id` CHAR(36) NOT NULL,
  `organization_id` CHAR(36) NOT NULL,
  `catalog_item_id` CHAR(36) NOT NULL,
  `user_id` CHAR(36) NOT NULL,
  `points_spent` INT NOT NULL,
  `status` ENUM('PENDING', 'APPROVED', 'FULFILLED', 'REJECTED', 'CANCELLED') NOT NULL DEFAULT 'PENDING',
  `shipping_address` TEXT NULL,
  `voucher_code` VARCHAR(100) NULL,
  `fulfilled_at` DATETIME(3) NULL,
  `fulfilled_by_id` CHAR(36) NULL,
  `notes` TEXT NULL,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NOT NULL,
  PRIMARY KEY (`id`),
  INDEX `reward_redemptions_org_user_idx` (`organization_id`, `user_id`),
  INDEX `reward_redemptions_catalog_item_id_idx` (`catalog_item_id`),
  CONSTRAINT `reward_redemptions_organization_id_fkey` FOREIGN KEY (`organization_id`) REFERENCES `organizations`(`id`) ON DELETE CASCADE,
  CONSTRAINT `reward_redemptions_catalog_item_id_fkey` FOREIGN KEY (`catalog_item_id`) REFERENCES `reward_catalogs`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `reward_transactions` (
  `id` CHAR(36) NOT NULL,
  `organization_id` CHAR(36) NOT NULL,
  `user_id` CHAR(36) NOT NULL,
  `amount` INT NOT NULL,
  `balance_after` INT NOT NULL,
  `transaction_type` VARCHAR(50) NOT NULL,
  `reference_id` CHAR(36) NULL,
  `description` VARCHAR(255) NOT NULL,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  INDEX `reward_transactions_org_user_idx` (`organization_id`, `user_id`),
  CONSTRAINT `reward_transactions_organization_id_fkey` FOREIGN KEY (`organization_id`) REFERENCES `organizations`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `surveys` (
  `id` CHAR(36) NOT NULL,
  `organization_id` CHAR(36) NOT NULL,
  `title` VARCHAR(255) NOT NULL,
  `description` TEXT NULL,
  `survey_type` ENUM('ENGAGEMENT', 'SATISFACTION', 'EXIT', 'ONBOARDING', 'TRAINING_FEEDBACK', 'CUSTOM') NOT NULL DEFAULT 'ENGAGEMENT',
  `status` ENUM('DRAFT', 'ACTIVE', 'CLOSED', 'ARCHIVED') NOT NULL DEFAULT 'DRAFT',
  `is_anonymous` BOOLEAN NOT NULL DEFAULT TRUE,
  `start_date` DATETIME(3) NULL,
  `end_date` DATETIME(3) NULL,
  `target_department_id` CHAR(36) NULL,
  `target_location` VARCHAR(100) NULL,
  `response_count` INT NOT NULL DEFAULT 0,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NOT NULL,
  PRIMARY KEY (`id`),
  INDEX `surveys_org_status_idx` (`organization_id`, `status`),
  CONSTRAINT `surveys_organization_id_fkey` FOREIGN KEY (`organization_id`) REFERENCES `organizations`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `survey_questions` (
  `id` CHAR(36) NOT NULL,
  `survey_id` CHAR(36) NOT NULL,
  `question_text` TEXT NOT NULL,
  `question_type` ENUM('SINGLE_CHOICE', 'MULTIPLE_CHOICE', 'RATING_SCALE', 'NPS', 'TEXT_RESPONSE', 'MATRIX') NOT NULL DEFAULT 'RATING_SCALE',
  `question_order` INT NOT NULL DEFAULT 1,
  `is_required` BOOLEAN NOT NULL DEFAULT TRUE,
  `options_json` JSON NULL,
  `scale_min` INT NULL,
  `scale_max` INT NULL,
  PRIMARY KEY (`id`),
  INDEX `survey_questions_survey_id_idx` (`survey_id`),
  CONSTRAINT `survey_questions_survey_id_fkey` FOREIGN KEY (`survey_id`) REFERENCES `surveys`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `survey_responses` (
  `id` CHAR(36) NOT NULL,
  `survey_id` CHAR(36) NOT NULL,
  `user_id` CHAR(36) NULL,
  `department_id` CHAR(36) NULL,
  `submitted_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  INDEX `survey_responses_survey_id_idx` (`survey_id`),
  INDEX `survey_responses_user_id_idx` (`user_id`),
  CONSTRAINT `survey_responses_survey_id_fkey` FOREIGN KEY (`survey_id`) REFERENCES `surveys`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `survey_response_answers` (
  `id` CHAR(36) NOT NULL,
  `response_id` CHAR(36) NOT NULL,
  `question_id` CHAR(36) NOT NULL,
  `numeric_value` DOUBLE NULL,
  `text_value` TEXT NULL,
  `selected_options` JSON NULL,
  PRIMARY KEY (`id`),
  INDEX `survey_response_answers_response_id_idx` (`response_id`),
  INDEX `survey_response_answers_question_id_idx` (`question_id`),
  CONSTRAINT `survey_response_answers_response_id_fkey` FOREIGN KEY (`response_id`) REFERENCES `survey_responses`(`id`) ON DELETE CASCADE,
  CONSTRAINT `survey_response_answers_question_id_fkey` FOREIGN KEY (`question_id`) REFERENCES `survey_questions`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `pulse_survey_campaigns` (
  `id` CHAR(36) NOT NULL,
  `organization_id` CHAR(36) NOT NULL,
  `title` VARCHAR(200) NOT NULL,
  `cadence` ENUM('WEEKLY', 'MONTHLY', 'QUARTERLY') NOT NULL DEFAULT 'WEEKLY',
  `question_text` TEXT NOT NULL,
  `is_active` BOOLEAN NOT NULL DEFAULT TRUE,
  `last_sent_at` DATETIME(3) NULL,
  `next_scheduled_at` DATETIME(3) NULL,
  `average_score` DOUBLE NOT NULL DEFAULT 0.0,
  `response_count` INT NOT NULL DEFAULT 0,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NOT NULL,
  PRIMARY KEY (`id`),
  INDEX `pulse_survey_campaigns_org_is_active_idx` (`organization_id`, `is_active`),
  CONSTRAINT `pulse_survey_campaigns_organization_id_fkey` FOREIGN KEY (`organization_id`) REFERENCES `organizations`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `pulse_survey_responses` (
  `id` CHAR(36) NOT NULL,
  `campaign_id` CHAR(36) NOT NULL,
  `user_id` CHAR(36) NULL,
  `score` INT NOT NULL,
  `comment` TEXT NULL,
  `sentiment` VARCHAR(50) NULL,
  `submitted_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  INDEX `pulse_survey_responses_campaign_id_idx` (`campaign_id`),
  INDEX `pulse_survey_responses_user_id_idx` (`user_id`),
  CONSTRAINT `pulse_survey_responses_campaign_id_fkey` FOREIGN KEY (`campaign_id`) REFERENCES `pulse_survey_campaigns`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `communities` (
  `id` CHAR(36) NOT NULL,
  `organization_id` CHAR(36) NOT NULL,
  `name` VARCHAR(150) NOT NULL,
  `slug` VARCHAR(150) NOT NULL,
  `description` TEXT NULL,
  `community_type` ENUM('INTEREST', 'DEPARTMENT', 'LEADERSHIP', 'PROJECT') NOT NULL DEFAULT 'INTEREST',
  `is_private` BOOLEAN NOT NULL DEFAULT FALSE,
  `creator_id` CHAR(36) NOT NULL,
  `member_count` INT NOT NULL DEFAULT 1,
  `post_count` INT NOT NULL DEFAULT 0,
  `avatar_url` VARCHAR(500) NULL,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `communities_org_slug_uniq` (`organization_id`, `slug`),
  INDEX `communities_org_community_type_idx` (`organization_id`, `community_type`),
  CONSTRAINT `communities_organization_id_fkey` FOREIGN KEY (`organization_id`) REFERENCES `organizations`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `community_members` (
  `id` CHAR(36) NOT NULL,
  `community_id` CHAR(36) NOT NULL,
  `user_id` CHAR(36) NOT NULL,
  `role` ENUM('MEMBER', 'MODERATOR', 'ADMIN') NOT NULL DEFAULT 'MEMBER',
  `joined_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `community_members_comm_user_uniq` (`community_id`, `user_id`),
  INDEX `community_members_user_id_idx` (`user_id`),
  CONSTRAINT `community_members_community_id_fkey` FOREIGN KEY (`community_id`) REFERENCES `communities`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `community_posts` (
  `id` CHAR(36) NOT NULL,
  `community_id` CHAR(36) NOT NULL,
  `author_id` CHAR(36) NOT NULL,
  `title` VARCHAR(255) NOT NULL,
  `content` TEXT NOT NULL,
  `like_count` INT NOT NULL DEFAULT 0,
  `comment_count` INT NOT NULL DEFAULT 0,
  `is_pinned` BOOLEAN NOT NULL DEFAULT FALSE,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NOT NULL,
  PRIMARY KEY (`id`),
  INDEX `community_posts_community_id_idx` (`community_id`),
  INDEX `community_posts_author_id_idx` (`author_id`),
  CONSTRAINT `community_posts_community_id_fkey` FOREIGN KEY (`community_id`) REFERENCES `communities`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `community_comments` (
  `id` CHAR(36) NOT NULL,
  `post_id` CHAR(36) NOT NULL,
  `author_id` CHAR(36) NOT NULL,
  `content` TEXT NOT NULL,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NOT NULL,
  PRIMARY KEY (`id`),
  INDEX `community_comments_post_id_idx` (`post_id`),
  INDEX `community_comments_author_id_idx` (`author_id`),
  CONSTRAINT `community_comments_post_id_fkey` FOREIGN KEY (`post_id`) REFERENCES `community_posts`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `company_events` (
  `id` CHAR(36) NOT NULL,
  `organization_id` CHAR(36) NOT NULL,
  `title` VARCHAR(200) NOT NULL,
  `description` TEXT NULL,
  `event_type` ENUM('TOWN_HALL', 'WORKSHOP', 'TRAINING', 'CULTURE', 'CELEBRATION', 'HACKATHON') NOT NULL DEFAULT 'TOWN_HALL',
  `status` ENUM('SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED') NOT NULL DEFAULT 'SCHEDULED',
  `location` VARCHAR(200) NULL,
  `is_virtual` BOOLEAN NOT NULL DEFAULT TRUE,
  `meeting_url` VARCHAR(500) NULL,
  `starts_at` DATETIME(3) NOT NULL,
  `ends_at` DATETIME(3) NOT NULL,
  `capacity` INT NULL,
  `registered_count` INT NOT NULL DEFAULT 0,
  `attended_count` INT NOT NULL DEFAULT 0,
  `organizer_id` CHAR(36) NOT NULL,
  `workflow_instance_id` CHAR(36) NULL,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NOT NULL,
  PRIMARY KEY (`id`),
  INDEX `company_events_org_starts_at_idx` (`organization_id`, `starts_at`),
  INDEX `company_events_event_type_idx` (`event_type`),
  CONSTRAINT `company_events_organization_id_fkey` FOREIGN KEY (`organization_id`) REFERENCES `organizations`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `event_registrations` (
  `id` CHAR(36) NOT NULL,
  `event_id` CHAR(36) NOT NULL,
  `user_id` CHAR(36) NOT NULL,
  `status` ENUM('REGISTERED', 'ATTENDED', 'CANCELLED', 'WAITLISTED') NOT NULL DEFAULT 'REGISTERED',
  `feedback_rating` INT NULL,
  `feedback_comments` TEXT NULL,
  `registered_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `attended_at` DATETIME(3) NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `event_registrations_event_user_uniq` (`event_id`, `user_id`),
  INDEX `event_registrations_user_id_idx` (`user_id`),
  CONSTRAINT `event_registrations_event_id_fkey` FOREIGN KEY (`event_id`) REFERENCES `company_events`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `employee_feedbacks` (
  `id` CHAR(36) NOT NULL,
  `organization_id` CHAR(36) NOT NULL,
  `sender_id` CHAR(36) NULL,
  `recipient_id` CHAR(36) NULL,
  `feedback_type` ENUM('MANAGER', 'ANONYMOUS', 'UPWARD', 'PEER', 'CULTURE', 'SUGGESTION') NOT NULL DEFAULT 'PEER',
  `category` VARCHAR(100) NOT NULL,
  `content` TEXT NOT NULL,
  `is_anonymous` BOOLEAN NOT NULL DEFAULT FALSE,
  `sentiment_score` DOUBLE NULL,
  `status` VARCHAR(50) NOT NULL DEFAULT 'SUBMITTED',
  `action_notes` TEXT NULL,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NOT NULL,
  PRIMARY KEY (`id`),
  INDEX `employee_feedbacks_org_feedback_type_idx` (`organization_id`, `feedback_type`),
  INDEX `employee_feedbacks_recipient_id_idx` (`recipient_id`),
  CONSTRAINT `employee_feedbacks_organization_id_fkey` FOREIGN KEY (`organization_id`) REFERENCES `organizations`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `employee_sentiment_snapshots` (
  `id` CHAR(36) NOT NULL,
  `organization_id` CHAR(36) NOT NULL,
  `department_id` CHAR(36) NULL,
  `snapshot_date` DATETIME(3) NOT NULL,
  `overall_sentiment_score` DOUBLE NOT NULL,
  `pulse_score` DOUBLE NOT NULL,
  `survey_score` DOUBLE NOT NULL,
  `recognition_score` DOUBLE NOT NULL,
  `participation_rate` DOUBLE NOT NULL,
  `flight_risk_percentage` DOUBLE NOT NULL,
  `sentiment_trend` VARCHAR(50) NOT NULL DEFAULT 'STABLE',
  `themes_json` JSON NULL,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  INDEX `employee_sentiment_snapshots_org_date_idx` (`organization_id`, `snapshot_date`),
  INDEX `employee_sentiment_snapshots_department_id_idx` (`department_id`),
  CONSTRAINT `employee_sentiment_snapshots_organization_id_fkey` FOREIGN KEY (`organization_id`) REFERENCES `organizations`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `engagement_scores` (
  `id` CHAR(36) NOT NULL,
  `organization_id` CHAR(36) NOT NULL,
  `user_id` CHAR(36) NOT NULL,
  `overall_score` DOUBLE NOT NULL,
  `recognition_score` DOUBLE NOT NULL,
  `survey_score` DOUBLE NOT NULL,
  `event_score` DOUBLE NOT NULL,
  `community_score` DOUBLE NOT NULL,
  `learning_score` DOUBLE NOT NULL,
  `calculation_date` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  INDEX `engagement_scores_org_user_idx` (`organization_id`, `user_id`),
  INDEX `engagement_scores_calc_date_idx` (`calculation_date`),
  CONSTRAINT `engagement_scores_organization_id_fkey` FOREIGN KEY (`organization_id`) REFERENCES `organizations`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `engagement_analytics_snapshots` (
  `id` CHAR(36) NOT NULL,
  `organization_id` CHAR(36) NOT NULL,
  `period_start` DATETIME(3) NOT NULL,
  `period_end` DATETIME(3) NOT NULL,
  `total_employees` INT NOT NULL,
  `active_employees` INT NOT NULL,
  `overall_engagement_index` DOUBLE NOT NULL,
  `enps_score` DOUBLE NOT NULL,
  `recognition_count` INT NOT NULL,
  `rewards_redeemed_count` INT NOT NULL,
  `survey_participation_rate` DOUBLE NOT NULL,
  `community_active_members` INT NOT NULL,
  `event_attendance_rate` DOUBLE NOT NULL,
  `department_rankings_json` JSON NULL,
  `flight_risk_count` INT NOT NULL DEFAULT 0,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  INDEX `engagement_analytics_snapshots_org_period_idx` (`organization_id`, `period_start`, `period_end`),
  CONSTRAINT `engagement_analytics_snapshots_organization_id_fkey` FOREIGN KEY (`organization_id`) REFERENCES `organizations`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
