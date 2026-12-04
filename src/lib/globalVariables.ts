/**
 * Studio Incubator — Unified Global Variable Provider
 *
 * Single authoritative source of truth for dynamic variable tokens across:
 * - Editorial Blog Articles & Visual Block Studio
 * - Automated Email Templates & Click-to-Copy Palettes
 * - Candidate Lifecycle Journeys & Trigger Dispatches
 * - Form Registration Attribution & Hidden Tracking Tokens
 * - Live Previews & Sandbox Simulators
 *
 * Fallback Policy:
 * All date, time, and fee fields strictly fall back to 'TBA' instead of
 * stale, expired, or misleading hardcoded dates when unannounced or unset.
 */

export interface GlobalVariableDefinition {
  key: string
  token: string // '{{key}}'
  tag: string   // alias of token for email system compatibility
  label: string
  category: 'candidate' | 'programme' | 'studio' | 'tracking' | 'article' | 'document' | 'alumni'
  description: string
  desc: string  // alias of description
  sample: string
  defaultValue: string // alias of sample
}

function defineVar(
  key: string,
  label: string,
  category: 'candidate' | 'programme' | 'studio' | 'tracking' | 'article' | 'document' | 'alumni',
  description: string,
  sample: string
): GlobalVariableDefinition {
  const token = `{{${key}}}`
  return {
    key,
    token,
    tag: token,
    label,
    category,
    description,
    desc: description,
    sample,
    defaultValue: sample,
  }
}

const SAMPLE_CARDS_STATUS_HTML = `
<div style="background: #ffffff; border: 1.5px solid #e2e8f0; border-radius: 12px; overflow: hidden; margin: 20px 0;">
  <div style="background: #f8fafc; padding: 12px 16px; border-bottom: 1px solid #e2e8f0; display: flex; justify-content: space-between; align-items: center;">
    <strong style="font-size: 12px; text-transform: uppercase; letter-spacing: 0.5px; color: #132855;">5 Foundational Syllabus Cards</strong>
    <span style="font-size: 12px; font-weight: bold; color: #b45309; font-family: monospace;">2/5 Read (3 Pending)</span>
  </div>
  <table style="width: 100%; border-collapse: collapse; text-align: left;">
    <tbody>
      <tr style="border-bottom: 1px solid #f1f5f9;"><td style="padding: 10px 12px; font-size: 12px; font-family: monospace; color: #64748b; width: 32px;">01</td><td style="padding: 10px 12px; font-size: 13.5px; font-weight: 600; color: #132855;">Programme Blueprint</td><td style="padding: 10px 12px; text-align: center; width: 95px;"><span style="display:inline-block;padding:3px 8px;border-radius:6px;font-size:11px;font-weight:700;color:#047857;background:#ecfdf5;border:1px solid #a7f3d0;text-transform:uppercase;">Read &#10003;</span></td></tr>
      <tr style="border-bottom: 1px solid #f1f5f9;"><td style="padding: 10px 12px; font-size: 12px; font-family: monospace; color: #64748b; width: 32px;">02</td><td style="padding: 10px 12px; font-size: 13.5px; font-weight: 600; color: #132855;">Curriculum & Sprints</td><td style="padding: 10px 12px; text-align: center; width: 95px;"><span style="display:inline-block;padding:3px 8px;border-radius:6px;font-size:11px;font-weight:700;color:#047857;background:#ecfdf5;border:1px solid #a7f3d0;text-transform:uppercase;">Read &#10003;</span></td></tr>
      <tr style="border-bottom: 1px solid #f1f5f9;"><td style="padding: 10px 12px; font-size: 12px; font-family: monospace; color: #64748b; width: 32px;">03</td><td style="padding: 10px 12px; font-size: 13.5px; font-weight: 600; color: #132855;">Tuition & Merit Credits</td><td style="padding: 10px 12px; text-align: center; width: 95px;"><span style="display:inline-block;padding:3px 8px;border-radius:6px;font-size:11px;font-weight:700;color:#b45309;background:#fffbeb;border:1px solid #fde68a;text-transform:uppercase;">Pending</span></td></tr>
      <tr style="border-bottom: 1px solid #f1f5f9;"><td style="padding: 10px 12px; font-size: 12px; font-family: monospace; color: #64748b; width: 32px;">04</td><td style="padding: 10px 12px; font-size: 13.5px; font-weight: 600; color: #132855;">Industry Mentorship</td><td style="padding: 10px 12px; text-align: center; width: 95px;"><span style="display:inline-block;padding:3px 8px;border-radius:6px;font-size:11px;font-weight:700;color:#b45309;background:#fffbeb;border:1px solid #fde68a;text-transform:uppercase;">Pending</span></td></tr>
      <tr style="border-bottom: 1px solid #f1f5f9;"><td style="padding: 10px 12px; font-size: 12px; font-family: monospace; color: #64748b; width: 32px;">05</td><td style="padding: 10px 12px; font-size: 13.5px; font-weight: 600; color: #132855;">Evaluation Defense</td><td style="padding: 10px 12px; text-align: center; width: 95px;"><span style="display:inline-block;padding:3px 8px;border-radius:6px;font-size:11px;font-weight:700;color:#b45309;background:#fffbeb;border:1px solid #fde68a;text-transform:uppercase;">Pending</span></td></tr>
    </tbody>
  </table>
</div>`.trim()

