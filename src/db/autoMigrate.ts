import postgres from 'postgres'
import bcrypt from 'bcryptjs'
import * as dotenv from 'dotenv'
import { INITIAL_FORM_CONFIGS } from '../app/(admin)/admin/(dashboard)/leads/_components/types'
import { DEFAULT_JOURNEY_TRIGGERS } from '../lib/constants/defaultJourneyTriggers'
import { ensureSeoSchema } from './seoMigration'
import { ensureBlogSchema } from './blogMigration'
import { ensureCaseStudySchema } from './caseStudyMigration'
import { ensureMaintenanceSchema } from './maintenanceMigration'
import { ensureAiGatewaySchema } from './aiGatewayMigration'
import { ensureCookieSchema } from './cookieMigration'
import { ensureGlobalVariablesSchema } from './variablesMigration'
import { ensureWebsiteSectionsSchema } from './websiteSectionsMigration'
import { ensureDocumentsSchema } from './documentsMigration'

dotenv.config()

const connectionString =
  process.env.DATABASE_URL ||
  `postgresql://${process.env.POSTGRES_USER || 'postgres'}:${process.env.POSTGRES_PASSWORD || 'postgres'}@${process.env.POSTGRES_HOST || '127.0.0.1'}:${process.env.POSTGRES_PORT || '5432'}/${process.env.POSTGRES_DB || 'studio_incubator'}`

let isMigrated = false
let migrationPromise: Promise<void> | null = null

