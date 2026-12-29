import { pgTable, text, serial, timestamp, boolean, integer, jsonb, pgEnum, primaryKey } from 'drizzle-orm/pg-core'


export interface PaymentGateway {
  id: string
  label: string
  isDefault?: boolean
  upiEnabled: boolean
  upiId: string
  upiPayeeName: string
  upiMcc?: string
  bankTransferEnabled: boolean
  bankAccountNumber: string
  bankIfsc: string
  bankName: string
  bankBranch: string
  bankBeneficiaryName: string
  paymentContactWhatsapp?: string
  paymentContactEmail?: string
  upiQrSvg?: string | null
}

// 1. Staff / Admin Users
export const adminUsers = pgTable('custom_admin_users', {
  id: serial('id').primaryKey(),
  uuid: text('uuid').unique(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  name: text('name').notNull(),
  role: text('role').default('admin').notNull(),
  avatar: text('avatar'),
  status: text('status').default('active').notNull(),
  phone: text('phone'),
  jobTitle: text('job_title'),
  bio: text('bio'),
  lastLoginAt: timestamp('last_login_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
  deletedAt: timestamp('deleted_at'),
})

// 2. Cohorts
export const cohorts = pgTable('custom_cohorts', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  startDate: timestamp('start_date').notNull(),
  endDate: timestamp('end_date').notNull(),
  applicationDeadline: timestamp('application_deadline').notNull(),
  balanceDueDate: timestamp('balance_due_date'),
  seatCapacity: integer('seat_capacity').default(12).notNull(),
  standardFee: integer('standard_fee').default(150000).notNull(),
  launchOfferFee: integer('launch_offer_fee').default(130000).notNull(),
  depositAmount: integer('deposit_amount').default(10000).notNull(),
  maxCredits: integer('max_credits').default(10000).notNull(),
  hasUiuxAddon: boolean('has_uiux_addon').default(true).notNull(),
  uiuxAddonFee: integer('uiux_addon_fee').default(20000).notNull(),
  scholarshipHigher: integer('scholarship_higher').default(20000).notNull(),
  scholarshipModerate: integer('scholarship_moderate').default(10000).notNull(),
  scholarshipBasic: integer('scholarship_basic').default(0).notNull(),
  accountCreatedCredit: integer('account_created_credit').default(2000).notNull(),
  applicationSubmittedCredit: integer('application_submitted_credit').default(4000).notNull(),
  readinessSessionCredit: integer('readiness_session_credit').default(2000).notNull(),
  socialSharePlatformCredit: integer('social_share_platform_credit').default(500).notNull(),
  maxSocialShareCredit: integer('max_social_share_credit').default(2000).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
  deletedAt: timestamp('deleted_at'),
})

// 3. Students / Applicants
export const students = pgTable('custom_students', {
  id: serial('id').primaryKey(),
  uuid: text('uuid').unique(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  name: text('name').notNull(),
  avatar: text('avatar'),
  phone: text('phone'),
  linkedin: text('linkedin'),
  background: text('background'),
  status: text('status').default('pending_verification').notNull(),
  isVerified: boolean('is_verified').default(false).notNull(),
  isSuspended: boolean('is_suspended').default(false).notNull(),
  cohort: text('cohort').default('cohort-1').notNull(),
  cohortSlug: text('cohort_slug').default('cohort-1').notNull(),
  assignedPod: text('assigned_pod').default('unassigned'),
  appliedDate: timestamp('applied_date').defaultNow(),
  decisionDate: timestamp('decision_date'),
  rejectionReason: text('rejection_reason'),
  facultyNotes: text('faculty_notes'),
  feedbackToCandidate: text('feedback_to_candidate'),

  // Selection Stages (1-5)
  stage1Completed: boolean('stage1_completed').default(true),
  speakingTaskStatus: text('speaking_task_status').default('pending'),
  speakingTaskUrl: text('speaking_task_url'),
  speakingTaskScore: integer('speaking_task_score'),
  speakingTaskNotes: text('speaking_task_notes'),
  thinkingTaskStatus: text('thinking_task_status').default('pending'),
  thinkingTaskUrl: text('thinking_task_url'),
  thinkingTaskScore: integer('thinking_task_score'),
  thinkingTaskNotes: text('thinking_task_notes'),
  directionPreference: text('direction_preference'),
  conversationStatus: text('conversation_status').default('not_scheduled'),
  conversationDate: timestamp('conversation_date'),
  interviewer: text('interviewer').default('Juily & JB'),
  conversationNotes: text('conversation_notes'),

  // Selection Gates (1-8)
  gatesProgress: jsonb('gates_progress').$type<{
    gate1_aptitude?: boolean
    gate2_creative?: boolean
    gate3_speaking?: boolean
    gate4_literacy?: boolean
    gate5_readiness?: boolean
    gate6_interview?: boolean
    gate7_technical?: boolean
    gate8_board?: boolean
  }>().default({
    gate1_aptitude: false,
    gate2_creative: false,
    gate3_speaking: false,
    gate4_literacy: false,
    gate5_readiness: false,
    gate6_interview: false,
    gate7_technical: false,
    gate8_board: false,
  }),

  // Pre-flight checklist
  checklistHardware: boolean('checklist_hardware').default(false),
  checklistTools: boolean('checklist_tools').default(false),
  checklistAttendance: boolean('checklist_attendance').default(false),
  checklistIntegrity: boolean('checklist_integrity').default(false),
  checklistDiscoveryBooked: boolean('checklist_discovery_booked').default(false),
  checklistSubmittedAt: timestamp('checklist_submitted_at'),
  checklist: jsonb('checklist').$type<{
    hardware?: boolean
    tools?: boolean
    attendance?: boolean
    integrity?: boolean
  }>().default({
    hardware: false,
    tools: false,
    attendance: false,
    integrity: false,
  }),

  // Milestone Credits & Fees
  creditsEarned: integer('credits_earned').default(2000).notNull(),
  scholarshipBand: text('scholarship_band').default('none'),
  scholarshipAmount: integer('scholarship_amount').default(0).notNull(),
  additionalDiscount: integer('additional_discount').default(0).notNull(),
  additionalDiscountReason: text('additional_discount_reason'),
  hasUiuxAddon: boolean('has_uiux_addon').default(false).notNull(),
  uiuxAddonFee: integer('uiux_addon_fee').default(20000).notNull(),
  netPayableFee: integer('net_payable_fee').default(128000).notNull(),
  finalFee: integer('final_fee').default(128000).notNull(),
  paymentOption: text('payment_option').default('unpaid'),
  applyCreditsToEmi: boolean('apply_credits_to_emi').default(false).notNull(),
  applyScholarshipToEmi: boolean('apply_scholarship_to_emi').default(false).notNull(),
  depositPaid: boolean('deposit_paid').default(false).notNull(),
  depositPaidAt: timestamp('deposit_paid_at'),
  depositTransactionRef: text('deposit_transaction_ref'),
  depositNotes: text('deposit_notes'),
  remainingPaid: boolean('remaining_paid').default(false).notNull(),
  remainingPaidAt: timestamp('remaining_paid_at'),
  remainingTransactionRef: text('remaining_transaction_ref'),
  remainingNotes: text('remaining_notes'),
  installments: jsonb('installments').$type<Array<{
    number: number
    label: string
    amount: number
    dueDate?: string
    paid: boolean
    paidAt?: string
    transactionRef?: string
    notes?: string
  }>>().default([]),
  paymentNotes: text('payment_notes'),
  paymentGatewayId: text('payment_gateway_id'),
  seatConfirmed: boolean('seat_confirmed').default(false).notNull(),
  seatConfirmedAt: timestamp('seat_confirmed_at'),

  // Credit Milestones (Max ₹10,000)
  creditEvents: jsonb('credit_events').$type<{
    accountCreated?: boolean
    applicationSubmitted?: boolean
    readinessBooked?: boolean
    socialShareCompleted?: boolean
    socialShares?: {
      linkedin?: boolean
      whatsapp?: boolean
      twitter?: boolean
      facebook?: boolean
      instagram?: boolean
    }
    selfCheckCompleted?: boolean
    speakingTaskCompleted?: boolean
  }>().default({
    accountCreated: true,
    applicationSubmitted: false,
    readinessBooked: false,
    socialShareCompleted: false,
    socialShares: {
      linkedin: false,
      whatsapp: false,
      twitter: false,
      facebook: false,
      instagram: false,
    },
  }),

  // Access & Gating
  canAccessSyllabus: boolean('can_access_syllabus').default(false),
  canSubmitTasks: boolean('can_submit_tasks').default(true),
  canViewPodRoster: boolean('can_view_pod_roster').default(false),
  customNotice: text('custom_notice'),

  // Onboarding & Journey Telemetry
  cardsExplored: jsonb('cards_explored').$type<string[]>().default([]),
  activeJourneyStage: integer('active_journey_stage').default(1),
  assessmentProgress: jsonb('assessment_progress').$type<{
    step: number
    answers: Record<string, any>
    route: { track: string; level: string; senior: boolean } | null
    picked: string[] | null
    startedAt: number
    elapsedSeconds?: number
    sessionsCount?: number
    lastResumedAt?: string
    videoData?: { secs: number; url?: string; isMobile?: boolean } | null
    lastSavedAt?: string
  } | null>().default(null),
  assessmentSubmitted: boolean('assessment_submitted').default(false),
  assessmentSubmittedAt: timestamp('assessment_submitted_at'),

  // Marketing Attribution (Google Ads, Meta, UTMs & Click IDs)
  utmSource: text('utm_source'),
  utmMedium: text('utm_medium'),
  utmCampaign: text('utm_campaign'),
  utmTerm: text('utm_term'),
  utmContent: text('utm_content'),
  gclid: text('gclid'),
  gbraid: text('gbraid'),
  wbraid: text('wbraid'),
  adgroup: text('adgroup'),
  keyword: text('keyword'),
  firstTouchAttribution: jsonb('first_touch_attribution').$type<Record<string, unknown>>(),
  lastTouchAttribution: jsonb('last_touch_attribution').$type<Record<string, unknown>>(),

  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
  deletedAt: timestamp('deleted_at'),
})

// 4. Free Readiness Sessions
export const readinessSessions = pgTable('custom_readiness_sessions', {
  id: serial('id').primaryKey(),
  date: timestamp('date').notNull(),
  timeSlot: text('time_slot').default('10:30 AM – 12:30 PM').notNull(),
  label: text('label').notNull(), // e.g. "Sat 21 Nov 2026"
  maxCapacity: integer('max_capacity').default(16).notNull(),
  notes: text('notes'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

// 5. Readiness Bookings
export const readinessBookings = pgTable('custom_readiness_bookings', {
  id: serial('id').primaryKey(),
  sessionId: integer('session_id').references(() => readinessSessions.id).notNull(),
  name: text('name').notNull(),
  phone: text('phone').notNull(),
  email: text('email').notNull(),
  background: text('background'),
  attended: boolean('attended').default(false).notNull(),
  convertedToStudent: boolean('converted_to_student').default(false).notNull(),
  passSent: boolean('pass_sent').default(false).notNull(),
  status: text('status').default('registered').notNull(), // 'registered' | 'attended' | 'cancelled'
  cancellationReason: text('cancellation_reason'),
  cancelledAt: timestamp('cancelled_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

// 6. Media Assets & Virtual Folders
export const mediaFolders = pgTable('custom_media_folders', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  slug: text('slug').notNull(),
  parentId: integer('parent_id'),
  path: text('path').notNull().unique(), // e.g. "/campus/studios"
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

export const mediaAssets = pgTable('custom_media_assets', {
  id: serial('id').primaryKey(),
  folderId: integer('folder_id').references(() => mediaFolders.id),
  key: text('key').notNull().unique(), // R2 object key
  filename: text('filename').notNull(),
  publicUrl: text('public_url').notNull(),
  mimeType: text('mime_type').notNull(),
  filesize: integer('filesize').notNull(),
  width: integer('width'),
  height: integer('height'),
  altText: text('alt_text'),
  fileHash: text('file_hash'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

// 7. Email Templates
export const emailTemplates = pgTable('custom_email_templates', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  subject: text('subject').notNull(),
  htmlContent: text('html_content').notNull(),
  description: text('description'),
  variables: jsonb('variables').$type<string[]>().default([]),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
})

// 7b. Journey Triggers & Lifecycle Automations (System + Custom User Data Triggers)
export interface TriggerConditionRule {
  id?: string
  field:
    | 'status'
    | 'cohort'
    | 'credits'
    | 'auto_score'
    | 'cards_read'
    | 'background'
    | 'route_track'
    | 'deposit_paid'
    | 'hours_since_signup'
    | 'video_status'
    | 'document_slug'
    | 'document_viewed'
    | 'document_download_count'
    | 'document_dispatched'
  operator: 'equals' | 'not_equals' | 'greater_than' | 'less_than' | 'contains'
  value: string
}

export const journeyTriggers = pgTable('custom_journey_triggers', {
  id: serial('id').primaryKey(),
  triggerKey: text('trigger_key').notNull().unique(), // 'welcome', 'app_unlocked', or custom slug
  name: text('name').notNull(),
  category: text('category').notNull().default('instant'), // 'instant' | 'scheduled'
  description: text('description'),
  templateId: integer('template_id'),
  subject: text('subject').notNull(),
  htmlContent: text('html_content').notNull(),
  isEnabled: boolean('is_enabled').notNull().default(true),
  sendToCandidate: boolean('send_to_candidate').notNull().default(true),
  sendToAdmin: boolean('send_to_admin').notNull().default(false),
  sendWhatsappCandidate: boolean('send_whatsapp_candidate').notNull().default(false),
  sendWhatsappAdmin: boolean('send_whatsapp_admin').notNull().default(false),
  whatsappContent: text('whatsapp_content'),
  whatsappImageUrl: text('whatsapp_image_url'),
  adminRecipients: text('admin_recipients').default('hello@studioincubator.com'),
  adminSubject: text('admin_subject'),
  adminHtmlContent: text('admin_html_content'),
  adminWhatsappContent: text('admin_whatsapp_content'),
  adminWhatsappImageUrl: text('admin_whatsapp_image_url'),
  adminWhatsappPhone: text('admin_whatsapp_phone'),
  delayHours: integer('delay_hours').default(24),
  cronExpression: text('cron_expression').default('0 10 * * *'),
  isSystem: boolean('is_system').notNull().default(false),
  conditionRules: jsonb('condition_rules').$type<TriggerConditionRule[]>().default([]).notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
})

// 7c. Student Email Blasts & Broadcasts (Scheduled or Instant)
export const emailBlasts = pgTable('custom_email_blasts', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  subject: text('subject').notNull(),
  htmlContent: text('html_content').notNull(),
  audienceFilter: text('audience_filter').notNull().default('all'), // 'all' | 'pending_verification' | 'submitted' | 'selected' | 'enrolled' | 'custom_emails'
  customEmails: text('custom_emails'),
  recipientCount: integer('recipient_count').notNull().default(0),
  smtpChannel: text('smtp_channel').notNull().default('primary'), // 'primary' | 'secondary'
  status: text('status').notNull().default('draft'), // 'draft' | 'scheduled' | 'sent' | 'cancelled'
  scheduledAt: timestamp('scheduled_at'),
  sentAt: timestamp('sent_at'),
  sentBy: text('sent_by').default('Admissions Desk'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
  deletedAt: timestamp('deleted_at'),
})

// 8. Form Submissions (Leads)
export const formSubmissions = pgTable('custom_form_submissions', {
  id: serial('id').primaryKey(),
  formName: text('form_name').notNull(), // 'contact', 'booking', 'employer_inquiry'
  data: jsonb('data').notNull(),
  status: text('status').default('new').notNull(), // 'new', 'contacted', 'closed'
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

// 8b. Dynamic Form Configurations
export const formConfigs = pgTable('custom_form_configs', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(), // e.g. 'contact', 'session_booking', 'create_account', 'programme_guide', 'login'
  name: text('name').notNull(),
  route: text('route').notNull(),
  description: text('description'),
  badgeColor: text('badge_color').default('bg-slate-100 text-slate-700 border-slate-200'),
  dotColor: text('dot_color').default('bg-slate-500'),
  status: text('status').notNull().default('Live'), // 'Live' | 'Draft' | 'Archived'
  fields: jsonb('fields').$type<Record<string, unknown>[]>().notNull().default([]),
  submitConfig: jsonb('submit_config').$type<Record<string, unknown>>(),
  clientTemplate: jsonb('client_template').$type<Record<string, unknown>>(),
  adminTemplate: jsonb('admin_template').$type<Record<string, unknown>>(),
  notifications: jsonb('notifications').$type<Record<string, unknown>>(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
  deletedAt: timestamp('deleted_at'),
})

// 9. Campus & System Settings
export const campusSettings = pgTable('custom_campus_settings', {
  id: serial('id').primaryKey(),
  instituteLegalName: text('institute_legal_name').notNull().default('Studio Incubator'),
  tagline: text('tagline').notNull().default('AI Product Design & Agentic AI Institute'),
  titleSeparator: text('title_separator').notNull().default('|'),
  siteLogo: text('site_logo').default('/email-assets/logo-navy.png'),
  faviconUrl: text('favicon_url').default('/studio-incubator-favicon.jpg'),
  campusLocation: text('campus_location').notNull().default('101, Anushree Apartment, Ghole Road, opposite MJM Hospital Lane, above Hotel Namaskar, Shivajinagar, Pune, Maharashtra 411005'),
  supportEmail: text('support_email').notNull().default('hello@studioincubator.com'),
  deskPhone: text('desk_phone').notNull().default('+91 70305 08811'),
  whatsappPhone: text('whatsapp_phone').notNull().default('+91 70305 08822'),
  googleMapsUrl: text('google_maps_url').notNull().default('https://www.google.com/maps/search/?api=1&query=Studio+Incubator+Ghole+Road+Shivajinagar+Pune'),
  enquiriesHours: text('enquiries_hours').notNull().default('Monday to Friday, 9:00 am to 4:00 pm'),
  studioHours: text('studio_hours').notNull().default('Monday to Friday, 8:00 am to 5:00 pm'),
  landmarkNotice: text('landmark_notice').notNull().default('Opposite MJM Hospital Lane, above Hotel Namaskar. Close to Deccan, FC Road, JM Road and Shivajinagar station.'),
  
  // Legal Policies & Compliance
  privacyUrl: text('privacy_url').notNull().default('/privacy'),
  termsUrl: text('terms_url').notNull().default('/terms'),

  // Social Media Profiles
  linkedinUrl: text('linkedin_url').notNull().default('https://in.linkedin.com/company/studio-incubator'),
  instagramUrl: text('instagram_url').notNull().default('https://www.instagram.com/studio_incubator/'),
  facebookUrl: text('facebook_url').notNull().default('https://www.facebook.com/PuneStudioIncubator/'),
  youtubeUrl: text('youtube_url').notNull().default(''),
  twitterUrl: text('twitter_url').notNull().default(''),

  storageDriver: text('storage_driver').notNull().default('r2'), // 'r2' | 'local'
  storageBucket: text('storage_bucket').notNull().default('studio-incubator-media'),
  r2AccountId: text('r2_account_id'),
  r2AccessKeyId: text('r2_access_key_id'),
  r2SecretAccessKey: text('r2_secret_access_key'),
  r2CustomDomain: text('r2_custom_domain').default(''),
  publicEdgeUrl: text('public_edge_url').notNull().default(''),
  cfZoneId: text('cf_zone_id'),
  cfApiToken: text('cf_api_token'),
  standardFee: integer('standard_fee').notNull().default(150000),
  launchOfferFee: integer('launch_offer_fee').notNull().default(130000),
  depositAmount: integer('deposit_amount').notNull().default(10000),
  uiuxAddonFee: integer('uiux_addon_fee').notNull().default(20000),
  maxMilestoneCredits: integer('max_milestone_credits').notNull().default(10000),
  mandatoryVerification: boolean('mandatory_verification').notNull().default(true),
  bcryptHashingEnabled: boolean('bcrypt_hashing_enabled').notNull().default(true),
  jwtSessionsEnabled: boolean('jwt_sessions_enabled').notNull().default(true),

  // Payment & Banking Controls (UPI QR & Bank Transfer)
  paymentGateways: jsonb('payment_gateways').$type<PaymentGateway[]>().default([]),
  upiEnabled: boolean('upi_enabled').notNull().default(true),
  upiId: text('upi_id').notNull().default('studioincubator@icici'),
  upiPayeeName: text('upi_payee_name').notNull().default('Studio Incubator'),
  upiMcc: text('upi_mcc').notNull().default(''),
  bankTransferEnabled: boolean('bank_transfer_enabled').notNull().default(true),
  bankAccountNumber: text('bank_account_number').notNull().default('001234567890'),
  bankIfsc: text('bank_ifsc').notNull().default('ICIC0000012'),
  bankName: text('bank_name').notNull().default('ICICI Bank'),
  bankBranch: text('bank_branch').notNull().default('Shivajinagar, Pune'),
  bankBeneficiaryName: text('bank_beneficiary_name').notNull().default('Studio Incubator Pvt Ltd'),
  paymentContactWhatsapp: text('payment_contact_whatsapp').notNull().default('+91 70305 08822'),
  paymentContactEmail: text('payment_contact_email').notNull().default('hello@studioincubator.com'),
  upiQrSvg: text('upi_qr_svg'),

  // 10. Webhooks (Outbound Events)
  webhookUrl: text('webhook_url'),
  webhookSecret: text('webhook_secret'),
  webhookEvents: text('webhook_events').notNull().default('["submission.created","session.booked","application.received"]'),
  webhookEnabled: boolean('webhook_enabled').notNull().default(false),

  // 11. Chat Assistant (SIA AI & n8n Integration)
  chatWebhookUrl: text('chat_webhook_url'),
  chatWebhookSecret: text('chat_webhook_secret'),
  chatAssistantName: text('chat_assistant_name').notNull().default('SIA'),
  chatSubtitle: text('chat_subtitle').notNull().default('AI assistant'),
  chatGreeting: text('chat_greeting').notNull().default("Hi, I'm SIA — Studio Incubator's AI assistant. Ask me anything about the 12-week Agentic AI UX programme, our live Pune studio, tuition fees, or booking a free session!"),
  chatQuickPills: text('chat_quick_pills').notNull().default('The programme,Fees,Book a session,Pune Studio'),
  chatPredictiveActions: text('chat_predictive_actions').notNull().default('What is the eligibility?,How much is tuition?,When is next Saturday session?,How to apply?'),
  chatEnabled: boolean('chat_enabled').notNull().default(true),

  // 12. Email Dispatch Gateway (SMTP or n8n Webhook)
  emailDriver: text('email_driver').notNull().default('smtp'), // 'smtp' | 'webhook'
  emailWebhookUrl: text('email_webhook_url'),
  emailWebhookSecret: text('email_webhook_secret'),
  smtpHost: text('smtp_host'),
  smtpPort: integer('smtp_port').notNull().default(587),
  smtpUser: text('smtp_user'),
  smtpPassword: text('smtp_password'),
  smtpFromName: text('smtp_from_name').notNull().default('Studio Incubator'),
  smtpFromEmail: text('smtp_from_email').notNull().default('hello@studioincubator.com'),
  smtpSecure: boolean('smtp_secure').notNull().default(false),

  // 12b. Secondary SMTP Relay (Dedicated Bulk / Broadcast Relay)
  secondarySmtpHost: text('secondary_smtp_host'),
  secondarySmtpPort: integer('secondary_smtp_port').notNull().default(587),
  secondarySmtpUser: text('secondary_smtp_user'),
  secondarySmtpPassword: text('secondary_smtp_password'),
  secondarySmtpFromName: text('secondary_smtp_from_name').notNull().default('Studio Incubator Announcements'),
  secondarySmtpFromEmail: text('secondary_smtp_from_email').notNull().default('announcements@studioincubator.com'),
  secondarySmtpSecure: boolean('secondary_smtp_secure').notNull().default(false),
  secondarySmtpEnabled: boolean('secondary_smtp_enabled').notNull().default(false),
  savedSmtpRelays: jsonb('saved_smtp_relays').$type<Record<string, unknown>[]>().notNull().default([]),

  // 13. WhatsApp Outbound Gateway (GOWa / wa.qquench.com)
  whatsappWebhookUrl: text('whatsapp_webhook_url').default('https://wa.qquench.com/send/message'),
  whatsappAuthType: text('whatsapp_auth_type').default('basic'), // 'basic' | 'bearer' | 'none'
  whatsappUsername: text('whatsapp_username').default('qquench'),
  whatsappPassword: text('whatsapp_password'),
  whatsappEnabled: boolean('whatsapp_enabled').notNull().default(true),
  whatsappAdminAlertsEnabled: boolean('whatsapp_admin_alerts_enabled').notNull().default(true),
  whatsappAdminAlertPhone: text('whatsapp_admin_alert_phone').default('+91 70305 08822'),

  // 14. Dynamic Candidate Journey Steps Copy (Managed via Admin)
  // 15. Applicant Assessment & Video Recording Defaults (Configured via Admin Settings)
  assessmentVideoSessionLimitMinutes: integer('assessment_video_session_limit_minutes').notNull().default(10),
  assessmentVideoMinDurationSeconds: integer('assessment_video_min_duration_seconds').notNull().default(120),
  assessmentVideoMaxDurationSeconds: integer('assessment_video_max_duration_seconds').notNull().default(150),

  journeyStepsConfig: jsonb('journey_steps_config').$type<Record<string, {
    greeting?: string
    subtitle?: string
    description?: string
    ctaText?: string
    ctaHref?: string
  }>>(),

  updatedAt: timestamp('updated_at').defaultNow().notNull(),
})

// 13. Admin In-App Notifications System
export const adminNotifications = pgTable('custom_admin_notifications', {
  id: serial('id').primaryKey(),
  type: text('type').notNull(), // 'lead_submission' | 'session_booking' | 'student_application' | 'system'
  title: text('title').notNull(),
  message: text('message').notNull(),
  link: text('link'), // e.g. '/admin/leads?tab=submissions&form=contact'
  isRead: boolean('is_read').default(false).notNull(),
  metadata: jsonb('metadata'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

// 14. Student Adaptive Assessments
export const studentAssessments = pgTable('custom_student_assessments', {
  id: serial('id').primaryKey(),
  studentId: integer('student_id').references(() => students.id).notNull(),
  attemptId: text('attempt_id').notNull().unique(),
  status: text('status').default('submitted').notNull(), // 'started' | 'submitted' | 'reviewed'

  // Route computed adaptively
  routeTrack: text('route_track').notNull(), // 'design' | 'tech' | 'product' | 'early'
  routeLevel: text('route_level').notNull(), // 'core' | 'user' | 'builder'
  isSenior: boolean('is_senior').default(false).notNull(),

  // Picked Questions & Answers
  pickedQuestions: jsonb('picked_questions').$type<string[]>().notNull(),
  answers: jsonb('answers').$type<Array<{
    id?: string
    key: string
    section: string
    answer: string | string[] | null
  }>>().notNull(),

  // Media / Video Asset
  videoPublicUrl: text('video_public_url'),
  videoStorageKey: text('video_storage_key'),
  videoSeconds: integer('video_seconds'),
  videoFilesize: integer('video_filesize'),
  videoMimeType: text('video_mime_type'),

  // Automated Scoring (Server-side)
  autoScoreScenarios: integer('auto_score_scenarios').default(0).notNull(), // max 80
  autoScoreSpotProblem: integer('auto_score_spot_problem').default(0).notNull(), // max 20
  totalAutoScore: integer('total_auto_score').default(0).notNull(), // max 100
  scoringDetails: jsonb('scoring_details').$type<Record<string, {
    correct: boolean
    scoreAwarded: number
    maxScore: number
    studentAnswer: unknown
    correctAnswer: unknown
  }>>(),

  // Faculty Evaluation (Juily & JB Review)
  ratingProblemSolving: integer('rating_problem_solving'), // 1-4
  ratingCommunication: integer('rating_communication'), // 1-4
  ratingAiFluency: integer('rating_ai_fluency'), // 1-4
  ratingCommitment: integer('rating_commitment'), // 1-4
  facultyEvaluationNotes: text('faculty_evaluation_notes'),
  evaluatedBy: text('evaluated_by'),
  evaluatedAt: timestamp('evaluated_at'),

  startedAt: timestamp('started_at').notNull(),
  submittedAt: timestamp('submitted_at').defaultNow().notNull(),
  minutesSpent: integer('minutes_spent'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

// 15. Student Journey Activity Logs & Trigger History
export const studentActivities = pgTable('custom_student_activities', {
  id: serial('id').primaryKey(),
  studentId: integer('student_id').references(() => students.id).notNull(),
  eventType: text('event_type').notNull(), // e.g. 'welcome', 'app_submitted', 'card_read', etc.
  title: text('title'),
  message: text('message'),
  eventData: jsonb('event_data'),
  isRead: boolean('is_read').default(false).notNull(),
  dispatchedToWebhook: boolean('dispatched_to_webhook').default(false).notNull(),
  dispatchedToEmail: boolean('dispatched_to_email').default(false).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

// 16. Assessment Mobile Sessions (Cross-Device QR Hand-Off)
export const assessmentMobileSessions = pgTable('custom_assessment_mobile_sessions', {
  id: serial('id').primaryKey(),
  sessionToken: text('session_token').notNull().unique(),
  studentId: integer('student_id').references(() => students.id).notNull(),
  questionKey: text('question_key').notNull(),
  questionPrompt: text('question_prompt'),
  status: text('status').default('pending').notNull(), // 'pending' | 'connected' | 'recording' | 'uploading' | 'completed' | 'permission_denied' | 'upload_error' | 'expired'
  errorMessage: text('error_message'),
  videoPublicUrl: text('video_public_url'),
  videoStorageKey: text('video_storage_key'),
  videoSeconds: integer('video_seconds'),
  videoFilesize: integer('video_filesize'),
  expiresAt: timestamp('expires_at').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
  deletedAt: timestamp('deleted_at'),
})


// 17. Global SEO, AEO & Analytics Settings
export const seoGlobalSettings = pgTable('custom_seo_global_settings', {
  id: serial('id').primaryKey(),
  siteName: text('site_name').notNull().default('Studio Incubator'),
  tagline: text('tagline').notNull().default('AI Product Design & Agentic AI Institute'),
  titleSeparator: text('title_separator').notNull().default('|'),
  defaultTitleTemplate: text('default_title_template').notNull().default('%s | Studio Incubator Pune'),
  defaultDescription: text('default_description')
    .notNull()
    .default(
      '12-week AI Product Design and Agentic AI course in Shivajinagar, Pune. Agents, RAG, automation, governance. No coding. Cohort 1 starts 4 Jan 2027; launch fee from ₹1,20,000.'
    ),
  defaultOgImage: text('default_og_image').default(''),
  defaultCanonicalBase: text('default_canonical_base').notNull().default('https://www.studioincubator.com'),
  twitterHandle: text('twitter_handle').notNull().default('@StudioIncubator'),
  twitterCardType: text('twitter_card_type').notNull().default('summary_large_image'),

  // Tracking Container & Measurement IDs
  gtmContainerId: text('gtm_container_id').default(''),
  ga4MeasurementId: text('ga4_measurement_id').default(''),
  metaPixelId: text('meta_pixel_id').default(''),
  clarityProjectId: text('clarity_project_id').default(''),
  hotjarSiteId: text('hotjar_site_id').default(''),

  // Site Verification Tokens
  googleVerificationToken: text('google_verification_token').default(''),
  bingVerificationToken: text('bing_verification_token').default(''),

  // AI Crawler & AEO Policies
  aiCrawlerPolicies: jsonb('ai_crawler_policies').$type<Record<string, 'allow' | 'disallow'>>().default({
    GPTBot: 'allow',
    PerplexityBot: 'allow',
    ClaudeBot: 'allow',
    'Google-Extended': 'allow',
    'Applebot-Extended': 'allow',
    CCBot: 'disallow',
    Bytespider: 'disallow',
  }),
  customRobotsTxt: text('custom_robots_txt').default(''),
  customLlmsTxt: text('custom_llms_txt').default(''),
  discourageSearchEngines: boolean('discourage_search_engines').notNull().default(true),
  llmsSiteSummary: text('llms_site_summary').default(
    'Studio Incubator is an in-person design and AI learning studio in Shivajinagar, Pune offering a 12-week intensive programme in AI Product Design and Agentic AI. No coding is required.'
  ),

  updatedAt: timestamp('updated_at').defaultNow().notNull(),
})

// 18. Per-Page SEO, AEO & Indexing Metadata
export const pageMetadata = pgTable('custom_page_metadata', {
  id: serial('id').primaryKey(),
  routePath: text('route_path').notNull().unique(), // e.g. '/', '/fees', '/ai-programme', '/blog/what-is-agentic-ai'
  pageName: text('page_name').notNull(), // e.g. 'Home', 'Fees & Scholarships'
  category: text('category').notNull().default('frontend_core'), // 'frontend_core' | 'blog' | 'legal' | 'account' | 'admin'
  metaTitle: text('meta_title'),
  metaDescription: text('meta_description'),
  keywords: text('keywords'),
  canonicalUrl: text('canonical_url'),

  // Social & OpenGraph Overrides
  ogTitle: text('og_title'),
  ogDescription: text('og_description'),
  ogImage: text('og_image'),
  ogType: text('og_type').default('website'),
  twitterCard: text('twitter_card').default('summary_large_image'),

  // Granular Robots Directives
  robotsIndex: boolean('robots_index').default(true).notNull(),
  robotsFollow: boolean('robots_follow').default(true).notNull(),
  robotsNoArchive: boolean('robots_noarchive').default(false).notNull(),
  robotsNoSnippet: boolean('robots_nosnippet').default(false).notNull(),
  robotsNoImageIndex: boolean('robots_noimageindex').default(false).notNull(),
  robotsMaxImagePreview: text('robots_max_image_preview').default('large').notNull(), // 'large' | 'standard' | 'none'

  // Dual Sitemap Settings (XML & HTML)
  sitemapIncluded: boolean('sitemap_included').default(true).notNull(),
  htmlSitemapIncluded: boolean('html_sitemap_included').default(true).notNull(),
  sitemapCategory: text('sitemap_category').default('Programmes & Curriculum').notNull(),
  sitemapChangefreq: text('sitemap_changefreq').default('weekly').notNull(), // 'daily' | 'weekly' | 'monthly' | 'yearly'
  sitemapPriority: text('sitemap_priority').default('0.8').notNull(), // '1.0', '0.9', '0.8', etc.

  // Answer Engine Optimization (AEO)
  aeoDirectAnswer: text('aeo_direct_answer'),
  aeoKeyTakeaways: jsonb('aeo_key_takeaways').$type<string[]>().default([]),
  aeoSpeakableSelector: text('aeo_speakable_selector').default('.aeo-summary, h1, .lead-p'),
  aeoTargetQueries: jsonb('aeo_target_queries').$type<string[]>().default([]),

  isCustomized: boolean('is_customized').default(false).notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
})

export type PageMetadata = typeof pageMetadata.$inferSelect
export type NewPageMetadata = typeof pageMetadata.$inferInsert

// 19. Multi-Schema JSON-LD Structured Data
export const pageSchemas = pgTable('custom_page_schemas', {
  id: serial('id').primaryKey(),
  scope: text('scope').notNull().default('page'), // 'global' | 'page'
  routePath: text('route_path').notNull().default('*'), // '*' for global, or specific route
  schemaType: text('schema_type').notNull(), // 'Organization' | 'Course' | 'FAQPage' | 'Event' | 'BreadcrumbList' | 'LocalBusiness' | 'Article' | 'Person' | 'Custom'
  label: text('label').notNull(), // e.g. 'Cohort 1 Course Schema', 'Shivajinagar LocalBusiness'
  jsonContent: jsonb('json_content').$type<Record<string, unknown>>().notNull(),
  isEnabled: boolean('is_enabled').default(true).notNull(),
  displayOrder: integer('display_order').default(0).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
  deletedAt: timestamp('deleted_at'),
})

// 20. Code & Script Injection (Head, Body Start, Body End)
export const injectedScripts = pgTable('custom_injected_scripts', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(), // e.g. 'Google Tag Manager Container', 'Meta Purchase Pixel'
  placement: text('placement').notNull(), // 'head' | 'body_start' | 'body_end'
  scope: text('scope').notNull().default('global'), // 'global' | 'page'
  routePath: text('route_path').notNull().default('*'), // '*' for global or specific route e.g. '/apply'
  scriptType: text('script_type').notNull().default('html_snippet'), // 'html_snippet' | 'inline_js' | 'external_src'
  codeContent: text('code_content').notNull(),
  isEnabled: boolean('is_enabled').default(true).notNull(),
  isPreset: boolean('is_preset').default(false).notNull(),
  presetKey: text('preset_key'), // 'gtm_head' | 'gtm_body' | 'ga4' | 'meta_pixel' | 'clarity' | 'hotjar'
  priority: integer('priority').default(10).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
  deletedAt: timestamp('deleted_at'),
})

// 21. Blog Categories (for Blog Directory & Topic Browsing)
export const blogCategories = pgTable('custom_blog_categories', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(), // 'agentic-ai', 'building-ai', etc.
  name: text('name').notNull(),
  description: text('description'),
  parentId: integer('parent_id'),
  displayOrder: integer('display_order').default(0).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
  deletedAt: timestamp('deleted_at'),
})

export type BlogCategory = typeof blogCategories.$inferSelect
export type NewBlogCategory = typeof blogCategories.$inferInsert

// 21b. Blog Tags (Editorial Topic Pills & Discovery Registry)
export const blogTags = pgTable('custom_blog_tags', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull().unique(),
  description: text('description'),
  displayOrder: integer('display_order').default(0).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
})

export type BlogTag = typeof blogTags.$inferSelect
export type NewBlogTag = typeof blogTags.$inferInsert

// 21c. Case Study Categories (Portfolio Disciplines for Hardcoded /case-study/* Pages)
export const caseStudyCategories = pgTable('custom_case_study_categories', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  description: text('description'),
  displayOrder: integer('display_order').default(0).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
  deletedAt: timestamp('deleted_at'),
})

export type CaseStudyCategory = typeof caseStudyCategories.$inferSelect
export type NewCaseStudyCategory = typeof caseStudyCategories.$inferInsert

export interface CaseStudySectionInstance {
  id: string
  type: string
  adminLabel?: string
  isVisible: boolean
  data: Record<string, unknown>
}

// 21d. Case Study Registry (Section-Based Dynamic CMS for /case-study/<slug>)
export const caseStudies = pgTable('custom_case_studies', {
  id: serial('id').primaryKey(),
  uuid: text('uuid').unique(),
  slug: text('slug').notNull().unique(),
  routePath: text('route_path').notNull(),
  title: text('title').notNull(),
  clientName: text('client_name'),
  excerpt: text('excerpt'),
  primaryCategorySlug: text('primary_category_slug'),
  coverImage: text('cover_image'),
  coverImageAlt: text('cover_image_alt'),
  hoverImage: text('hover_image'),
  workType: text('work_type').default('commissioned').notNull(), // 'commissioned' | 'concept'
  year: text('year'),
  deliverables: jsonb('deliverables').$type<string[]>().default([]).notNull(),
  sections: jsonb('sections').$type<CaseStudySectionInstance[]>().default([]).notNull(),
  metaTitle: text('meta_title'),
  metaDescription: text('meta_description'),
  ogImage: text('og_image'),
  canonicalUrl: text('canonical_url'),
  publishedAt: timestamp('published_at'),
  status: text('status').default('draft').notNull(), // 'draft' | 'published' | 'archived'
  isFeatured: boolean('is_featured').default(false).notNull(),
  displayOrder: integer('display_order').default(0).notNull(),
  existsInFs: boolean('exists_in_fs').default(true).notNull(),
  lastSyncedAt: timestamp('last_synced_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
  deletedAt: timestamp('deleted_at'),
})

export type CaseStudy = typeof caseStudies.$inferSelect
export type NewCaseStudy = typeof caseStudies.$inferInsert

// 21d-bis. Case Study Revisions (Snapshots on Save / Publish)
export const caseStudyRevisions = pgTable('custom_case_study_revisions', {
  id: serial('id').primaryKey(),
  caseStudyId: integer('case_study_id')
    .notNull()
    .references(() => caseStudies.id, { onDelete: 'cascade' }),
  title: text('title').notNull(),
  slug: text('slug').notNull(),
  status: text('status').default('draft').notNull(),
  sections: jsonb('sections').$type<CaseStudySectionInstance[]>().default([]).notNull(),
  metaSnapshot: jsonb('meta_snapshot').$type<Record<string, unknown>>().default({}).notNull(),
  changeSummary: text('change_summary'),
  authorName: text('author_name'),
  authorEmail: text('author_email'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

export type CaseStudyRevision = typeof caseStudyRevisions.$inferSelect

// 21e. Case Study <-> Category Join Table (Many-to-Many)
export const caseStudyCategoryMap = pgTable(
  'custom_case_study_category_map',
  {
    caseStudyId: integer('case_study_id')
      .notNull()
      .references(() => caseStudies.id, { onDelete: 'cascade' }),
    categoryId: integer('category_id')
      .notNull()
      .references(() => caseStudyCategories.id, { onDelete: 'cascade' }),
  },
  (table) => [primaryKey({ columns: [table.caseStudyId, table.categoryId] })]
)

export type CaseStudyCategoryMap = typeof caseStudyCategoryMap.$inferSelect

export interface BlogPostTocItem {
  id: string
  title: string
  level?: 2 | 3
}

export interface BlogPostFaqItem {
  id: string
  question: string
  answer: string
}

// 22. Blog Posts (Editorial CMS & Content Ingestion Engine)
export const blogPosts = pgTable('custom_blog_posts', {
  id: serial('id').primaryKey(),
  uuid: text('uuid').unique(),
  slug: text('slug').notNull().unique(), // 'what-is-agentic-ai'
  title: text('title').notNull(),
  categorySlug: text('category_slug').notNull().default('agentic-ai'),
  status: text('status').notNull().default('published'), // 'draft' | 'published' | 'scheduled' | 'archived'
  publishedAt: timestamp('published_at').defaultNow(),
  updatedDateText: text('updated_date_text').default('3 Nov 2026'),
  readingTime: text('reading_time').default('4 min read'),

  // Fixed Author Block
  authorUserId: integer('author_user_id').references(() => adminUsers.id),
  authorName: text('author_name').default('Juily Gite').notNull(),
  authorRole: text('author_role').default('Faculty & Design Lead'),
  authorAvatarText: text('author_avatar_text').default('J'),
  authorAvatarImage: text('author_avatar_image'),
  authorBio: text('author_bio'),

  // Featured Media & In-Short Box
  featuredImage: text('featured_image').default('/images/ux-ui-designer-ai-product-design-course-pune.jpg'),
  featuredImageAlt: text('featured_image_alt'),
  showFeaturedImageOnPage: boolean('show_featured_image_on_page').default(true).notNull(),
  preText: text('pre_text'),
  showPreTextOnPage: boolean('show_pre_text_on_page').default(true).notNull(),
  showInShortOnPage: boolean('show_in_short_on_page').default(true).notNull(),
  inShortLabel: text('in_short_label').default('In short · What is agentic AI?'),
  inShortText: text('in_short_text').notNull(),

  // Dynamic Middle Body & Shortcodes
  contentMarkdown: text('content_markdown').notNull(),
  contentHtml: text('content_html'),
  tocItems: jsonb('toc_items').$type<BlogPostTocItem[]>().default([]).notNull(),

  // Bottom Fixed Editorial Blocks
  faqTitle: text('faq_title'),
  faqs: jsonb('faqs').$type<BlogPostFaqItem[]>().default([]).notNull(),
  nextInSeriesTitle: text('next_in_series_title'),
  nextInSeriesHref: text('next_in_series_href'),
  tags: jsonb('tags').$type<string[]>().default([]).notNull(),
  sidebarCohortOverride: jsonb('sidebar_cohort_override').$type<Record<string, unknown> | null>().default(null),

  // Engagement & Metrics
  viewCount: integer('view_count').default(0).notNull(),
  likesCount: integer('likes_count').default(0).notNull(),

  // SEO Overrides (Managed at end, defaults to page title/meta)
  metaTitle: text('meta_title'),
  metaDescription: text('meta_description'),
  keywords: text('keywords'),
  ogImage: text('og_image'),
  canonicalUrl: text('canonical_url'),

  // AI Generation Metadata
  generatedByAi: boolean('generated_by_ai').default(false).notNull(),
  aiApiKeyId: integer('ai_api_key_id'),

  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
  deletedAt: timestamp('deleted_at'),
})

export type BlogPost = typeof blogPosts.$inferSelect
export type NewBlogPost = typeof blogPosts.$inferInsert

// 23. Site-Wide Content Blocks & Reusable Components
export const contentBlocks = pgTable('custom_content_blocks', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(), // e.g. 'cohort-1-launch', 'fee-credit-banner', 'takeaways'
  name: text('name').notNull(),          // e.g. 'Cohort 1 Launch Callout (White)'
  category: text('category').notNull().default('CTA'), // 'CTA' | 'Summary' | 'Admissions' | 'Testimonial' | 'Media'
  blockMode: text('block_mode').notNull().default('global_synced'), // 'global_synced' | 'local_template'
  componentType: text('component_type').notNull().default('callout'), // 'callout' | 'takeaways' | 'quote' | 'stat_grid'
  description: text('description'),
  
  // Stored props for global synced rendering or template prefill
  props: jsonb('props').$type<Record<string, any>>().default({}).notNull(),
  contentBody: text('content_body'), // Inner body text or default bullets
  
  isSystem: boolean('is_system').default(false).notNull(),
  displayOrder: integer('display_order').default(0).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
  deletedAt: timestamp('deleted_at'),
})

export type ContentBlock = typeof contentBlocks.$inferSelect
export type NewContentBlock = typeof contentBlocks.$inferInsert


// 21. Password Reset Tokens
export const passwordResetTokens = pgTable('custom_password_reset_tokens', {
  id: serial('id').primaryKey(),
  email: text('email').notNull(),
  token: text('token').notNull().unique(),
  userType: text('user_type').default('student').notNull(), // 'student' | 'admin'
  expiresAt: timestamp('expires_at').notNull(),
  usedAt: timestamp('used_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

export type PasswordResetToken = typeof passwordResetTokens.$inferSelect
export type NewPasswordResetToken = typeof passwordResetTokens.$inferInsert

// 24. SEO URL Redirects & Rewrites Manager
export const seoRedirects = pgTable('custom_seo_redirects', {
  id: serial('id').primaryKey(),
  sourceUrl: text('source_url').notNull(),
  destinationUrl: text('destination_url').notNull(),
  matchType: text('match_type').notNull().default('exact'), // 'exact' | 'prefix' | 'regex'
  ignoreCase: boolean('ignore_case').notNull().default(true),
  statusCode: integer('status_code').notNull().default(301), // 301, 302, 307, 410, 451
  isActive: boolean('is_active').notNull().default(true),
  description: text('description'),
  isAutoGenerated: boolean('is_auto_generated').notNull().default(false),
  hitCount: integer('hit_count').notNull().default(0),
  lastAccessedAt: timestamp('last_accessed_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
  deletedAt: timestamp('deleted_at'),
})

export type SeoRedirect = typeof seoRedirects.$inferSelect
export type NewSeoRedirect = typeof seoRedirects.$inferInsert

// 25. Coming Soon & Maintenance Mode Settings
export const siteMaintenanceSettings = pgTable('custom_site_maintenance', {
  id: serial('id').primaryKey(),
  isEnabled: boolean('is_enabled').notNull().default(false),
  position: text('position').notNull().default('page'), // 'top' | 'bottom' | 'page'
  headline: text('headline').default('Under Scheduled Maintenance'),
  htmlContent: text('html_content').notNull().default(''),
  customCss: text('custom_css').default(''),
  allowAdminBypass: boolean('allow_admin_bypass').notNull().default(true),
  dismissable: boolean('dismissable').notNull().default(false),
  isSticky: boolean('is_sticky').notNull().default(false),
  hideChromeOnPage: boolean('hide_chrome_on_page').notNull().default(true),
  statusCode: integer('status_code').notNull().default(503), // 503 or 200
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
})

export type SiteMaintenanceSetting = typeof siteMaintenanceSettings.$inferSelect
export type NewSiteMaintenanceSetting = typeof siteMaintenanceSettings.$inferInsert

// 26. AI Gateway & Agent API Keys
export const aiApiKeys = pgTable('custom_ai_api_keys', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),                 // e.g. "Claude Desktop - Juily"
  keyPrefix: text('key_prefix').notNull(),       // e.g. "studio_ai_live_8f9a..."
  keyHash: text('key_hash').notNull().unique(), // SHA-256 hash of secret
  encryptedSecret: text('encrypted_secret'),    // AES-256-GCM encrypted copy for authenticated admin reveal/copy
  scopes: jsonb('scopes').$type<string[]>().default([
    'blogs:create',
    'blogs:update',
    'blogs:publish',
    'blogs:schedule',
    'blogs:delete',
    'media:read',
    'media:upload',
    'components:read',
    'components:write',
    'components:delete',
    'categories:read',
    'categories:write',
    'categories:delete'
  ]).notNull(),
  isActive: boolean('is_active').default(true).notNull(),
  autoPauseEnabled: boolean('auto_pause_enabled').default(false).notNull(),
  rateLimitPerMin: integer('rate_limit_per_min').default(60).notNull(),
  totalRequests: integer('total_requests').default(0).notNull(),
  lastUsedAt: timestamp('last_used_at'),
  createdById: integer('created_by_id').references(() => adminUsers.id),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
  deletedAt: timestamp('deleted_at'),
})

export type AiApiKey = typeof aiApiKeys.$inferSelect
export type NewAiApiKey = typeof aiApiKeys.$inferInsert

// 27. AI Gateway Master Settings (Singleton)
export const aiGatewaySettings = pgTable('custom_ai_gateway_settings', {
  id: serial('id').primaryKey(),
  // Master killswitches for blog lifecycle
  allowBlogCreation: boolean('allow_blog_creation').default(true).notNull(),
  allowBlogUpdates: boolean('allow_blog_updates').default(true).notNull(),
  allowBlogPublishing: boolean('allow_blog_publishing').default(false).notNull(),
  allowBlogScheduling: boolean('allow_blog_scheduling').default(true).notNull(),
  allowBlogDeletion: boolean('allow_blog_deletion').default(false).notNull(),
  
  // Master killswitches for media & components
  allowMediaUploads: boolean('allow_media_uploads').default(true).notNull(),
  allowComponentCreation: boolean('allow_component_creation').default(true).notNull(),
  allowComponentUpdates: boolean('allow_component_updates').default(true).notNull(),
  allowComponentDeletion: boolean('allow_component_deletion').default(false).notNull(),
  
  // Master killswitches for taxonomy
  allowCategoryManagement: boolean('allow_category_management').default(true).notNull(),
  allowCategoryDeletion: boolean('allow_category_deletion').default(false).notNull(),

  // Reserved future module killswitches
  allowAutonomousSeo: boolean('allow_autonomous_seo').default(false).notNull(),
  allowCommentModeration: boolean('allow_comment_moderation').default(false).notNull(),

  // Whitelist & Defaults
  allowedCategorySlugs: jsonb('allowed_category_slugs').$type<string[]>().default([]).notNull(),
  defaultAuthorName: text('default_author_name').default('Juily Gite').notNull(),
  defaultAuthorRole: text('default_author_role').default('Faculty & Design Lead').notNull(),
  systemEditorialPrompt: text('system_editorial_prompt'),

  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
  deletedAt: timestamp('deleted_at'),
})

export type AiGatewaySetting = typeof aiGatewaySettings.$inferSelect
export type NewAiGatewaySetting = typeof aiGatewaySettings.$inferInsert

// 28. AI Gateway Audit & Telemetry Logs
export const aiAuditLogs = pgTable('custom_ai_audit_logs', {
  id: serial('id').primaryKey(),
  apiKeyId: integer('api_key_id').references(() => aiApiKeys.id, { onDelete: 'set null' }),
  action: text('action').notNull(),         // e.g. 'blogs:create', 'mcp:tools/call:create_blog'
  status: text('status').notNull(),         // 'success' | 'denied' | 'error'
  endpoint: text('endpoint').notNull(),     // '/api/mcp' | '/api/gateway/v1/blogs'
  ipAddress: text('ip_address'),
  details: jsonb('details').$type<Record<string, any>>(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

export type AiAuditLog = typeof aiAuditLogs.$inferSelect
export type NewAiAuditLog = typeof aiAuditLogs.$inferInsert

// 29. Cookie Consent & Privacy Manager Settings
export interface CookieCategory {
  id: 'necessary' | 'analytics' | 'functional' | 'marketing'
  name: string
  description: string
  isRequired: boolean
  defaultEnabled: boolean
}

export const cookieConsentSettings = pgTable('custom_cookie_settings', {
  id: serial('id').primaryKey(),
  isEnabled: boolean('is_enabled').notNull().default(true),
  bannerMode: text('banner_mode').notNull().default('simple'), // 'simple' | 'granular'
  layoutPosition: text('layout_position').notNull().default('bottom_right'), // 'bottom_left' | 'bottom_right' | 'top_left' | 'top_right' | 'top_banner' | 'bottom_banner'
  isFloating: boolean('is_floating').notNull().default(true),
  themeMode: text('theme_mode').notNull().default('canvas'), // 'canvas' | 'midnight' | 'ink' | 'custom'
  title: text('title').notNull().default('Welcome to Studio Incubator!'),
  badgeText: text('badge_text').notNull().default('Privacy First'),
  description: text('description').notNull().default('We use cookies to ensure you get the best Experience on our website.'),
  privacyPolicyUrl: text('privacy_policy_url').notNull().default('/privacy'),
  privacyPolicyLabel: text('privacy_policy_label').notNull().default('Cookie Policy'),
  continueButtonLabel: text('continue_button_label').notNull().default('Continue →'),
  acceptAllLabel: text('accept_all_label').notNull().default('Accept All'),
  rejectLabel: text('reject_label').notNull().default('Essential Only'),
  showRejectButton: boolean('show_reject_button').notNull().default(true),
  customizeLabel: text('customize_label').notNull().default('Customize'),
  saveLabel: text('save_label').notNull().default('Save Preferences'),
  buttonStyle: text('button_style').notNull().default('rounded'), // 'rounded' | 'pill' | 'minimal'
  accentColor: text('accent_color').notNull().default('yellow'), // 'yellow' | 'ink' | 'white'
  iconType: text('icon_type').notNull().default('cookie'), // 'cookie' | 'shield' | 'none'
  showReopenBadge: boolean('show_reopen_badge').notNull().default(true),
  badgePosition: text('badge_position').notNull().default('bottom_left'), // 'bottom_left' | 'bottom_right'
  reopenBadgeStyle: text('reopen_badge_style').notNull().default('pill'), // 'pill' | 'icon_only'
  customBgColor: text('custom_bg_color'),
  customTextColor: text('custom_text_color'),
  customSubtextColor: text('custom_subtext_color'),
  customLinkColor: text('custom_link_color'),
  customBtnBg: text('custom_btn_bg'),
  customBtnText: text('custom_btn_text'),
  customBorderColor: text('custom_border_color'),
  customIconColor: text('custom_icon_color'),
  customIconBg: text('custom_icon_bg'),
  cardPadding: text('card_padding').notNull().default('comfortable'), // 'compact' | 'comfortable' | 'spacious'
  categories: jsonb('categories').$type<CookieCategory[]>().default([
    {
      id: 'necessary',
      name: 'Strictly Necessary',
      description: 'Essential for authentication sessions, CSRF protection, and application navigation. Cannot be disabled.',
      isRequired: true,
      defaultEnabled: true,
    },
    {
      id: 'analytics',
      name: 'Analytics & Performance',
      description: 'Helps us measure site traffic, cohort page engagement, and applicant funnel drop-offs (via Google Tag Manager & GA4).',
      isRequired: false,
      defaultEnabled: true,
    },
    {
      id: 'functional',
      name: 'Functional & AI Assistant',
      description: 'Powers SIA (Studio Incubator AI Assistant) context memory, interactive code previews, and UI theme preferences.',
      isRequired: false,
      defaultEnabled: true,
    },
    {
      id: 'marketing',
      name: 'Marketing & Outreach',
      description: 'Allows anonymous conversion measurement for applicant discovery campaigns on Google & LinkedIn.',
      isRequired: false,
      defaultEnabled: false,
    },
  ]).notNull(),
  customCss: text('custom_css').default(''),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
})

export type CookieConsentSetting = typeof cookieConsentSettings.$inferSelect
export type NewCookieConsentSetting = typeof cookieConsentSettings.$inferInsert

// 27. Assessment Question Bank (Admin Studio & Dynamic Adaptive Engine)
export const assessmentQuestions = pgTable('custom_assessment_questions', {
  id: serial('id').primaryKey(),
  key: text('key').notNull().unique(),
  section: text('section').notNull(),
  track: text('track').notNull().default('all'),
  type: text('type').notNull(),
  text: text('text').notNull(),
  description: text('description'),
  options: jsonb('options').$type<string[]>(),
  correctAnswer: jsonb('correct_answer').$type<number | number[] | string | string[] | null>(),
  scoreWeight: integer('score_weight').notNull().default(10),
  difficulty: text('difficulty').notNull().default('medium'),
  sortOrder: integer('sort_order').notNull().default(0),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
  deletedAt: timestamp('deleted_at'),
})

export type AssessmentQuestion = typeof assessmentQuestions.$inferSelect
export type NewAssessmentQuestion = typeof assessmentQuestions.$inferInsert

// 28. Video Speaking Topics (Admin Studio & Student Take Rotation)
export const videoTopics = pgTable('custom_video_topics', {
  id: serial('id').primaryKey(),
  topicKey: text('topic_key').notNull().unique(),
  promptText: text('prompt_text').notNull(),
  category: text('category').notNull().default('General'),
  track: text('track').notNull().default('all'),
  hints: jsonb('hints').$type<string[]>().default([]),
  minDurationSeconds: integer('min_duration_seconds').notNull().default(120),
  maxDurationSeconds: integer('max_duration_seconds').notNull().default(150),
  sortOrder: integer('sort_order').notNull().default(0),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
  deletedAt: timestamp('deleted_at'),
})

export type VideoTopic = typeof videoTopics.$inferSelect
export type NewVideoTopic = typeof videoTopics.$inferInsert

// 29. Quiz Presets & Process Configurations
export const quizPresets = pgTable('custom_quiz_presets', {
  id: serial('id').primaryKey(),
  presetName: text('preset_name').notNull().default('Default Adaptive Pipeline'),
  shuffleScenarios: boolean('shuffle_scenarios').notNull().default(true),
  scenariosCount: integer('scenarios_count').notNull().default(8),
  spotProblemCount: integer('spot_problem_count').notNull().default(1),
  randomizeVideoTopic: boolean('randomize_video_topic').notNull().default(true),
  allowRetakes: boolean('allow_retakes').notNull().default(true),
  maxRetakes: integer('max_retakes').notNull().default(3),
  sessionLimitMinutes: integer('session_limit_minutes').notNull().default(10),
  selfCheckOutcomes: jsonb('self_check_outcomes').$type<Record<string, unknown>[]>(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
})

export type QuizPreset = typeof quizPresets.$inferSelect
export type NewQuizPreset = typeof quizPresets.$inferInsert

// 30. Unified Global Variables & Fixed Values Registry
export const globalVariables = pgTable('custom_global_variables', {
  id: serial('id').primaryKey(),
  key: text('key').notNull().unique(),
  label: text('label').notNull(),
  category: text('category').notNull().default('programme'),
  value: text('value').notNull().default(''),
  defaultValue: text('default_value').notNull().default(''),
  description: text('description'),
  isSystem: boolean('is_system').notNull().default(true),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
})

export type GlobalVariable = typeof globalVariables.$inferSelect
export type NewGlobalVariable = typeof globalVariables.$inferInsert

// 31. Dynamic Website Showcase Sections (Hired By Logos, Testimonials, Studio Photos)
export interface WebsiteSectionLogoItem {
  id: string
  name: string
  src: string
  row: 1 | 2
  order: number
  isActive: boolean
  url?: string
}

export interface WebsiteSectionReviewItem {
  id: string
  author: string
  role: string
  source?: string
  quote: string
  avatar: string
  isFeatured?: boolean
  order: number
  isActive: boolean
}

export interface WebsiteSectionPhotoItem {
  id: string
  title: string
  alt: string
  src: string
  row: 1 | 2
  order: number
  isActive: boolean
}

export const websiteSections = pgTable('custom_website_sections', {
  id: text('id').primaryKey(), // 'hired_by' | 'testimonials' | 'studio_photos'
  label: text('label'),
  title: text('title'),
  subtitle: text('subtitle'),
  config: jsonb('config').default({}),
  items: jsonb('items').$type<any[]>().notNull().default([]),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
})

export type WebsiteSection = typeof websiteSections.$inferSelect
export type NewWebsiteSection = typeof websiteSections.$inferInsert

// 32. Downloadable Documents Registry & Dynamic Variable Links
export const downloadableDocuments = pgTable('custom_downloadable_documents', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  slug: text('slug').notNull().unique(), // e.g. 'programme_guide'
  fileUrl: text('file_url').notNull(), // Target PDF URL (R2, CDN, or local)
  fileName: text('file_name').notNull().default('Document.pdf'),
  description: text('description'),
  category: text('category').notNull().default('brochure'),
  expiryHours: integer('expiry_hours').notNull().default(168), // Duration in hours before link expires (default 7 days / 168h)
  maxDownloads: integer('max_downloads'), // Optional download limit per link (null = unlimited)
  variableKey: text('variable_key').notNull().unique(), // e.g. 'programme_guide_url'
  variableTag: text('variable_tag').notNull(), // e.g. '{{programme_guide_url}}'
  allowDownload: boolean('allow_download').notNull().default(true),
  isEnabled: boolean('is_enabled').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
  deletedAt: timestamp('deleted_at'),
})

export type DownloadableDocument = typeof downloadableDocuments.$inferSelect
export type NewDownloadableDocument = typeof downloadableDocuments.$inferInsert

// 33. Issued Unique Time-Expiring Document Access Links
export const documentAccessLinks = pgTable('custom_document_access_links', {
  id: serial('id').primaryKey(),
  token: text('token').notNull().unique(), // Secure token e.g. 'si_doc_...'
  documentId: integer('document_id').notNull(),
  documentSlug: text('document_slug').notNull(),
  recipientEmail: text('recipient_email').notNull(),
  recipientPhone: text('recipient_phone'),
  recipientName: text('recipient_name'),
  leadId: integer('lead_id'),
  source: text('source').default('website_form'),
  expiresAt: timestamp('expires_at').notNull(),
  downloadCount: integer('download_count').notNull().default(0),
  lastDownloadedAt: timestamp('last_downloaded_at'),
  lastIp: text('last_ip'),
  lastUserAgent: text('last_user_agent'),
  isRevoked: boolean('is_revoked').notNull().default(false),
  isDispatched: boolean('is_dispatched').notNull().default(false),
  dispatchedAt: timestamp('dispatched_at'),
  dispatchedBy: text('dispatched_by'),
  dispatchChannel: text('dispatch_channel'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

export type DocumentAccessLink = typeof documentAccessLinks.$inferSelect
export type NewDocumentAccessLink = typeof documentAccessLinks.$inferInsert