// -----------------------------------------------------------------------------
// 1. Candidate Context Variables
// -----------------------------------------------------------------------------
export const CANDIDATE_VARIABLES: GlobalVariableDefinition[] = [
  defineVar('first_name', 'First Name', 'candidate', 'Candidate first name (e.g. Sameer)', 'Sameer'),
  defineVar('firstName', 'First Name (camelCase)', 'candidate', 'Candidate first name alias', 'Sameer'),
  defineVar('full_name', 'Full Name', 'candidate', 'Candidate full name (e.g. Sameer Joshi)', 'Sameer Joshi'),
  defineVar('name', 'Full Name (alias)', 'candidate', 'Candidate full name alias', 'Sameer Joshi'),
  defineVar('recipient_name', 'Recipient Name (alias)', 'candidate', 'Recipient full name alias for email templates', 'Sameer Joshi'),
  defineVar('recipientName', 'Recipient Name (camelCase alias)', 'candidate', 'Recipient full name camelCase alias', 'Sameer Joshi'),
  defineVar('last_name', 'Last Name', 'candidate', 'Candidate last name', 'Joshi'),
  defineVar('lastName', 'Last Name (camelCase)', 'candidate', 'Candidate last name alias', 'Joshi'),
  defineVar('email', 'Registered Email', 'candidate', 'Registered candidate email', 'sameer.joshi@example.com'),
  defineVar('recipient_email', 'Recipient Email (alias)', 'candidate', 'Recipient email alias for email templates', 'sameer.joshi@example.com'),
  defineVar('recipientEmail', 'Recipient Email (camelCase alias)', 'candidate', 'Recipient email camelCase alias', 'sameer.joshi@example.com'),
  defineVar('phone', 'Phone Number', 'candidate', 'Phone number with country code', '+91 98220 12345'),
  defineVar('mobile', 'Mobile Number (alias)', 'candidate', 'Mobile / phone number with country code', '+91 98220 12345'),
  defineVar('credits', 'Earned Credits', 'candidate', 'Tuition credits earned so far (e.g. ₹2,000)', '2,000'),
  defineVar('scholarship', 'Merit Scholarship', 'candidate', 'Merit scholarship amount awarded (e.g. ₹20,000)', '₹20,000'),
  defineVar('scholarship_amount', 'Merit Scholarship Amount', 'candidate', 'Merit scholarship amount awarded (numeric, e.g. 20,000)', '20,000'),
  defineVar('scholarshipAmount', 'Merit Scholarship (camelCase)', 'candidate', 'Merit scholarship amount alias', '₹20,000'),
  defineVar('final_fee', 'Net Payable Tuition', 'candidate', 'Net payable tuition after credits & scholarship', '₹1,00,000'),
  defineVar('net_fee', 'Net Payable Tuition (alias)', 'candidate', 'Net payable tuition alias', '₹1,00,000'),
  defineVar('finalFee', 'Net Payable Tuition (camelCase)', 'candidate', 'Net payable tuition camelCase alias', '₹1,00,000'),
  defineVar('portal_url', 'Candidate Portal URL', 'candidate', 'Candidate dashboard URL (/account)', 'https://www.studioincubator.com/account'),
  defineVar('login_url', 'Login URL', 'candidate', 'Candidate login URL (/log-in)', 'https://www.studioincubator.com/log-in'),
  defineVar('assessment_url', 'Assessment URL', 'candidate', 'Adaptive assessment URL (/account/assessment)', 'https://www.studioincubator.com/account/assessment'),
  defineVar('in_progress_step', 'Assessment Step', 'candidate', 'Saved assessment step number (e.g. 5)', '5'),
  defineVar('total_steps', 'Total Assessment Steps', 'candidate', 'Total assessment steps (16)', '16'),
  defineVar('total_score', 'Auto-evaluation Score', 'candidate', 'Auto-evaluation score (e.g. 84/100)', '84/100'),
  defineVar('status', 'Candidate Status', 'candidate', 'Candidate pipeline status (e.g. Selected)', 'Selected'),
  defineVar('password', 'Account Password', 'candidate', 'Candidate login password (auto-generated purely random characters upon verification)', 'k9#B2mQ!7x'),
  defineVar('temp_password', 'Temporary Password', 'candidate', 'Temporary login password (alias)', 'k9#B2mQ!7x'),
  defineVar('temporary_password', 'Temporary Password (alias)', 'candidate', 'Temporary login password alias', 'k9#B2mQ!7x'),
  defineVar('login_password', 'Login Password (alias)', 'candidate', 'Candidate login password alias', 'k9#B2mQ!7x'),

  // 5 Foundational Cards Reading Telemetry
  defineVar('cards_status_html', 'Foundational Cards Status (HTML Table)', 'candidate', 'Interactive HTML table tracking candidate reading progress across the 5 foundational syllabus cards', SAMPLE_CARDS_STATUS_HTML),
  defineVar('cardsStatusHtml', 'Cards Status HTML (camelCase)', 'candidate', 'Foundational cards status table alias', SAMPLE_CARDS_STATUS_HTML),
  defineVar('cards_explored_count', 'Cards Read Count', 'candidate', 'Number of foundational cards read (0 to 5)', '2'),
  defineVar('cardsExploredCount', 'Cards Read Count (camelCase)', 'candidate', 'Number of foundational cards read alias', '2'),
  defineVar('cards_pending_count', 'Cards Pending Count', 'candidate', 'Number of foundational cards unread (0 to 5)', '3'),
  defineVar('cardsPendingCount', 'Cards Pending Count (camelCase)', 'candidate', 'Number of foundational cards unread alias', '3'),
  defineVar('cards_pending_list', 'Cards Pending Titles', 'candidate', 'List of unread syllabus card titles', 'Tuition & Merit Credits, Industry Mentorship, Evaluation Defense'),
  defineVar('cardsPendingList', 'Cards Pending Titles (camelCase)', 'candidate', 'List of unread syllabus card titles alias', 'Tuition & Merit Credits, Industry Mentorship, Evaluation Defense'),
  defineVar('cards_read', 'Cards Read (alias)', 'candidate', 'Number of foundational cards read alias', '2'),
]