async function runSchemaSync(): Promise<void> {
  if (isMigrated) return

  const sql = postgres(connectionString, { max: 1, connect_timeout: 2 })

  try {
    // 1. Enums
    await sql`
      DO $$ BEGIN
        CREATE TYPE custom_student_status AS ENUM (
          'pending_verification',
          'registered',
          'verified',
          'under_review',
          'interview_scheduled',
          'selected',
          'on_hold',
          'not_selected',
          'enrolled',
          'graduated'
        );
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `

    // Ensure verified and registered values exist in custom_student_status enum
    await sql`ALTER TYPE custom_student_status ADD VALUE IF NOT EXISTS 'verified';`
    await sql`ALTER TYPE custom_student_status ADD VALUE IF NOT EXISTS 'registered';`

    await sql`
      DO $$ BEGIN
        CREATE TYPE custom_cohort_status AS ENUM (
          'draft',
          'open',
          'waitlist',
          'in_session',
          'completed'
        );
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `

    await sql`
      DO $$ BEGIN
        CREATE TYPE custom_session_status AS ENUM (
          'open',
          'full',
          'completed',
          'cancelled'
        );
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `

    // 2. Admin Users
    await sql`
      CREATE TABLE IF NOT EXISTS custom_admin_users (
        id SERIAL PRIMARY KEY,
        uuid TEXT,
        email TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        name TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'admin',
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `

    await sql`ALTER TABLE custom_admin_users ADD COLUMN IF NOT EXISTS uuid TEXT;`
    await sql`ALTER TABLE custom_admin_users ADD COLUMN IF NOT EXISTS avatar TEXT;`
    await sql`ALTER TABLE custom_admin_users ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'active';`
    await sql`ALTER TABLE custom_admin_users ADD COLUMN IF NOT EXISTS phone TEXT;`
    await sql`ALTER TABLE custom_admin_users ADD COLUMN IF NOT EXISTS job_title TEXT;`
    await sql`ALTER TABLE custom_admin_users ADD COLUMN IF NOT EXISTS bio TEXT;`
    await sql`ALTER TABLE custom_admin_users ADD COLUMN IF NOT EXISTS last_login_at TIMESTAMP;`
    await sql`ALTER TABLE custom_admin_users ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP;`
    await sql`UPDATE custom_admin_users SET uuid = gen_random_uuid()::text WHERE uuid IS NULL;`
    
        await sql`
          CREATE TABLE IF NOT EXISTS custom_password_reset_tokens (
            id SERIAL PRIMARY KEY,
            email TEXT NOT NULL,
            token TEXT NOT NULL UNIQUE,
            user_type TEXT NOT NULL DEFAULT 'student',
            expires_at TIMESTAMP NOT NULL,
            used_at TIMESTAMP,
            created_at TIMESTAMP NOT NULL DEFAULT NOW()
          );
        `

    // 3. Cohorts
    await sql`
      CREATE TABLE IF NOT EXISTS custom_cohorts (
        id SERIAL PRIMARY KEY,
        slug TEXT NOT NULL UNIQUE,
        name TEXT NOT NULL,
        status custom_cohort_status NOT NULL DEFAULT 'open',
        start_date TIMESTAMP NOT NULL,
        end_date TIMESTAMP NOT NULL,
        application_deadline TIMESTAMP NOT NULL,
        seat_capacity INTEGER NOT NULL DEFAULT 12,
        standard_fee INTEGER NOT NULL DEFAULT 150000,
        launch_offer_fee INTEGER NOT NULL DEFAULT 120000,
        deposit_amount INTEGER NOT NULL DEFAULT 10000,
        max_credits INTEGER NOT NULL DEFAULT 8000,
        has_uiux_addon BOOLEAN NOT NULL DEFAULT true,
        uiux_addon_fee INTEGER NOT NULL DEFAULT 20000,
        scholarship_higher INTEGER NOT NULL DEFAULT 20000,
        scholarship_moderate INTEGER NOT NULL DEFAULT 10000,
        scholarship_basic INTEGER NOT NULL DEFAULT 0,
        account_created_credit INTEGER NOT NULL DEFAULT 2000,
        application_submitted_credit INTEGER NOT NULL DEFAULT 4000,
        readiness_session_credit INTEGER NOT NULL DEFAULT 2000,
        social_share_platform_credit INTEGER NOT NULL DEFAULT 500,
        max_social_share_credit INTEGER NOT NULL DEFAULT 2000,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `

    // 4. Students Table
    await sql`
      CREATE TABLE IF NOT EXISTS custom_students (
        id SERIAL PRIMARY KEY,
        email TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        name TEXT NOT NULL,
        avatar TEXT,
        phone TEXT,
        linkedin TEXT,
        background TEXT,
        status custom_student_status NOT NULL DEFAULT 'pending_verification',
        is_verified BOOLEAN NOT NULL DEFAULT FALSE,
        is_suspended BOOLEAN NOT NULL DEFAULT FALSE,
        cohort TEXT NOT NULL DEFAULT 'cohort-1',
        cohort_slug TEXT NOT NULL DEFAULT 'cohort-1',
        assigned_pod TEXT DEFAULT 'unassigned',
        applied_date TIMESTAMP DEFAULT NOW(),
        decision_date TIMESTAMP,
        rejection_reason TEXT,
        faculty_notes TEXT,
        feedback_to_candidate TEXT,
        stage1_completed BOOLEAN DEFAULT TRUE,
        speaking_task_status TEXT DEFAULT 'pending',
        speaking_task_url TEXT,
        speaking_task_score INTEGER,
        speaking_task_notes TEXT,
        thinking_task_status TEXT DEFAULT 'pending',
        thinking_task_url TEXT,
        thinking_task_score INTEGER,
        thinking_task_notes TEXT,
        direction_preference TEXT,
        conversation_status TEXT DEFAULT 'not_scheduled',
        conversation_date TIMESTAMP,
        interviewer TEXT DEFAULT 'Juily & JB',
        conversation_notes TEXT,
        gates_progress JSONB NOT NULL DEFAULT '{"gate1_aptitude":false,"gate2_creative":false,"gate3_speaking":false,"gate4_literacy":false,"gate5_readiness":false,"gate6_interview":false,"gate7_technical":false,"gate8_board":false}',
        checklist_hardware BOOLEAN DEFAULT FALSE,
        checklist_tools BOOLEAN DEFAULT FALSE,
        checklist_attendance BOOLEAN DEFAULT FALSE,
        checklist_integrity BOOLEAN DEFAULT FALSE,
        checklist_discovery_booked BOOLEAN DEFAULT FALSE,
        checklist_submitted_at TIMESTAMP,
        checklist JSONB NOT NULL DEFAULT '{"hardware":false,"tools":false,"attendance":false,"integrity":false}',
        credits_earned INTEGER NOT NULL DEFAULT 2000,
        scholarship_band TEXT DEFAULT 'none',
        scholarship_amount INTEGER NOT NULL DEFAULT 0,
        net_payable_fee INTEGER NOT NULL DEFAULT 128000,
        final_fee INTEGER NOT NULL DEFAULT 128000,
        payment_option TEXT DEFAULT 'unpaid',
        deposit_paid BOOLEAN NOT NULL DEFAULT FALSE,
        seat_confirmed BOOLEAN NOT NULL DEFAULT FALSE,
        seat_confirmed_at TIMESTAMP,
        credit_events JSONB DEFAULT '{"selfCheckCompleted":false,"speakingTaskCompleted":false,"readinessBooked":false,"socialShareCompleted":false}',
        can_access_syllabus BOOLEAN DEFAULT FALSE,
        can_submit_tasks BOOLEAN DEFAULT TRUE,
        can_view_pod_roster BOOLEAN DEFAULT FALSE,
        custom_notice TEXT,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `

    // 5. Ensure all columns exist for custom_students
    await sql`
      ALTER TABLE custom_students 
      ADD COLUMN IF NOT EXISTS uuid TEXT,
      ADD COLUMN IF NOT EXISTS avatar TEXT,
      ADD COLUMN IF NOT EXISTS cohort TEXT NOT NULL DEFAULT 'cohort-1',
      ADD COLUMN IF NOT EXISTS assigned_pod TEXT DEFAULT 'unassigned',
      ADD COLUMN IF NOT EXISTS applied_date TIMESTAMP DEFAULT NOW(),
      ADD COLUMN IF NOT EXISTS decision_date TIMESTAMP,
      ADD COLUMN IF NOT EXISTS rejection_reason TEXT,
      ADD COLUMN IF NOT EXISTS faculty_notes TEXT,
      ADD COLUMN IF NOT EXISTS feedback_to_candidate TEXT,
      ADD COLUMN IF NOT EXISTS stage1_completed BOOLEAN DEFAULT TRUE,
      ADD COLUMN IF NOT EXISTS speaking_task_status TEXT DEFAULT 'pending',
      ADD COLUMN IF NOT EXISTS speaking_task_url TEXT,
      ADD COLUMN IF NOT EXISTS speaking_task_score INTEGER,
      ADD COLUMN IF NOT EXISTS speaking_task_notes TEXT,
      ADD COLUMN IF NOT EXISTS thinking_task_status TEXT DEFAULT 'pending',
      ADD COLUMN IF NOT EXISTS thinking_task_url TEXT,
      ADD COLUMN IF NOT EXISTS thinking_task_score INTEGER,
      ADD COLUMN IF NOT EXISTS thinking_task_notes TEXT,
      ADD COLUMN IF NOT EXISTS direction_preference TEXT,
      ADD COLUMN IF NOT EXISTS conversation_status TEXT DEFAULT 'not_scheduled',
      ADD COLUMN IF NOT EXISTS conversation_date TIMESTAMP,
      ADD COLUMN IF NOT EXISTS interviewer TEXT DEFAULT 'Juily & JB',
      ADD COLUMN IF NOT EXISTS conversation_notes TEXT,
      ADD COLUMN IF NOT EXISTS checklist_hardware BOOLEAN DEFAULT FALSE,
      ADD COLUMN IF NOT EXISTS checklist_tools BOOLEAN DEFAULT FALSE,
      ADD COLUMN IF NOT EXISTS checklist_attendance BOOLEAN DEFAULT FALSE,
      ADD COLUMN IF NOT EXISTS checklist_integrity BOOLEAN DEFAULT FALSE,
      ADD COLUMN IF NOT EXISTS checklist_discovery_booked BOOLEAN DEFAULT FALSE,
      ADD COLUMN IF NOT EXISTS checklist_submitted_at TIMESTAMP,
      ADD COLUMN IF NOT EXISTS final_fee INTEGER NOT NULL DEFAULT 128000,
      ADD COLUMN IF NOT EXISTS credit_events JSONB DEFAULT '{"accountCreated":true,"applicationSubmitted":false,"readinessBooked":false,"socialShareCompleted":false}',
      ADD COLUMN IF NOT EXISTS can_access_syllabus BOOLEAN DEFAULT FALSE,
      ADD COLUMN IF NOT EXISTS can_submit_tasks BOOLEAN DEFAULT TRUE,
      ADD COLUMN IF NOT EXISTS can_view_pod_roster BOOLEAN DEFAULT FALSE,
      ADD COLUMN IF NOT EXISTS custom_notice TEXT,
      ADD COLUMN IF NOT EXISTS cards_explored JSONB DEFAULT '[]',
      ADD COLUMN IF NOT EXISTS active_journey_stage INTEGER DEFAULT 1,
      ADD COLUMN IF NOT EXISTS assessment_progress JSONB DEFAULT NULL,
      ADD COLUMN IF NOT EXISTS assessment_submitted BOOLEAN DEFAULT FALSE,
      ADD COLUMN IF NOT EXISTS assessment_submitted_at TIMESTAMP,
      ADD COLUMN IF NOT EXISTS additional_discount INTEGER NOT NULL DEFAULT 0,
      ADD COLUMN IF NOT EXISTS additional_discount_reason TEXT,
      ADD COLUMN IF NOT EXISTS deposit_paid_at TIMESTAMP,
      ADD COLUMN IF NOT EXISTS deposit_transaction_ref TEXT,
      ADD COLUMN IF NOT EXISTS deposit_notes TEXT,
      ADD COLUMN IF NOT EXISTS remaining_paid BOOLEAN NOT NULL DEFAULT FALSE,
      ADD COLUMN IF NOT EXISTS remaining_paid_at TIMESTAMP,
      ADD COLUMN IF NOT EXISTS remaining_transaction_ref TEXT,
      ADD COLUMN IF NOT EXISTS remaining_notes TEXT,
      ADD COLUMN IF NOT EXISTS installments JSONB DEFAULT '[]',
      ADD COLUMN IF NOT EXISTS payment_notes TEXT,
      ADD COLUMN IF NOT EXISTS has_uiux_addon BOOLEAN NOT NULL DEFAULT FALSE,
      ADD COLUMN IF NOT EXISTS uiux_addon_fee INTEGER NOT NULL DEFAULT 20000,
      ADD COLUMN IF NOT EXISTS apply_credits_to_emi BOOLEAN NOT NULL DEFAULT FALSE,
      ADD COLUMN IF NOT EXISTS apply_scholarship_to_emi BOOLEAN NOT NULL DEFAULT FALSE,
      ADD COLUMN IF NOT EXISTS payment_gateway_id TEXT,
      ADD COLUMN IF NOT EXISTS utm_source TEXT,
      ADD COLUMN IF NOT EXISTS utm_medium TEXT,
      ADD COLUMN IF NOT EXISTS utm_campaign TEXT,
      ADD COLUMN IF NOT EXISTS utm_term TEXT,
      ADD COLUMN IF NOT EXISTS utm_content TEXT,
      ADD COLUMN IF NOT EXISTS gclid TEXT,
      ADD COLUMN IF NOT EXISTS gbraid TEXT,
      ADD COLUMN IF NOT EXISTS wbraid TEXT,
      ADD COLUMN IF NOT EXISTS adgroup TEXT,
      ADD COLUMN IF NOT EXISTS keyword TEXT,
      ADD COLUMN IF NOT EXISTS first_touch_attribution JSONB,
      ADD COLUMN IF NOT EXISTS last_touch_attribution JSONB,
      ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP;
    `
    await sql`UPDATE custom_students SET uuid = gen_random_uuid()::text WHERE uuid IS NULL;`
    await sql`UPDATE custom_students SET net_payable_fee = 148000, final_fee = 148000 WHERE net_payable_fee = 168000;`.catch(() => {})

    // 6. Readiness Sessions
    await sql`
      CREATE TABLE IF NOT EXISTS custom_readiness_sessions (
        id SERIAL PRIMARY KEY,
        date TIMESTAMP NOT NULL,
        time_slot TEXT NOT NULL DEFAULT '10:30 AM – 12:30 PM',
        label TEXT NOT NULL,
        max_capacity INTEGER NOT NULL DEFAULT 16,
        status custom_session_status NOT NULL DEFAULT 'open',
        notes TEXT,
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `

    // 7. Readiness Bookings
    await sql`
      CREATE TABLE IF NOT EXISTS custom_readiness_bookings (
        id SERIAL PRIMARY KEY,
        session_id INTEGER NOT NULL REFERENCES custom_readiness_sessions(id) ON DELETE CASCADE,
        name TEXT NOT NULL,
        phone TEXT NOT NULL,
        email TEXT NOT NULL,
        background TEXT,
        attended BOOLEAN NOT NULL DEFAULT FALSE,
        converted_to_student BOOLEAN NOT NULL DEFAULT FALSE,
        pass_sent BOOLEAN NOT NULL DEFAULT FALSE,
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `

    await sql`ALTER TABLE custom_readiness_bookings ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'registered';`
    await sql`ALTER TABLE custom_readiness_bookings ADD COLUMN IF NOT EXISTS cancellation_reason TEXT;`
    await sql`ALTER TABLE custom_readiness_bookings ADD COLUMN IF NOT EXISTS cancelled_at TIMESTAMP;`

    // 8. Media Folders
    await sql`
      CREATE TABLE IF NOT EXISTS custom_media_folders (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        slug TEXT NOT NULL,
        parent_id INTEGER,
        path TEXT NOT NULL UNIQUE,
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `

    // 9. Media Assets
    await sql`
      CREATE TABLE IF NOT EXISTS custom_media_assets (
        id SERIAL PRIMARY KEY,
        folder_id INTEGER REFERENCES custom_media_folders(id) ON DELETE SET NULL,
        key TEXT NOT NULL UNIQUE,
        filename TEXT NOT NULL,
        public_url TEXT NOT NULL,
        mime_type TEXT NOT NULL,
        filesize INTEGER NOT NULL,
        width INTEGER,
        height INTEGER,
        alt_text TEXT,
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `

    await sql`ALTER TABLE custom_media_assets ADD COLUMN IF NOT EXISTS file_hash TEXT;`
    await sql`CREATE INDEX IF NOT EXISTS idx_media_assets_file_hash ON custom_media_assets(file_hash);`
    // Clean any legacy ?v= timestamp cache-busters from custom_media_assets public_url
    await sql`UPDATE custom_media_assets SET public_url = SPLIT_PART(public_url, '?', 1) WHERE public_url LIKE '%?%';`

    // 10. Email Templates
    await sql`
      CREATE TABLE IF NOT EXISTS custom_email_templates (
        id SERIAL PRIMARY KEY,
        slug TEXT NOT NULL UNIQUE,
        name TEXT NOT NULL,
        subject TEXT NOT NULL,
        html_content TEXT NOT NULL,
        description TEXT,
        variables JSONB NOT NULL DEFAULT '[]',
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `

    // 10b. Journey Triggers (12 Event & Follow-up Automations + Custom Triggers)
    await sql`
      CREATE TABLE IF NOT EXISTS custom_journey_triggers (
        id SERIAL PRIMARY KEY,
        trigger_key TEXT NOT NULL UNIQUE,
        name TEXT NOT NULL,
        category TEXT NOT NULL DEFAULT 'instant',
        description TEXT,
        template_id INTEGER,
        subject TEXT NOT NULL,
        html_content TEXT NOT NULL,
        is_enabled BOOLEAN NOT NULL DEFAULT TRUE,
        send_to_candidate BOOLEAN NOT NULL DEFAULT TRUE,
        send_to_admin BOOLEAN NOT NULL DEFAULT FALSE,
        admin_recipients TEXT DEFAULT 'hello@studioincubator.com',
        delay_hours INTEGER DEFAULT 24,
        cron_expression TEXT DEFAULT '0 10 * * *',
        is_system BOOLEAN NOT NULL DEFAULT FALSE,
        condition_rules JSONB NOT NULL DEFAULT '[]',
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `
    await sql`ALTER TABLE custom_journey_triggers ADD COLUMN IF NOT EXISTS is_system BOOLEAN NOT NULL DEFAULT FALSE;`
    await sql`ALTER TABLE custom_journey_triggers ADD COLUMN IF NOT EXISTS condition_rules JSONB NOT NULL DEFAULT '[]';`
    await sql`ALTER TABLE custom_journey_triggers ADD COLUMN IF NOT EXISTS send_whatsapp_candidate BOOLEAN NOT NULL DEFAULT FALSE;`
    await sql`ALTER TABLE custom_journey_triggers ADD COLUMN IF NOT EXISTS send_whatsapp_admin BOOLEAN NOT NULL DEFAULT FALSE;`
    await sql`ALTER TABLE custom_journey_triggers ADD COLUMN IF NOT EXISTS whatsapp_content TEXT;`
    await sql`ALTER TABLE custom_journey_triggers ADD COLUMN IF NOT EXISTS whatsapp_image_url TEXT;`
    await sql`ALTER TABLE custom_journey_triggers ADD COLUMN IF NOT EXISTS admin_subject TEXT;`
    await sql`ALTER TABLE custom_journey_triggers ADD COLUMN IF NOT EXISTS admin_html_content TEXT;`
    await sql`ALTER TABLE custom_journey_triggers ADD COLUMN IF NOT EXISTS admin_whatsapp_content TEXT;`
    await sql`ALTER TABLE custom_journey_triggers ADD COLUMN IF NOT EXISTS admin_whatsapp_image_url TEXT;`
    await sql`ALTER TABLE custom_journey_triggers ADD COLUMN IF NOT EXISTS admin_whatsapp_phone TEXT;`

    // Seed default journey triggers if table is empty
    const existingTriggers = await sql`SELECT count(*) FROM custom_journey_triggers;`
    if (Number(existingTriggers[0]?.count || 0) === 0) {
      for (const t of DEFAULT_JOURNEY_TRIGGERS) {
        await sql`
          INSERT INTO custom_journey_triggers (
            trigger_key, name, category, description, subject, html_content,
            is_enabled, send_to_candidate, send_to_admin, delay_hours,
            cron_expression, admin_recipients, is_system, condition_rules,
            admin_subject, admin_html_content, admin_whatsapp_content
          ) VALUES (
            ${t.triggerKey}, ${t.name}, ${t.category}, ${t.description}, ${t.subject}, ${t.htmlContent},
            true, ${t.sendToCandidate}, ${t.sendToAdmin}, ${t.delayHours},
            ${t.cronExpression}, 'hello@studioincubator.com', true, '[]'::jsonb,
            ${t.adminSubject || null}, ${t.adminHtmlContent || null}, ${t.adminWhatsappContent || null}
          ) ON CONFLICT (trigger_key) DO UPDATE SET
            admin_subject = COALESCE(custom_journey_triggers.admin_subject, EXCLUDED.admin_subject),
            admin_html_content = COALESCE(custom_journey_triggers.admin_html_content, EXCLUDED.admin_html_content),
            admin_whatsapp_content = COALESCE(custom_journey_triggers.admin_whatsapp_content, EXCLUDED.admin_whatsapp_content);
        `
      }
    }
    await sql`
      UPDATE custom_journey_triggers 
      SET is_system = TRUE 
      WHERE trigger_key IN (
        'welcome',
        'app_unlocked',
        'app_submitted',
        'user_selection',
        'user_not_selection',
        'on_hold',
        'unlock_next_attempt',
        'video_upload_error',
        'intro_pending',
        'incomplete_application',
        'incomplete_application_48h',
        'incomplete_application_72h',
        'video_pending',
        'tier_deadline_reminder',
        'session_reminder_24h',
        'session_post_attended',
        'session_post_missed'
      );
    `

    // Backfill standard default admin templates for any triggers where they are currently null
    for (const t of DEFAULT_JOURNEY_TRIGGERS) {
      if (t.adminHtmlContent) {
        await sql`
          UPDATE custom_journey_triggers
          SET
            admin_subject = COALESCE(admin_subject, ${t.adminSubject || null}),
            admin_html_content = COALESCE(admin_html_content, ${t.adminHtmlContent || null}),
            admin_whatsapp_content = COALESCE(admin_whatsapp_content, ${t.adminWhatsappContent || null})
          WHERE trigger_key = ${t.triggerKey} AND admin_html_content IS NULL;
        `
      }
    }

    // 10c. Student Email Blasts & Scheduled Broadcasts
    await sql`
      CREATE TABLE IF NOT EXISTS custom_email_blasts (
        id SERIAL PRIMARY KEY,
        title TEXT NOT NULL,
        subject TEXT NOT NULL,
        html_content TEXT NOT NULL,
        audience_filter TEXT NOT NULL DEFAULT 'all',
        recipient_count INTEGER NOT NULL DEFAULT 0,
        status TEXT NOT NULL DEFAULT 'draft',
        scheduled_at TIMESTAMP,
        sent_at TIMESTAMP,
        sent_by TEXT DEFAULT 'Admissions Desk',
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `
    await sql`ALTER TABLE custom_email_blasts ADD COLUMN IF NOT EXISTS custom_emails TEXT;`
    await sql`ALTER TABLE custom_email_blasts ADD COLUMN IF NOT EXISTS smtp_channel TEXT NOT NULL DEFAULT 'primary';`

    // 11. Form Submissions
    await sql`
      CREATE TABLE IF NOT EXISTS custom_form_submissions (
        id SERIAL PRIMARY KEY,
        form_name TEXT NOT NULL,
        data JSONB NOT NULL,
        status TEXT NOT NULL DEFAULT 'new',
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `

    // 11-config. Form Configurations
    await sql`
      CREATE TABLE IF NOT EXISTS custom_form_configs (
        id SERIAL PRIMARY KEY,
        slug TEXT NOT NULL UNIQUE,
        name TEXT NOT NULL,
        route TEXT NOT NULL,
        description TEXT,
        badge_color TEXT DEFAULT 'bg-slate-100 text-slate-700 border-slate-200',
        dot_color TEXT DEFAULT 'bg-slate-500',
        status TEXT NOT NULL DEFAULT 'Live',
        fields JSONB NOT NULL DEFAULT '[]',
        submit_config JSONB,
        client_template JSONB,
        admin_template JSONB,
        notifications JSONB,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `

    await sql`ALTER TABLE custom_form_configs ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP;`

    // 11b. Admin In-App Notifications
    await sql`
      CREATE TABLE IF NOT EXISTS custom_admin_notifications (
        id SERIAL PRIMARY KEY,
        type TEXT NOT NULL,
        title TEXT NOT NULL,
        message TEXT NOT NULL,
        link TEXT,
        is_read BOOLEAN NOT NULL DEFAULT FALSE,
        metadata JSONB,
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `

    // 11c. Student Adaptive Assessments
    await sql`
      CREATE TABLE IF NOT EXISTS custom_student_assessments (
        id SERIAL PRIMARY KEY,
        student_id INTEGER NOT NULL REFERENCES custom_students(id) ON DELETE CASCADE,
        attempt_id TEXT NOT NULL UNIQUE,
        status TEXT NOT NULL DEFAULT 'submitted',
        route_track TEXT NOT NULL,
        route_level TEXT NOT NULL,
        is_senior BOOLEAN NOT NULL DEFAULT FALSE,
        picked_questions JSONB NOT NULL DEFAULT '[]',
        answers JSONB NOT NULL DEFAULT '[]',
        video_public_url TEXT,
        video_storage_key TEXT,
        video_seconds INTEGER,
        video_filesize INTEGER,
        video_mime_type TEXT,
        auto_score_scenarios INTEGER NOT NULL DEFAULT 0,
        auto_score_spot_problem INTEGER NOT NULL DEFAULT 0,
        total_auto_score INTEGER NOT NULL DEFAULT 0,
        scoring_details JSONB,
        rating_problem_solving INTEGER,
        rating_communication INTEGER,
        rating_ai_fluency INTEGER,
        rating_commitment INTEGER,
        faculty_evaluation_notes TEXT,
        evaluated_by TEXT,
        evaluated_at TIMESTAMP,
        started_at TIMESTAMP NOT NULL DEFAULT NOW(),
        submitted_at TIMESTAMP NOT NULL DEFAULT NOW(),
        minutes_spent INTEGER,
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `

    // 11d. Student Journey Activity Logs & Trigger History
    await sql`
      CREATE TABLE IF NOT EXISTS custom_student_activities (
        id SERIAL PRIMARY KEY,
        student_id INTEGER NOT NULL REFERENCES custom_students(id) ON DELETE CASCADE,
        event_type TEXT NOT NULL,
        title TEXT,
        message TEXT,
        event_data JSONB,
        is_read BOOLEAN NOT NULL DEFAULT FALSE,
        dispatched_to_webhook BOOLEAN NOT NULL DEFAULT FALSE,
        dispatched_to_email BOOLEAN NOT NULL DEFAULT FALSE,
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `
    await sql`ALTER TABLE custom_student_activities ADD COLUMN IF NOT EXISTS title TEXT;`
    await sql`ALTER TABLE custom_student_activities ADD COLUMN IF NOT EXISTS message TEXT;`
    await sql`ALTER TABLE custom_student_activities ADD COLUMN IF NOT EXISTS is_read BOOLEAN NOT NULL DEFAULT FALSE;`

    // 11e. Assessment Mobile Sessions (Cross-Device QR Hand-Off)
    await sql`
      CREATE TABLE IF NOT EXISTS custom_assessment_mobile_sessions (
        id SERIAL PRIMARY KEY,
        session_token TEXT NOT NULL UNIQUE,
        student_id INTEGER NOT NULL REFERENCES custom_students(id) ON DELETE CASCADE,
        question_key TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'pending',
        video_public_url TEXT,
        video_storage_key TEXT,
        video_seconds INTEGER,
        video_filesize INTEGER,
        expires_at TIMESTAMP NOT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `
    await sql`ALTER TABLE custom_assessment_mobile_sessions ADD COLUMN IF NOT EXISTS question_prompt TEXT;`
    await sql`ALTER TABLE custom_assessment_mobile_sessions ADD COLUMN IF NOT EXISTS error_message TEXT;`

    // 12. Campus & System Settings
    await sql`
      CREATE TABLE IF NOT EXISTS custom_campus_settings (
        id SERIAL PRIMARY KEY,
        institute_legal_name TEXT NOT NULL DEFAULT 'Studio Incubator',
        campus_location TEXT NOT NULL DEFAULT '101, Anushree Apartment, Ghole Road, opposite MJM Hospital Lane, above Hotel Namaskar, Shivajinagar, Pune, Maharashtra 411005',
        support_email TEXT NOT NULL DEFAULT 'hello@studioincubator.com',
        desk_phone TEXT NOT NULL DEFAULT '+91 70305 08811',
        storage_driver TEXT NOT NULL DEFAULT 'local',
        storage_bucket TEXT NOT NULL DEFAULT 'contagion-media',
        r2_account_id TEXT,
        r2_access_key_id TEXT,
        r2_secret_access_key TEXT,
        r2_custom_domain TEXT DEFAULT '',
        public_edge_url TEXT NOT NULL DEFAULT '',
        cf_zone_id TEXT,
        cf_api_token TEXT,
        standard_fee INTEGER NOT NULL DEFAULT 150000,
        launch_offer_fee INTEGER NOT NULL DEFAULT 120000,
        deposit_amount INTEGER NOT NULL DEFAULT 10000,
        max_milestone_credits INTEGER NOT NULL DEFAULT 8000,
        mandatory_verification BOOLEAN NOT NULL DEFAULT true,
        bcrypt_hashing_enabled BOOLEAN NOT NULL DEFAULT true,
        jwt_sessions_enabled BOOLEAN NOT NULL DEFAULT true,
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `

    // Migrate any missing columns if table already existed
    await sql`ALTER TABLE custom_campus_settings ADD COLUMN IF NOT EXISTS storage_driver TEXT NOT NULL DEFAULT 'local'`
    await sql`ALTER TABLE custom_campus_settings ADD COLUMN IF NOT EXISTS cf_zone_id TEXT`
    await sql`ALTER TABLE custom_campus_settings ADD COLUMN IF NOT EXISTS cf_api_token TEXT`
    await sql`ALTER TABLE custom_campus_settings ADD COLUMN IF NOT EXISTS r2_account_id TEXT`
    await sql`ALTER TABLE custom_campus_settings ADD COLUMN IF NOT EXISTS r2_access_key_id TEXT`
    await sql`ALTER TABLE custom_campus_settings ADD COLUMN IF NOT EXISTS r2_secret_access_key TEXT`
    await sql`ALTER TABLE custom_campus_settings ADD COLUMN IF NOT EXISTS r2_custom_domain TEXT`

    // Outbound Webhooks
    await sql`ALTER TABLE custom_campus_settings ADD COLUMN IF NOT EXISTS webhook_url TEXT`
    await sql`ALTER TABLE custom_campus_settings ADD COLUMN IF NOT EXISTS webhook_secret TEXT`
    await sql`ALTER TABLE custom_campus_settings ADD COLUMN IF NOT EXISTS webhook_events TEXT NOT NULL DEFAULT '["submission.created","session.booked","application.received"]'`
    await sql`ALTER TABLE custom_campus_settings ADD COLUMN IF NOT EXISTS webhook_enabled BOOLEAN NOT NULL DEFAULT false`

    // Chat Assistant (SIA & n8n)
    await sql`ALTER TABLE custom_campus_settings ADD COLUMN IF NOT EXISTS chat_webhook_url TEXT`
    await sql`ALTER TABLE custom_campus_settings ADD COLUMN IF NOT EXISTS chat_webhook_secret TEXT`
    await sql`ALTER TABLE custom_campus_settings ADD COLUMN IF NOT EXISTS chat_assistant_name TEXT NOT NULL DEFAULT 'SIA'`
    await sql`ALTER TABLE custom_campus_settings ADD COLUMN IF NOT EXISTS chat_subtitle TEXT NOT NULL DEFAULT 'AI assistant'`
    await sql`ALTER TABLE custom_campus_settings ADD COLUMN IF NOT EXISTS chat_greeting TEXT NOT NULL DEFAULT 'Hi, I''m SIA — Studio Incubator''s AI assistant. Ask me anything about the 12-week Agentic AI UX programme, our live Pune studio, tuition fees, or booking a free session!'`
    await sql`ALTER TABLE custom_campus_settings ADD COLUMN IF NOT EXISTS chat_quick_pills TEXT NOT NULL DEFAULT 'The programme,Fees,Book a session,Pune Studio'`
    await sql`ALTER TABLE custom_campus_settings ADD COLUMN IF NOT EXISTS chat_predictive_actions TEXT NOT NULL DEFAULT 'What is the eligibility?,How much is tuition?,When is next Saturday session?,How to apply?'`
    await sql`ALTER TABLE custom_campus_settings ADD COLUMN IF NOT EXISTS chat_enabled BOOLEAN NOT NULL DEFAULT true`

    // SMTP & Email Gateway
    await sql`ALTER TABLE custom_campus_settings ADD COLUMN IF NOT EXISTS email_driver TEXT NOT NULL DEFAULT 'smtp'`
    await sql`ALTER TABLE custom_campus_settings ADD COLUMN IF NOT EXISTS email_webhook_url TEXT`
    await sql`ALTER TABLE custom_campus_settings ADD COLUMN IF NOT EXISTS email_webhook_secret TEXT`
    await sql`ALTER TABLE custom_campus_settings ADD COLUMN IF NOT EXISTS smtp_host TEXT`
    await sql`ALTER TABLE custom_campus_settings ADD COLUMN IF NOT EXISTS smtp_port INTEGER NOT NULL DEFAULT 587`
    await sql`ALTER TABLE custom_campus_settings ADD COLUMN IF NOT EXISTS smtp_user TEXT`
    await sql`ALTER TABLE custom_campus_settings ADD COLUMN IF NOT EXISTS smtp_password TEXT`
    await sql`ALTER TABLE custom_campus_settings ADD COLUMN IF NOT EXISTS smtp_from_name TEXT NOT NULL DEFAULT 'Studio Incubator'`
    await sql`ALTER TABLE custom_campus_settings ADD COLUMN IF NOT EXISTS smtp_from_email TEXT NOT NULL DEFAULT 'hello@studioincubator.com'`
    await sql`ALTER TABLE custom_campus_settings ADD COLUMN IF NOT EXISTS smtp_secure BOOLEAN NOT NULL DEFAULT false`

    // Secondary SMTP Relay (Dedicated Bulk / Broadcast Relay)
    await sql`ALTER TABLE custom_campus_settings ADD COLUMN IF NOT EXISTS secondary_smtp_host TEXT`
    await sql`ALTER TABLE custom_campus_settings ADD COLUMN IF NOT EXISTS secondary_smtp_port INTEGER NOT NULL DEFAULT 587`
    await sql`ALTER TABLE custom_campus_settings ADD COLUMN IF NOT EXISTS secondary_smtp_user TEXT`
    await sql`ALTER TABLE custom_campus_settings ADD COLUMN IF NOT EXISTS secondary_smtp_password TEXT`
    await sql`ALTER TABLE custom_campus_settings ADD COLUMN IF NOT EXISTS secondary_smtp_from_name TEXT NOT NULL DEFAULT 'Studio Incubator Announcements'`
    await sql`ALTER TABLE custom_campus_settings ADD COLUMN IF NOT EXISTS secondary_smtp_from_email TEXT NOT NULL DEFAULT 'announcements@studioincubator.com'`
    await sql`ALTER TABLE custom_campus_settings ADD COLUMN IF NOT EXISTS secondary_smtp_secure BOOLEAN NOT NULL DEFAULT false`
    await sql`ALTER TABLE custom_campus_settings ADD COLUMN IF NOT EXISTS secondary_smtp_enabled BOOLEAN NOT NULL DEFAULT false`
    await sql`ALTER TABLE custom_campus_settings ADD COLUMN IF NOT EXISTS saved_smtp_relays JSONB NOT NULL DEFAULT '[]'`
    await sql`ALTER TABLE custom_campus_settings ADD COLUMN IF NOT EXISTS journey_steps_config JSONB`
    await sql`ALTER TABLE custom_campus_settings ADD COLUMN IF NOT EXISTS whatsapp_phone TEXT NOT NULL DEFAULT '+91 70305 08822'`
    await sql`ALTER TABLE custom_campus_settings ADD COLUMN IF NOT EXISTS google_maps_url TEXT NOT NULL DEFAULT 'https://www.google.com/maps/search/?api=1&query=Studio+Incubator+Ghole+Road+Shivajinagar+Pune'`
    await sql`ALTER TABLE custom_campus_settings ADD COLUMN IF NOT EXISTS enquiries_hours TEXT NOT NULL DEFAULT 'Monday to Friday, 9:00 am to 4:00 pm'`
    await sql`ALTER TABLE custom_campus_settings ADD COLUMN IF NOT EXISTS studio_hours TEXT NOT NULL DEFAULT 'Monday to Friday, 8:00 am to 5:00 pm'`
    await sql`ALTER TABLE custom_campus_settings ADD COLUMN IF NOT EXISTS landmark_notice TEXT NOT NULL DEFAULT 'Opposite MJM Hospital Lane, above Hotel Namaskar. Close to Deccan, FC Road, JM Road and Shivajinagar station.'`
    await sql`ALTER TABLE custom_campus_settings ADD COLUMN IF NOT EXISTS privacy_url TEXT NOT NULL DEFAULT '/privacy'`
    await sql`ALTER TABLE custom_campus_settings ADD COLUMN IF NOT EXISTS terms_url TEXT NOT NULL DEFAULT '/terms'`
    await sql`ALTER TABLE custom_campus_settings ADD COLUMN IF NOT EXISTS linkedin_url TEXT NOT NULL DEFAULT 'https://in.linkedin.com/company/studio-incubator'`
    await sql`ALTER TABLE custom_campus_settings ADD COLUMN IF NOT EXISTS instagram_url TEXT NOT NULL DEFAULT 'https://www.instagram.com/studio_incubator/'`
    await sql`ALTER TABLE custom_campus_settings ADD COLUMN IF NOT EXISTS facebook_url TEXT NOT NULL DEFAULT 'https://www.facebook.com/PuneStudioIncubator/'`
    await sql`ALTER TABLE custom_campus_settings ADD COLUMN IF NOT EXISTS youtube_url TEXT NOT NULL DEFAULT ''`
    await sql`ALTER TABLE custom_campus_settings ADD COLUMN IF NOT EXISTS twitter_url TEXT NOT NULL DEFAULT ''`
    await sql`ALTER TABLE custom_campus_settings ADD COLUMN IF NOT EXISTS tagline TEXT NOT NULL DEFAULT 'AI Product Design & Agentic AI Institute'`
    await sql`ALTER TABLE custom_campus_settings ADD COLUMN IF NOT EXISTS title_separator TEXT NOT NULL DEFAULT '|'`
    await sql`ALTER TABLE custom_campus_settings ADD COLUMN IF NOT EXISTS site_logo TEXT DEFAULT '/email-assets/logo-navy.png'`
    await sql`ALTER TABLE custom_campus_settings ADD COLUMN IF NOT EXISTS favicon_url TEXT DEFAULT '/favicon.ico'`
    await sql`ALTER TABLE custom_campus_settings ADD COLUMN IF NOT EXISTS uiux_addon_fee INTEGER NOT NULL DEFAULT 20000;`
    await sql`ALTER TABLE custom_campus_settings ADD COLUMN IF NOT EXISTS assessment_video_session_limit_minutes INTEGER NOT NULL DEFAULT 10;`
    await sql`ALTER TABLE custom_campus_settings ADD COLUMN IF NOT EXISTS assessment_video_min_duration_seconds INTEGER NOT NULL DEFAULT 120;`
    await sql`ALTER TABLE custom_campus_settings ADD COLUMN IF NOT EXISTS assessment_video_max_duration_seconds INTEGER NOT NULL DEFAULT 150;`
    await sql`ALTER TABLE custom_campus_settings ADD COLUMN IF NOT EXISTS upi_enabled BOOLEAN NOT NULL DEFAULT true;`
    await sql`ALTER TABLE custom_campus_settings ADD COLUMN IF NOT EXISTS upi_id TEXT NOT NULL DEFAULT 'studioincubator@icici';`
    await sql`ALTER TABLE custom_campus_settings ADD COLUMN IF NOT EXISTS upi_payee_name TEXT NOT NULL DEFAULT 'Studio Incubator';`
    await sql`ALTER TABLE custom_campus_settings ADD COLUMN IF NOT EXISTS upi_mcc TEXT NOT NULL DEFAULT '';`
    await sql`ALTER TABLE custom_campus_settings ADD COLUMN IF NOT EXISTS bank_transfer_enabled BOOLEAN NOT NULL DEFAULT true;`
    await sql`ALTER TABLE custom_campus_settings ADD COLUMN IF NOT EXISTS bank_account_number TEXT NOT NULL DEFAULT '001234567890';`
    await sql`ALTER TABLE custom_campus_settings ADD COLUMN IF NOT EXISTS bank_ifsc TEXT NOT NULL DEFAULT 'ICIC0000012';`
    await sql`ALTER TABLE custom_campus_settings ADD COLUMN IF NOT EXISTS bank_name TEXT NOT NULL DEFAULT 'ICICI Bank';`
    await sql`ALTER TABLE custom_campus_settings ADD COLUMN IF NOT EXISTS bank_branch TEXT NOT NULL DEFAULT 'Shivajinagar, Pune';`
    await sql`ALTER TABLE custom_campus_settings ADD COLUMN IF NOT EXISTS bank_beneficiary_name TEXT NOT NULL DEFAULT 'Studio Incubator Pvt Ltd';`
    await sql`ALTER TABLE custom_campus_settings ADD COLUMN IF NOT EXISTS payment_contact_whatsapp TEXT NOT NULL DEFAULT '+91 70305 08822';`
    await sql`ALTER TABLE custom_campus_settings ADD COLUMN IF NOT EXISTS payment_contact_email TEXT NOT NULL DEFAULT 'hello@studioincubator.com';`
    await sql`ALTER TABLE custom_campus_settings ADD COLUMN IF NOT EXISTS upi_qr_svg TEXT;`
    await sql`ALTER TABLE custom_campus_settings ADD COLUMN IF NOT EXISTS payment_gateways JSONB;`

    // WhatsApp Outbound Gateway Settings
    await sql`ALTER TABLE custom_campus_settings ADD COLUMN IF NOT EXISTS whatsapp_webhook_url TEXT DEFAULT 'https://wa.qquench.com/send/message';`
    await sql`ALTER TABLE custom_campus_settings ADD COLUMN IF NOT EXISTS whatsapp_auth_type TEXT DEFAULT 'basic';`
    await sql`ALTER TABLE custom_campus_settings ADD COLUMN IF NOT EXISTS whatsapp_username TEXT DEFAULT 'qquench';`
    await sql`ALTER TABLE custom_campus_settings ADD COLUMN IF NOT EXISTS whatsapp_password TEXT;`
    await sql`ALTER TABLE custom_campus_settings ADD COLUMN IF NOT EXISTS whatsapp_enabled BOOLEAN NOT NULL DEFAULT TRUE;`
    await sql`ALTER TABLE custom_campus_settings ADD COLUMN IF NOT EXISTS whatsapp_admin_alerts_enabled BOOLEAN NOT NULL DEFAULT TRUE;`
    await sql`ALTER TABLE custom_campus_settings ADD COLUMN IF NOT EXISTS whatsapp_admin_alert_phone TEXT DEFAULT '+91 70305 08822';`

    // Seed default payment gateway if not yet initialized
    await sql`
      UPDATE custom_campus_settings
      SET payment_gateways = jsonb_build_array(
        jsonb_build_object(
          'id', 'gateway_default',
          'label', 'Primary Institute Account (Default)',
          'isDefault', true,
          'upiEnabled', COALESCE(upi_enabled, true),
          'upiId', COALESCE(upi_id, 'studioincubator@icici'),
          'upiPayeeName', COALESCE(upi_payee_name, 'Studio Incubator'),
          'upiMcc', COALESCE(upi_mcc, ''),
          'bankTransferEnabled', COALESCE(bank_transfer_enabled, true),
          'bankAccountNumber', COALESCE(bank_account_number, '001234567890'),
          'bankIfsc', COALESCE(bank_ifsc, 'ICIC0000012'),
          'bankName', COALESCE(bank_name, 'ICICI Bank'),
          'bankBranch', COALESCE(bank_branch, 'Shivajinagar, Pune'),
          'bankBeneficiaryName', COALESCE(bank_beneficiary_name, 'Studio Incubator Pvt Ltd'),
          'paymentContactWhatsapp', COALESCE(payment_contact_whatsapp, '+91 70305 08822'),
          'paymentContactEmail', COALESCE(payment_contact_email, 'hello@studioincubator.com')
        )
      )
      WHERE payment_gateways IS NULL OR jsonb_array_length(payment_gateways) = 0;
    `.catch(() => {})
    await sql`ALTER TABLE custom_cohorts ADD COLUMN IF NOT EXISTS uiux_addon_fee INTEGER NOT NULL DEFAULT 20000;`
    await sql`ALTER TABLE custom_cohorts ADD COLUMN IF NOT EXISTS has_uiux_addon BOOLEAN NOT NULL DEFAULT true;`
    await sql`ALTER TABLE custom_cohorts ADD COLUMN IF NOT EXISTS scholarship_higher INTEGER NOT NULL DEFAULT 20000;`
    await sql`ALTER TABLE custom_cohorts ADD COLUMN IF NOT EXISTS scholarship_moderate INTEGER NOT NULL DEFAULT 10000;`
    await sql`ALTER TABLE custom_cohorts ADD COLUMN IF NOT EXISTS scholarship_basic INTEGER NOT NULL DEFAULT 0;`
    await sql`ALTER TABLE custom_cohorts ADD COLUMN IF NOT EXISTS account_created_credit INTEGER NOT NULL DEFAULT 2000;`
    await sql`ALTER TABLE custom_cohorts ADD COLUMN IF NOT EXISTS application_submitted_credit INTEGER NOT NULL DEFAULT 4000;`
    await sql`ALTER TABLE custom_cohorts ADD COLUMN IF NOT EXISTS readiness_session_credit INTEGER NOT NULL DEFAULT 2000;`
    await sql`ALTER TABLE custom_cohorts ADD COLUMN IF NOT EXISTS social_share_platform_credit INTEGER NOT NULL DEFAULT 500;`
    await sql`ALTER TABLE custom_cohorts ADD COLUMN IF NOT EXISTS max_social_share_credit INTEGER NOT NULL DEFAULT 2000;`
    await sql`ALTER TABLE custom_cohorts ADD COLUMN IF NOT EXISTS balance_due_date TIMESTAMP;`

    // Migrate defaults for active cohorts and institute settings
    await sql`
      UPDATE custom_cohorts
      SET 
        start_date = '2027-01-18',
        end_date = '2027-04-16',
        application_deadline = '2027-01-11',
        balance_due_date = '2027-01-10',
        standard_fee = 150000,
        launch_offer_fee = 130000,
        max_credits = 10000,
        scholarship_higher = 20000,
        scholarship_moderate = 10000
      WHERE slug = 'cohort-1' AND (start_date = '2027-01-04' OR launch_offer_fee = 120000 OR max_credits = 8000 OR scholarship_higher = 30000 OR balance_due_date IS NULL);
    `
    await sql`
      UPDATE custom_campus_settings
      SET 
        standard_fee = 150000,
        launch_offer_fee = 130000,
        max_milestone_credits = 10000
      WHERE launch_offer_fee = 120000 OR max_milestone_credits = 8000;
    `

    // Seed default settings if empty
    const existingSettings = await sql`SELECT id FROM custom_campus_settings LIMIT 1`
    if (existingSettings.length === 0) {
      await sql`
        INSERT INTO custom_campus_settings (
          id, institute_legal_name, campus_location, support_email, desk_phone,
          storage_driver, storage_bucket, r2_account_id, r2_access_key_id, r2_secret_access_key,
          r2_custom_domain, public_edge_url, standard_fee, launch_offer_fee,
          deposit_amount, max_milestone_credits, mandatory_verification,
          bcrypt_hashing_enabled, jwt_sessions_enabled
        ) VALUES (
          1,
          'Studio Incubator',
          '101, Anushree Apartment, Ghole Road, opposite MJM Hospital Lane, above Hotel Namaskar, Shivajinagar, Pune, Maharashtra 411005',
          'hello@studioincubator.com',
          '+91 70305 08811',
          'r2',
          ${process.env.R2_BUCKET || 'studio-incubator-media'},
          ${process.env.R2_ACCOUNT_ID || ''},
          ${process.env.R2_ACCESS_KEY_ID || ''},
          ${process.env.R2_SECRET_ACCESS_KEY || ''},
          ${process.env.R2_CUSTOM_DOMAIN || 'media.studioincubator.com'},
          ${process.env.R2_PUBLIC_URL || 'https://media.studioincubator.com'},
          150000,
          120000,
          10000,
          8000,
          true,
          true,
          true
        );
      `
    } else {
      // Correct existing seed placeholders if still set to old placeholder defaults
      await sql`
        UPDATE custom_campus_settings
        SET 
          campus_location = CASE 
            WHEN campus_location LIKE '%Devi Gaurav%' 
            THEN '101, Anushree Apartment, Ghole Road, opposite MJM Hospital Lane, above Hotel Namaskar, Shivajinagar, Pune, Maharashtra 411005' 
            ELSE campus_location 
          END,
          support_email = CASE 
            WHEN support_email = 'admissions@studioincubator.com' 
            THEN 'hello@studioincubator.com' 
            ELSE support_email 
          END,
          desk_phone = CASE 
            WHEN desk_phone = '+91 98220 12345' 
            THEN '+91 70305 08811' 
            ELSE desk_phone 
          END,
          institute_legal_name = CASE 
            WHEN institute_legal_name = 'Studio Incubator AI Design Institute' 
            THEN 'Studio Incubator' 
            ELSE institute_legal_name 
          END,
          chat_greeting = CASE 
            WHEN chat_greeting LIKE '%16-week%' 
            THEN 'Hi, I''m SIA — Studio Incubator''s AI assistant. Ask me anything about the 12-week Agentic AI UX programme, our live Pune studio, tuition fees, or booking a free session!' 
            ELSE chat_greeting 
          END,
          smtp_from_name = CASE 
            WHEN smtp_from_name = 'Studio Incubator Admissions' 
            THEN 'Studio Incubator' 
            ELSE smtp_from_name 
          END,
          smtp_from_email = CASE 
            WHEN smtp_from_email = 'admissions@studioincubator.com' 
            THEN 'hello@studioincubator.com' 
            ELSE smtp_from_email 
          END
        WHERE id = 1 AND (
          campus_location LIKE '%Devi Gaurav%' 
          OR support_email = 'admissions@studioincubator.com' 
          OR desk_phone = '+91 98220 12345' 
          OR institute_legal_name = 'Studio Incubator AI Design Institute'
          OR chat_greeting LIKE '%16-week%'
          OR smtp_from_email = 'admissions@studioincubator.com'
        );
      `
    }

    // 13. Seed default Super Admin & Core Team (hello@studioincubator.com, krishna, juily, jb, ashish) with full bios
    const adminHash = await bcrypt.hash('Admin@1234', 10)
    await sql`
      INSERT INTO custom_admin_users (email, password_hash, name, role, job_title, avatar, bio, status)
      VALUES 
        ('hello@studioincubator.com', ${adminHash}, 'Studio Incubator', 'superadmin', 'Faculty & Administrative Staff', '/images/studio-incubator-logo-white.png', 'Official administrative and admissions desk for Studio Incubator, Shivajinagar, Pune.', 'active'),
        ('krishna.paralkar@qquench.ai', ${adminHash}, 'Krishna Paralkar', 'developer', 'Developer', NULL, 'Lead Developer & AI Systems Engineer at Qquench.', 'active'),
        ('jgite@qquench.ai', ${adminHash}, 'Juily Gite', 'faculty', 'Founder, Studio Incubator', '/images/juily-gite.webp', 'Juily has spent 25+ years in design and enterprise learning, and once led creative teams of up to 1,500 designers. She runs the studio and teaches the AI Product Design and Agentic AI programme in person in Pune.', 'active'),
        ('jbhavsar@qquench.ai', ${adminHash}, 'Jitendra Bhavsar (JB)', 'faculty', 'Co-faculty, AI build', '/images/jitendra-bhavsar.webp', 'JB leads technical delivery and AI automation at Qquench and teaches the build side of the programme.', 'active'),
        ('ashish.b@qquench.ai', ${adminHash}, 'Ashish', 'editor', 'Reviewer & Content Editor', NULL, 'Editorial reviewer and content evaluator at Qquench and Studio Incubator.', 'active')
      ON CONFLICT (email) DO UPDATE SET
        name = CASE WHEN custom_admin_users.name = 'Super Admin' THEN 'Studio Incubator' ELSE custom_admin_users.name END,
        job_title = COALESCE(NULLIF(custom_admin_users.job_title, ''), EXCLUDED.job_title),
        avatar = COALESCE(NULLIF(custom_admin_users.avatar, ''), EXCLUDED.avatar),
        bio = COALESCE(NULLIF(custom_admin_users.bio, ''), EXCLUDED.bio),
        status = 'active';
    `

    // Clean up legacy dummy admin and student seeds
    await sql`DELETE FROM custom_admin_users WHERE email = 'admin@studioincubator.com';`
    await sql`DELETE FROM custom_students WHERE email IN ('sameer.joshi@example.com', 'aarav.sharma@example.com');`


    // 16. Seed Media Folders if empty
    const existingFolders = await sql`SELECT id FROM custom_media_folders LIMIT 1`
    if (existingFolders.length === 0) {
      await sql`
        INSERT INTO custom_media_folders (name, slug, path)
        VALUES 
          ('Site Assets', 'site-assets', '/site-assets'),
          ('Blog & Editorial', 'blog-assets', '/blog-assets'),
          ('Case Studies & Work', 'case-studies', '/case-studies'),
          ('Team & Authors', 'team', '/team'),
          ('Documents', 'documents', '/documents'),
          ('SEO & Social', 'seo-social', '/seo-social');
      `
    }

    // Clean up leftover Studio-specific form configs and system journey triggers
    await sql`DELETE FROM custom_form_configs WHERE slug IN ('session_booking', 'create_account', 'programme_guide', 'login');`
    await sql`DELETE FROM custom_journey_triggers WHERE is_system = true;`

    // 17. Seed Form Configurations if missing
    for (const form of INITIAL_FORM_CONFIGS) {
      const existing = await sql`SELECT id FROM custom_form_configs WHERE slug = ${form.slug} LIMIT 1`
      if (existing.length === 0) {
        const fieldsJson = JSON.stringify(form.fields || [])
        const submitJson = JSON.stringify(form.submitConfig || {})
        const clientJson = JSON.stringify(form.clientTemplate || {})
        const adminJson = JSON.stringify(form.adminTemplate || {})
        const notificationsJson = JSON.stringify(form.notifications || {})

        await sql`
          INSERT INTO custom_form_configs (
            slug, name, route, description, badge_color, dot_color, status,
            fields, submit_config, client_template, admin_template, notifications
          ) VALUES (
            ${form.slug},
            ${form.name},
            ${form.route},
            ${form.description || ''},
            ${form.badgeColor || 'bg-slate-100 text-slate-700 border-slate-200'},
            ${form.dotColor || 'bg-slate-500'},
            ${form.status || 'Live'},
            ${fieldsJson}::jsonb,
            ${submitJson}::jsonb,
            ${clientJson}::jsonb,
            ${adminJson}::jsonb,
            ${notificationsJson}::jsonb
          );
        `
      } else {
        // Sync any updated default fields (e.g. consent customErrorMessage or phone patterns or removed redundant footnotes)
        await sql`
          UPDATE custom_form_configs
          SET fields = ${JSON.stringify(form.fields || [])}::jsonb,
              submit_config = ${JSON.stringify(form.submitConfig || {})}::jsonb
          WHERE slug = ${form.slug}
            AND (
              fields::text NOT LIKE '%customErrorMessage%'
              OR fields::text NOT LIKE '%[6-9][0-9]{9}%'
              OR submit_config::text LIKE '%We use these details only to send the guide%'
            );
        `
      }
    }

    // Auto-drop Studio-specific tables & enums
    await sql`DROP TABLE IF EXISTS custom_readiness_bookings CASCADE;`
    await sql`DROP TABLE IF EXISTS custom_readiness_sessions CASCADE;`
    await sql`DROP TABLE IF EXISTS custom_student_assessments CASCADE;`
    await sql`DROP TABLE IF EXISTS custom_student_activities CASCADE;`
    await sql`DROP TABLE IF EXISTS custom_assessment_mobile_sessions CASCADE;`
    await sql`DROP TABLE IF EXISTS custom_password_reset_tokens CASCADE;`
    await sql`DROP TABLE IF EXISTS custom_students CASCADE;`
    await sql`DROP TABLE IF EXISTS custom_cohorts CASCADE;`
    await sql`DROP TABLE IF EXISTS custom_assessment_questions CASCADE;`
    await sql`DROP TABLE IF EXISTS custom_video_topics CASCADE;`
    await sql`DROP TABLE IF EXISTS custom_quiz_presets CASCADE;`
    await sql`DROP TYPE IF EXISTS custom_cohort_status CASCADE;`
    await sql`DROP TYPE IF EXISTS custom_session_status CASCADE;`

    // Auto-clean Studio Incubator defaults in custom_campus_settings
    await sql`
      UPDATE custom_campus_settings
      SET
        institute_legal_name = 'Contagion',
        tagline = 'Brand, Digital & AI-Native Creative Consultancy',
        campus_location = '',
        support_email = 'hello@contagion.com',
        desk_phone = '',
        whatsapp_phone = '',
        google_maps_url = '',
        landmark_notice = '',
        linkedin_url = '',
        instagram_url = '',
        facebook_url = '',
        storage_driver = 'local',
        storage_bucket = 'contagion-media',
        r2_custom_domain = '',
        public_edge_url = '',
        chat_assistant_name = 'Contagion AI',
        chat_subtitle = 'Brand & AI-Native Assistant',
        chat_greeting = 'Hi! Ask us anything about Contagion''s brand strategy, identity, packaging, digital experiences, or AI-native capabilities — or how to start a project.',
        chat_quick_pills = 'What we do,AI-Native capabilities,Industries,Start a project',
        chat_predictive_actions = 'What services do you offer?,Tell me about AI-Native work,Which industries do you work with?,How do we start a project?',
        chat_enabled = false,
        smtp_from_name = 'Contagion',
        smtp_from_email = 'hello@contagion.com',
        webhook_events = '["submission.created"]'
      WHERE institute_legal_name ILIKE '%Studio Incubator%'
         OR support_email ILIKE '%studioincubator.com%';
    `

    // Auto-clean Studio admin users & seed Contagion admin
    await sql`DELETE FROM custom_admin_users WHERE email IN ('hello@studioincubator.com', 'admin@studioincubator.com', 'jgite@qquench.ai', 'jbhavsar@qquench.ai');`
    await sql`
      INSERT INTO custom_admin_users (email, password_hash, name, role, job_title, status)
      VALUES ('admin@contagion.com', ${adminHash}, 'Contagion Admin', 'superadmin', 'Administrator', 'active')
      ON CONFLICT (email) DO NOTHING;
    `

    // Auto-clean Studio media folders & notifications
    await sql`
      DELETE FROM custom_media_folders
      WHERE slug IN ('campus-studio', 'student-work', 'applicant-videos', 'faculty')
        AND NOT EXISTS (SELECT 1 FROM custom_media_assets WHERE folder_id = custom_media_folders.id);
    `
    await sql`
      DELETE FROM custom_admin_notifications
      WHERE type IN ('student_application', 'gate_progression', 'session_booking', 'employer_inquiry')
         OR message ILIKE '%Cohort 1%'
         OR message ILIKE '%Studio Incubator%';
    `
    await sql`
      UPDATE custom_form_configs
      SET notifications = REPLACE(notifications::text, 'hello@studioincubator.com', 'hello@contagion.com')::jsonb
      WHERE notifications::text LIKE '%hello@studioincubator.com%';
    `
    await ensureSeoSchema(sql)
    await ensureBlogSchema(sql)
    await ensureCaseStudySchema(sql)
    await sql`ALTER TABLE custom_blog_posts ADD COLUMN IF NOT EXISTS show_featured_image_on_page BOOLEAN NOT NULL DEFAULT true`
    await sql`ALTER TABLE custom_blog_posts ADD COLUMN IF NOT EXISTS show_pre_text_on_page BOOLEAN NOT NULL DEFAULT true`
    await sql`ALTER TABLE custom_blog_posts ADD COLUMN IF NOT EXISTS show_in_short_on_page BOOLEAN NOT NULL DEFAULT true`
    await ensureMaintenanceSchema(sql)
    await ensureAiGatewaySchema(sql)
    await ensureCookieSchema(sql)
    await ensureGlobalVariablesSchema(sql)
    await ensureWebsiteSectionsSchema(sql)
    await ensureDocumentsSchema(sql)

    // Ensure deleted_at exists on all soft-deletable tables
    await sql`
      DO $$
      DECLARE
        tbl TEXT;
      BEGIN
        FOREACH tbl IN ARRAY ARRAY[
          'custom_admin_users',
          'custom_email_blasts',
          'custom_form_configs',
          'custom_page_schemas',
          'custom_injected_scripts',
          'custom_blog_categories',
          'custom_case_study_categories',
          'custom_case_studies',
          'custom_blog_posts',
          'custom_content_blocks',
          'custom_seo_redirects',
          'custom_ai_api_keys',
          'custom_ai_gateway_settings',
          'custom_downloadable_documents'
        ]
        LOOP
          IF to_regclass('public.' || tbl) IS NOT NULL THEN
            EXECUTE format('ALTER TABLE %I ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP;', tbl);
          END IF;
        END LOOP;
      END $$;
    `

    isMigrated = true
    await sql.end()
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err)
    console.warn(`[Database] Auto-migration skipped (database unavailable): ${errorMsg}`)
    isMigrated = true
    try {
      await sql.end({ timeout: 1 })
    } catch {
      // ignore
    }
  } finally {
    migrationPromise = null
  }
}

export async function ensureDatabaseSchema(): Promise<void> {
  if (isMigrated) return
  if (process.env.NEXT_PHASE === 'phase-production-build') {
    isMigrated = true
    return
  }
  if (!migrationPromise) {
    migrationPromise = runSchemaSync()
  }
  return migrationPromise
}