// -----------------------------------------------------------------------------
// 2. Programme & Cohort Curriculum Variables (Safe TBA Fallbacks)
// -----------------------------------------------------------------------------
export const PROGRAMME_VARIABLES: GlobalVariableDefinition[] = [
  defineVar('cohort_name', 'Cohort Name', 'programme', 'Name of the current or upcoming cohort', 'Cohort 1'),
  defineVar('cohort_start_date', 'Cohort Start Date', 'programme', 'Date when cohort classes commence (falls back to TBA)', 'TBA'),
  defineVar('programme_start', 'Programme Start Date', 'programme', 'Programme start date alias (falls back to TBA)', 'TBA'),
  defineVar('cohort_deadline', 'Application Deadline', 'programme', 'Last date to submit application (falls back to TBA)', 'TBA'),
  defineVar('deadline_date', 'Deadline Date (alias)', 'programme', 'Application deadline alias (falls back to TBA)', 'TBA'),
  defineVar('balance_due_date', 'Balance Due Date', 'programme', 'Tuition balance payment deadline (falls back to TBA)', 'TBA'),
  defineVar('cohort_balance_due_date', 'Cohort Balance Due Date', 'programme', 'Tuition balance payment deadline alias (falls back to TBA)', 'TBA'),
  defineVar('programme_dates', 'Programme Term Span', 'programme', 'Full term start and end range (falls back to TBA)', 'TBA'),
  defineVar('programme_schedule', 'Weekly Schedule', 'programme', 'Weekly schedule and studio hours', 'Mon, Tue, Wed & Fri, 9 am to 1 pm'),
  defineVar('duration', 'Programme Duration', 'programme', 'Length of the full-time studio programme', '12 weeks'),
  defineVar('seat_capacity', 'Cohort Seat Capacity', 'programme', 'Maximum seats per cohort (e.g. 12)', '12'),
  defineVar('cohort_seats', 'Cohort Seats (formatted)', 'programme', 'Seat capacity formatted in pods (e.g. 12, in pods of four)', '12, in pods of four'),
  defineVar('seats_remaining', 'Seats Remaining', 'programme', 'Available unreserved seats remaining in active cohort', '12'),
  defineVar('standard_fee', 'Standard Tuition Fee', 'programme', 'Full reference tuition before launch discounts', '₹1,50,000'),
  defineVar('launch_offer_fee', 'Launch Offer Fee', 'programme', 'Baseline tuition offer from which milestone deductions apply', '₹1,30,000'),
  defineVar('signup_credit', 'Create Account Credit', 'programme', 'Milestone credit for creating account', '2,000'),
  defineVar('assessment_credit', 'Assessment Credit', 'programme', 'Milestone credit for completing application assessment', '4,000'),
  defineVar('session_credit', 'Saturday Readiness Session Credit', 'programme', 'Milestone credit for booking and attending Saturday Discovery & Readiness session', '2,000'),
  defineVar('sessionCredit', 'Saturday Session Credit (camelCase)', 'programme', 'Saturday session milestone credit alias', '2,000'),
  defineVar('session_credits', 'Saturday Session Credit (plural)', 'programme', 'Saturday session milestone credit alias', '2,000'),
  defineVar('readiness_session_credit', 'Readiness Session Credit', 'programme', 'Readiness session milestone credit (e.g. 2,000)', '2,000'),
  defineVar('readinessSessionCredit', 'Readiness Session Credit (camelCase)', 'programme', 'Readiness session milestone credit alias', '2,000'),
  defineVar('saturday_session_credit', 'Saturday Session Credit (full alias)', 'programme', 'Saturday session milestone credit alias', '2,000'),
  defineVar('credit_bonus', 'Welcome Bonus Credit', 'programme', 'Welcome credit bonus (formatted with currency)', '₹2,000'),
  defineVar('credits_max', 'Maximum Milestone Credits', 'programme', 'Maximum allowable milestone credit deductions (e.g. 10,000)', '10,000'),
  defineVar('max_scholarship', 'Maximum Scholarship', 'programme', 'Maximum merit scholarship amount (e.g. ₹20,000)', '₹20,000'),
  defineVar('scholarship_max', 'Maximum Scholarship (alias)', 'programme', 'Maximum merit scholarship alias', '₹20,000'),
  defineVar('credits_percent', 'Credit Progress Percentage', 'programme', 'Credit progress percentage (e.g. 25)', '25'),
  defineVar('share_credit_max', 'Social Sharing Credit Cap', 'programme', 'Maximum bonus from social platform sharing (e.g. 2,000)', '2,000'),
  defineVar('assessment_duration', 'Assessment Duration', 'programme', 'Assessment time commitment descriptor', 'about 20 minutes and a 2-minute video'),
  defineVar('demo_session_length', 'Saturday Session Length', 'programme', 'Length of in-person Saturday Discovery Sessions', 'three hours'),
  defineVar('video_title', 'Featured Video Title', 'programme', 'Featured orientation video title', 'Why this programme exists'),
  defineVar('video_url', 'Featured Video URL', 'programme', 'Featured video streaming URL', 'https://studioincubator.com/videos/Why%20this%20programme%20exists.mp4'),
  defineVar('logo_url', 'Logo URL', 'programme', 'Official Studio Incubator logo image URL', 'https://media.studioincubator.com/campus-studio/Studio_Incuator_Logo_black_20261113_054300.png'),
  defineVar('site_url', 'Website Root URL', 'programme', 'Main public website URL', 'https://www.studioincubator.com'),
  defineVar('programme_url', 'Programme Syllabus URL', 'programme', 'Link to syllabus and curriculum', 'https://www.studioincubator.com/ai-programme'),
  defineVar('booking_url', 'Saturday Booking URL', 'programme', 'Link to book free Saturday Discovery Tour', 'https://www.studioincubator.com/book-a-session'),
  defineVar('student_work_url', 'Student Work URL', 'programme', 'Link to showcase portfolio', 'https://www.studioincubator.com/student-work'),
  defineVar('fees_url', 'Fees & Scholarships URL', 'programme', 'Link to tuition pricing and payment options', 'https://www.studioincubator.com/fees'),
  defineVar('apply_url', 'Apply URL', 'programme', 'Link to application page', 'https://www.studioincubator.com/apply'),
  defineVar('faqs_url', 'FAQs URL', 'programme', 'Link to frequently asked questions', 'https://www.studioincubator.com/faqs'),
  defineVar('programme_guide_url', 'Programme Guide Secure Link', 'programme', 'Unique expiring secure link for Programme Guide PDF', 'https://www.studioincubator.com/d/sample-token'),
  defineVar('programme_guide_view_url', 'Programme Guide View-Only Link', 'programme', 'Protected in-browser view-only reader link for Programme Guide (no save/download)', 'https://www.studioincubator.com/d/sample-token'),
  defineVar('view_url', 'Active Document View Link (alias)', 'programme', 'Context-aware view-only reader link for requested document', 'https://www.studioincubator.com/d/sample-token'),
  defineVar('viewUrl', 'Active Document View Link (camelCase)', 'programme', 'Context-aware view-only reader link alias', 'https://www.studioincubator.com/d/sample-token'),
  defineVar('programme_guide_trigger_url', 'Programme Guide Webhook Trigger URL', 'programme', 'One-click webhook URL to dispatch PDF email/WhatsApp to candidate', 'https://www.studioincubator.com/api/documents/trigger-dispatch?token=sample-token&channel=email'),
  defineVar('trigger_dispatch_url', 'Webhook Trigger URL (alias)', 'programme', 'Context-aware webhook URL to dispatch document to candidate', 'https://www.studioincubator.com/api/documents/trigger-dispatch?token=sample-token&channel=email'),
  defineVar('triggerDispatchUrl', 'Webhook Trigger URL (camelCase)', 'programme', 'Context-aware webhook URL alias for n8n/automations', 'https://www.studioincubator.com/api/documents/trigger-dispatch?token=sample-token&channel=email'),
  defineVar('programme_guide_expiry', 'Programme Guide Link Expiry', 'programme', 'Expiration window for Programme Guide download link (e.g. 48 hours)', '48 hours'),
]

// -----------------------------------------------------------------------------
// 3. Document Delivery & Expirable Download Link Variables
// -----------------------------------------------------------------------------
export const DOCUMENT_VARIABLES: GlobalVariableDefinition[] = [
  defineVar('document_title', 'Document Title', 'document', 'Full title of the requested document (e.g. AI Programme Guide)', 'AI Programme Guide (PDF)'),
  defineVar('doc_title', 'Document Title (alias)', 'document', 'Document title short alias', 'AI Programme Guide (PDF)'),
  defineVar('documentTitle', 'Document Title (camelCase alias)', 'document', 'Document title camelCase alias', 'AI Programme Guide (PDF)'),
  defineVar('download_url', 'Expiring Download Link', 'document', 'Personalized, time-limited cryptographic download link', 'https://www.studioincubator.com/d/si_doc_sample_token'),
  defineVar('downloadUrl', 'Expiring Download Link (camelCase alias)', 'document', 'Personalized cryptographic download link alias', 'https://www.studioincubator.com/d/si_doc_sample_token'),
  defineVar('view_url', 'Protected Reader Link', 'document', 'Online canvas-rendered view-only reader link (no save/download)', 'https://www.studioincubator.com/d/si_doc_sample_token?view=1'),
  defineVar('viewUrl', 'Protected Reader Link (camelCase alias)', 'document', 'Protected view-only reader link alias', 'https://www.studioincubator.com/d/si_doc_sample_token?view=1'),
  defineVar('expiry_hours', 'Link Validity Window', 'document', 'Validity window in hours before token expires (e.g. 168)', '168'),
  defineVar('expiryHours', 'Link Validity Window (camelCase alias)', 'document', 'Validity window in hours alias', '168'),
  defineVar('token', 'Document Cryptographic Token', 'document', 'Cryptographic access token string', 'si_doc_sample_token'),
  defineVar('trigger_dispatch_url', '1-Click Webhook Trigger URL', 'document', 'Webhook endpoint to trigger email/WhatsApp dispatch', 'https://www.studioincubator.com/api/documents/trigger-dispatch?token=si_doc_sample_token&channel=email'),
  defineVar('triggerDispatchUrl', '1-Click Webhook Trigger URL (camelCase alias)', 'document', 'Webhook trigger endpoint alias', 'https://www.studioincubator.com/api/documents/trigger-dispatch?token=si_doc_sample_token&channel=email'),
]

// -----------------------------------------------------------------------------
// 4. Studio Campus & Settings Variables
// -----------------------------------------------------------------------------
export const STUDIO_VARIABLES: GlobalVariableDefinition[] = [
  defineVar('studio_name', 'Institute Name', 'studio', 'Official brand name (Studio Incubator)', 'Studio Incubator'),
  defineVar('institute_name', 'Institute Name (alias)', 'studio', 'Official brand name alias', 'Studio Incubator'),
  defineVar('tagline', 'Tagline', 'studio', 'Institute tagline descriptor', 'AI Product Design & Agentic AI Institute'),
  defineVar('studio_phone', 'Admissions Desk Phone', 'studio', 'Campus desk telephone number', '+91 70305 08812'),
  defineVar('studio_mobile', 'Admissions Mobile (alias)', 'studio', 'Campus desk telephone alias', '+91 70305 08812'),
  defineVar('desk_phone', 'Desk Phone (alias)', 'studio', 'Campus desk telephone alias', '+91 70305 08812'),
  defineVar('studio_whatsapp', 'WhatsApp Desk', 'studio', 'Direct WhatsApp admissions contact', '+91 70305 08822'),
  defineVar('whatsapp_phone', 'WhatsApp Phone (alias)', 'studio', 'Direct WhatsApp admissions alias', '+91 70305 08822'),
  defineVar('whatsapp_link', 'WhatsApp Click Link', 'studio', 'Direct click-to-chat WhatsApp link', 'https://wa.me/917030508822'),
  defineVar('studio_email', 'Admissions Email', 'studio', 'Official contact email (hello@studioincubator.com)', 'hello@studioincubator.com'),
  defineVar('support_email', 'Support Email (alias)', 'studio', 'Official contact email alias', 'hello@studioincubator.com'),
  defineVar('studio_address', 'Campus Physical Address', 'studio', 'Full campus address in Shivajinagar, Pune', '101, Anushree Apartment, Ghole Road, opposite MJM Hospital Lane, above Hotel Namaskar, Shivajinagar, Pune, Maharashtra 411005'),
  defineVar('campus_location', 'Campus Location (alias)', 'studio', 'Campus address alias', '101, Anushree Apartment, Ghole Road, Shivajinagar, Pune 411005'),
  defineVar('campus_city', 'Campus City', 'studio', 'City where campus is located', 'Pune'),
  defineVar('landmark_notice', 'Landmark Directions', 'studio', 'Directions and landmark guidance for visiting students', 'Opposite MJM Hospital Lane, above Hotel Namaskar. Close to Deccan, FC Road, JM Road and Shivajinagar station.'),
  defineVar('maps_url', 'Google Maps Link', 'studio', 'Google Maps directions link', 'https://www.google.com/maps/search/?api=1&query=Studio+Incubator+Ghole+Road+Shivajinagar+Pune'),
  defineVar('google_maps_url', 'Google Maps Link (alias)', 'studio', 'Google Maps link alias', 'https://www.google.com/maps/search/?api=1&query=Studio+Incubator+Ghole+Road+Shivajinagar+Pune'),
  defineVar('studio_hours', 'Studio Hours', 'studio', 'Campus operational hours', 'Monday to Friday, 8:00 am to 5:00 pm'),
  defineVar('enquiries_hours', 'Enquiries Hours', 'studio', 'Admissions desk telephone hours', 'Monday to Friday, 9:00 am to 4:00 pm'),
  defineVar('privacy_url', 'Privacy Policy URL', 'studio', 'Link to Privacy Policy', 'https://www.studioincubator.com/privacy'),
  defineVar('privacy_link', 'Privacy Policy Link', 'studio', 'Rendered HTML link to Privacy Policy', '<a href="https://www.studioincubator.com/privacy" target="_blank" rel="noopener noreferrer" class="text-ink underline underline-offset-[2px] hover:text-blue-link">Privacy Policy</a>'),
  defineVar('privacy_policy', 'Privacy Policy Link (alias)', 'studio', 'Rendered HTML link for Privacy Policy', '<a href="https://www.studioincubator.com/privacy" target="_blank" rel="noopener noreferrer" class="text-ink underline underline-offset-[2px] hover:text-blue-link">Privacy Policy</a>'),
  defineVar('terms_url', 'Terms & Conditions URL', 'studio', 'Link to Terms & Conditions', 'https://www.studioincubator.com/terms'),
  defineVar('terms_link', 'Terms & Conditions Link', 'studio', 'Rendered HTML link to Terms & Conditions', '<a href="https://www.studioincubator.com/terms" target="_blank" rel="noopener noreferrer" class="text-ink underline underline-offset-[2px] hover:text-blue-link">Terms and Conditions</a>'),
  defineVar('terms_and_conditions', 'Terms & Conditions Link (alias)', 'studio', 'Rendered HTML link for Terms & Conditions', '<a href="https://www.studioincubator.com/terms" target="_blank" rel="noopener noreferrer" class="text-ink underline underline-offset-[2px] hover:text-blue-link">Terms and Conditions</a>'),
  defineVar('linkedin_url', 'LinkedIn Page URL', 'studio', 'Official LinkedIn institute page URL', 'https://in.linkedin.com/company/studio-incubator'),
  defineVar('instagram_url', 'Instagram Page URL', 'studio', 'Official Instagram institute profile URL', 'https://www.instagram.com/studio_incubator/'),
  defineVar('facebook_url', 'Facebook Page URL', 'studio', 'Official Facebook page URL', 'https://www.facebook.com/PuneStudioIncubator/'),
  defineVar('youtube_url', 'YouTube Channel URL', 'studio', 'Official YouTube channel URL', ''),
  defineVar('twitter_url', 'Twitter / X URL', 'studio', 'Official Twitter / X profile URL', ''),
  defineVar('separator', 'Separator Symbol', 'studio', 'Standard text divider symbol', '|'),
  defineVar('title_separator', 'Title Separator Symbol', 'studio', 'Page title separator symbol', '|'),
]

// -----------------------------------------------------------------------------
// 4. Article & Content Context Variables
// -----------------------------------------------------------------------------
export const ARTICLE_VARIABLES: GlobalVariableDefinition[] = [
  defineVar('article_title', 'Article Title', 'article', "Current article's headline", 'Current Article Headline'),
  defineVar('article_category', 'Article Category', 'article', 'Primary topic taxonomy', 'Agentic AI'),
  defineVar('author_name', 'Author Name', 'article', 'Lead author or contributor', 'Juily Gite'),
  defineVar('reading_time', 'Reading Time', 'article', 'Estimated reading duration', '4 min read'),
  defineVar('year', 'Current Year', 'article', 'Current calendar year', String(new Date().getFullYear())),
]

// -----------------------------------------------------------------------------
// 5. Form Attribution & Hidden Tracking Variables
// -----------------------------------------------------------------------------
export const FORM_ATTRIBUTION_VARIABLES: GlobalVariableDefinition[] = [
  defineVar('utm_source', 'UTM Source', 'tracking', 'Traffic origin (e.g. google, meta, linkedin)', 'google'),
  defineVar('utm_medium', 'UTM Medium', 'tracking', 'Campaign medium (e.g. cpc, paid_social, referral)', 'cpc'),
  defineVar('utm_campaign', 'UTM Campaign', 'tracking', 'Campaign name (e.g. pune_design_bootcamp)', 'pune_design_bootcamp'),
  defineVar('utm_term', 'UTM Term', 'tracking', 'Targeted keyword or search term', 'ai product design'),
  defineVar('utm_content', 'UTM Content', 'tracking', 'Ad creative or content variation identifier', 'banner_v1'),
  defineVar('gclid', 'Google Click ID (GCLID)', 'tracking', 'Google Ads click tracking token for offline conversion attribution', 'Cj0KCQiA_example_gclid_token'),
  defineVar('gbraid', 'iOS App Measurement (GBRAID)', 'tracking', 'Google App/Web iOS attribution token', 'example_gbraid_token'),
  defineVar('wbraid', 'Web-to-App Measurement (WBRAID)', 'tracking', 'Google Web measurement token', 'example_wbraid_token'),
  defineVar('adgroup', 'Ad Group', 'tracking', 'Ad group identifier from ad platform', 'design_professionals_pune'),
  defineVar('keyword', 'Keyword', 'tracking', 'Matched search keyword', 'agentic ai course'),
  defineVar('form_origin', 'Form Origin URL', 'tracking', 'Full page URL or referrer where lead submitted', 'https://www.studioincubator.com/fees'),
  defineVar('form_route', 'Form Route', 'tracking', 'Relative application route (e.g. /fees, /book-a-session)', '/fees'),
  defineVar('form_name', 'Form Name', 'tracking', 'Form identifier (e.g. book-a-session, apply, contact)', 'book-a-session'),
  defineVar('session_label', 'Session Slot Label', 'tracking', 'Selected discovery session slot date label', 'Upcoming Saturday'),
  defineVar('background', 'Candidate Background', 'tracking', 'Educational or professional background descriptor', 'UX and UI designer'),
  defineVar('topic', 'Inquiry Topic', 'tracking', 'Inquiry topic selected by visitor (e.g. Admissions, Curriculum, Fees)', 'AI Programme Admissions'),
  defineVar('message', 'Inquiry Message', 'tracking', 'Message or question submitted by visitor', 'I would like to understand the weekend studio timings and portfolio requirements.'),
  defineVar('reply_method', 'Preferred Reply Method', 'tracking', 'Selected contact reply preference (e.g. Email, WhatsApp, Phone)', 'Email'),
  defineVar('replyMethod', 'Preferred Reply Method (camelCase)', 'tracking', 'Preferred contact reply method alias', 'Email'),
  defineVar('submitted_at', 'Submission Timestamp', 'tracking', 'Date and time when the form was submitted', '23 Nov 2026, 05:00 PM'),
  defineVar('submittedAt', 'Submission Timestamp (camelCase)', 'tracking', 'Submission timestamp alias', '23 Nov 2026, 05:00 PM'),
  defineVar(
    'tracking_table_html',
    'Tracking & Attribution Table (HTML)',
    'tracking',
    'Website Forms admin emails only — renders captured UTM parameters, click IDs, and touch history in table format when available (empty when unavailable)',
    ''
  ),
  defineVar(
    'trackingTableHtml',
    'Tracking & Attribution Table (camelCase)',
    'tracking',
    'Website Forms admin emails only — formatted tracking & attribution HTML table when available',
    ''
  ),
]

// -----------------------------------------------------------------------------
// 6. Alumni & Community Variables
// -----------------------------------------------------------------------------
export const ALUMNI_VARIABLES: GlobalVariableDefinition[] = [
  defineVar('alumni_open_studio_date', 'Alumni Open Studio Date', 'alumni', 'Scheduled date for the next Alumni Open Studio (e.g. Dates announced soon or Saturday 12 Dec 2026)', 'Dates announced soon'),
  defineVar('alumni_open_studio_time', 'Alumni Open Studio Time', 'alumni', 'Scheduled time slot for the Alumni Open Studio (e.g. 10:00 am to 2:00 pm IST)', '10:00 am to 2:00 pm IST'),
  defineVar('alumni_open_studio_location', 'Alumni Open Studio Location', 'alumni', 'Venue for the Alumni Open Studio', 'Studio Incubator, 101 Anushree Apartment, Shivajinagar, Pune'),
  defineVar('alumni_whatsapp_cta_text', 'Alumni WhatsApp CTA Message', 'alumni', 'Pre-filled WhatsApp message for alumni inquiries', "Hi SIA, I'm a Studio Incubator alumnus and I'd like to know about the next alumni open studio."),
  defineVar('alumni_url', 'Alumni Portal URL', 'alumni', 'Full canonical link to the Alumni portal', 'https://www.studioincubator.com/alumni'),
]

// -----------------------------------------------------------------------------
// 7. Consolidated Catalog & Quick Lookup Maps
// -----------------------------------------------------------------------------
export const ALL_GLOBAL_VARIABLES: GlobalVariableDefinition[] = [
  ...CANDIDATE_VARIABLES,
  ...PROGRAMME_VARIABLES,
  ...DOCUMENT_VARIABLES,
  ...STUDIO_VARIABLES,
  ...ARTICLE_VARIABLES,
  ...FORM_ATTRIBUTION_VARIABLES,
  ...ALUMNI_VARIABLES,
]

export const GLOBAL_VARIABLES_MAP = new Map<string, GlobalVariableDefinition>()
for (const v of ALL_GLOBAL_VARIABLES) {
  GLOBAL_VARIABLES_MAP.set(v.key.toLowerCase(), v)
  GLOBAL_VARIABLES_MAP.set(v.token.replace(/[{}\s]/g, '').toLowerCase(), v)
}

/**
 * Standard default values record for previews, editors, and static fallbacks
 */
export const GLOBAL_VARIABLE_DEFAULTS: Record<string, string> = ALL_GLOBAL_VARIABLES.reduce(
  (acc, item) => {
    acc[item.key] = item.defaultValue
    return acc
  },
  {} as Record<string, string>
)

/**
 * Normalize token / tag for case-insensitive and syntax-insensitive matching.
 * Examples: '{{First_Name}}' -> 'first_name', '{cohort_start_date}' -> 'cohort_start_date'
 */
export function normalizeVariableTag(tag: string): string {
  return tag.replace(/[{}\s]/g, '').toLowerCase()
}

/**
 * Extract all {{...}} or {...} variable tokens from a text block
 */
export function extractVariableTokens(text?: string): string[] {
  if (!text) return []
  const matches = text.match(/\{\{([a-zA-Z0-9_-]+)\}\}|\{([a-zA-Z0-9_-]+)\}/g)
  if (!matches) return []
  return Array.from(new Set(matches))
}

/**
 * Safely replaces all variable tokens (e.g. {{cohort_start_date}} or {cohort_start_date})
 * with runtime values. Missing variables fall back to 'TBA' for dates, or remain untouched.
 */
export function interpolateVariables(
  template: string,
  variables: Record<string, string | number | undefined | null>,
  options?: { fallbackUnsetDatesToTBA?: boolean }
): string {
  if (!template) return ''

  // Build lowercase lookup map
  const cleanVars: Record<string, string> = {}
  for (const [k, v] of Object.entries(variables)) {
    if (v !== undefined && v !== null) {
      cleanVars[k.toLowerCase()] = String(v)
    }
  }

  return template.replace(/\{\{([a-zA-Z0-9_-]+)\}\}|\{([a-zA-Z0-9_-]+)\}/g, (match, p1, p2) => {
    const rawKey = (p1 || p2 || '').toLowerCase()
    if (cleanVars[rawKey] !== undefined) {
      return cleanVars[rawKey]
    }

    // Auto-computed year and dynamic HTML link helpers
    if (rawKey === 'year') {
      return String(new Date().getFullYear())
    }
    if (rawKey === 'privacy_link' || rawKey === 'privacy_policy') {
      const pUrl = cleanVars['privacy_url'] || 'https://www.studioincubator.com/privacy'
      return `<a href="${pUrl}" target="_blank" rel="noopener noreferrer">Privacy Policy</a>`
    }
    if (rawKey === 'terms_link' || rawKey === 'terms_and_conditions') {
      const tUrl = cleanVars['terms_url'] || 'https://www.studioincubator.com/terms'
      return `<a href="${tUrl}" target="_blank" rel="noopener noreferrer">Terms and Conditions</a>`
    }

    // Check if the variable is known
    const def = GLOBAL_VARIABLES_MAP.get(rawKey)
    if (def) {
      // For date/deadline keys, if unset or undefined, strictly output 'TBA'
      if (
        options?.fallbackUnsetDatesToTBA !== false &&
        (rawKey.includes('date') || rawKey.includes('deadline') || rawKey.includes('start') || rawKey.includes('due'))
      ) {
        return 'TBA'
      }
      return def.defaultValue
    }

    return match
  })
}
