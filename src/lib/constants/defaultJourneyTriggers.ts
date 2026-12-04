export interface DefaultJourneyTrigger {
  triggerKey: string
  name: string
  category: 'instant' | 'scheduled'
  description: string
  subject: string
  sendToCandidate: boolean
  sendToAdmin: boolean
  sendWhatsappCandidate?: boolean
  sendWhatsappAdmin?: boolean
  whatsappContent?: string
  whatsappImageUrl?: string
  adminSubject?: string
  adminHtmlContent?: string
  adminWhatsappContent?: string
  adminWhatsappImageUrl?: string
  delayHours: number
  cronExpression: string | null
  htmlContent: string
}

export function buildDefaultAdminAlertSubject(triggerName: string): string {
  return `[Admin Alert] ${triggerName} - {{first_name}} {{last_name}}`
}

export function buildDefaultAdminAlertWhatsApp(triggerName: string): string {
  return `🔔 *Admissions Alert: ${triggerName}*\n\n👤 *Candidate:* {{first_name}} {{last_name}}\n📧 *Email:* {{email}}\n📱 *Phone:* {{phone}}\n🎓 *Cohort:* {{cohort_name}}\n💰 *Credits:* ₹{{credits}} (Net: ₹{{final_fee}})\n\n👉 *Open Candidate Dossier:*\n{{portal_url}}`
}

export function buildDefaultAdminAlertHtml(triggerName: string, description?: string): string {
  return `<!doctype html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Admissions Staff Alert: ${triggerName}</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 620px; margin: 0 auto; padding: 24px; color: #132855; background: #ffffff;">
  <!-- Header Bar -->
  <div style="background: #132855; padding: 20px 24px; border-radius: 12px 12px 0 0; border-bottom: 3px solid #fffc6a;">
    <div style="display: flex; justify-content: space-between; align-items: center;">
      <span style="font-size: 14px; font-weight: 800; color: #ffffff; letter-spacing: 0.5px;">STUDIO INCUBATOR</span>
      <span style="background: rgba(255,252,106,0.25); color: #fffc6a; font-size: 11px; font-weight: 700; text-transform: uppercase; padding: 3px 8px; border-radius: 6px;">Staff Alert</span>
    </div>
    <h2 style="margin: 12px 0 0; color: #ffffff; font-size: 18px; font-weight: 800;">🔔 ${triggerName}</h2>
  </div>

  <!-- Body Content -->
  <div style="padding: 24px; border: 1px solid #e2e8f0; border-top: none; border-radius: 0 0 12px 12px; background: #ffffff;">
    <p style="margin: 0 0 16px; font-size: 14.5px; line-height: 1.6; color: #334155;">
      An admissions lifecycle event was triggered for candidate <strong>{{first_name}} {{last_name}}</strong>.
    </p>

    <!-- Candidate Dossier Overview Table -->
    <div style="background: #f8fafc; border: 1.5px solid #e2e8f0; border-radius: 12px; padding: 18px; margin: 20px 0;">
      <p style="margin: 0 0 12px; font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.5px; color: #64748b;">Candidate Dossier Details</p>
      
      <table style="width: 100%; border-collapse: collapse; font-size: 13.5px;">
        <tr style="border-bottom: 1px solid #f1f5f9;">
          <td style="padding: 8px 0; color: #64748b; width: 38%;">Candidate Name:</td>
          <td style="padding: 8px 0; color: #132855; font-weight: 700;">{{first_name}} {{last_name}}</td>
        </tr>
        <tr style="border-bottom: 1px solid #f1f5f9;">
          <td style="padding: 8px 0; color: #64748b;">Email Address:</td>
          <td style="padding: 8px 0; color: #132855;">{{email}}</td>
        </tr>
        <tr style="border-bottom: 1px solid #f1f5f9;">
          <td style="padding: 8px 0; color: #64748b;">Phone Number:</td>
          <td style="padding: 8px 0; color: #132855;">{{phone}}</td>
        </tr>
        <tr style="border-bottom: 1px solid #f1f5f9;">
          <td style="padding: 8px 0; color: #64748b;">Target Cohort:</td>
          <td style="padding: 8px 0; color: #132855; font-weight: 600;">{{cohort_name}}</td>
        </tr>
        <tr>
          <td style="padding: 8px 0; color: #64748b;">Milestone Credits:</td>
          <td style="padding: 8px 0; color: #15803d; font-weight: 700;">₹{{credits}} <span style="font-weight: normal; color: #64748b;">(Net Fee: ₹{{final_fee}})</span></td>
        </tr>
      </table>
    </div>

    <!-- Action Link -->
    <div style="margin: 24px 0 18px;">
      <a href="{{login_url}}" style="display: inline-block; background: #132855; color: #fffc6a; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 700; font-size: 13.5px;">
        Review Candidate in Admin Console →
      </a>
    </div>

    <p style="font-size: 12px; color: #7f8699; margin-top: 24px; border-top: 1px solid #f1f5f9; padding-top: 16px;">
      Studio Incubator Automated Admissions Dispatch · Pune Campus
    </p>
  </div>
</body>
</html>`
}

const RAW_DEFAULT_JOURNEY_TRIGGERS: Omit<DefaultJourneyTrigger, 'adminSubject' | 'adminHtmlContent' | 'adminWhatsappContent'>[] = [
  {
    triggerKey: 'welcome',
    name: 'Welcome & ₹2,000 Credit Bonus',
    category: 'instant',
    description: 'Dispatched immediately when candidate creates an account. Confirms ₹2,000 credit bonus.',
    subject: 'Welcome, {{first_name}}. Your ₹{{signup_credit}} credit is in',
    sendToCandidate: true,
    sendToAdmin: false,
    sendWhatsappCandidate: true,
    sendWhatsappAdmin: false,
    whatsappContent: `👋 Welcome to Studio Incubator, *{{first_name}}*!\n\nYour candidate account has been created for the 12-week AI Product Design & Agentic AI cohort in Shivajinagar, Pune.\n\n🎁 *Bonus Credited:* ₹{{credits}}\n💰 *Current Tuition:* ₹{{final_fee}}\n\nTo prepare for your adaptive assessment, log in to explore your dashboard:\n👉 {{portal_url}}`,
    delayHours: 0,
    cronExpression: null,
    htmlContent: `<!doctype html><html><body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; color: #132855;">
<div style="background: #fffc6a; padding: 12px 18px; border-radius: 12px; font-weight: bold; display: inline-block; margin-bottom: 20px;">Studio Incubator · Cohort 1</div>
<h2>Welcome to Studio Incubator, {{first_name}}!</h2>
<p>Your candidate account has been registered for the 12-week AI Product Design and Agentic AI programme in Shivajinagar, Pune.</p>
<div style="background: #f4f4f4; padding: 16px; border-radius: 14px; margin: 20px 0;">
  <p style="margin: 0; font-size: 14px;"><strong>Your Current Fee:</strong> ₹{{final_fee}}</p>
  <p style="margin: 6px 0 0; font-size: 14px;"><strong>Credits Earned:</strong> ₹{{credits}}</p>
</div>
<p>To prepare for your adaptive assessment, explore the 5 deep-dive cards on your dashboard.</p>
<p><a href="{{portal_url}}" style="display: inline-block; background: #132855; color: #fffc6a; padding: 12px 24px; border-radius: 999px; text-decoration: none; font-weight: bold;">Open Your Dashboard →</a></p>
<p style="font-size: 12px; color: #7f8699; margin-top: 30px;">Studio Incubator · 101, Anushree Apartment, Ghole Road, Shivajinagar, Pune 411005</p>
</body></html>`,
  },
  {
    triggerKey: 'app_unlocked',
    name: 'Account Verification & Access Unlocked',
    category: 'instant',
    description: 'Dispatched when admissions desk approves candidate verification. Unlocks full studio access and delivers login credentials.',
    subject: "You're verified, {{first_name}}. Your portal is open",
    sendToCandidate: true,
    sendToAdmin: false,
    sendWhatsappCandidate: true,
    sendWhatsappAdmin: false,
    whatsappContent: `✅ Great news, *{{first_name}}*! Your Studio Incubator candidate profile has been verified and approved by the admissions faculty.\n\nYour portal is now unlocked. You can explore the 12-week curriculum syllabus and begin your adaptive assessment:\n👉 {{login_url}}\n\n(Use your registered email {{email}} to log in)`,
    delayHours: 0,
    cronExpression: null,
    htmlContent: `<!doctype html><html><body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; color: #132855; background: #ffffff;">
<div style="background: #132855; padding: 18px 24px; border-radius: 12px 12px 0 0; border-bottom: 3px solid #fffc6a;">
  <span style="font-size: 16px; font-weight: 800; color: #ffffff;">Studio Incubator</span>
  <span style="background: rgba(255,252,106,0.2); color: #fffc6a; font-size: 11px; font-weight: 700; text-transform: uppercase; padding: 3px 8px; border-radius: 6px; margin-left: 10px;">Portal Access Approved</span>
</div>
<div style="padding: 24px; border: 1px solid #e2e8f0; border-top: none; border-radius: 0 0 12px 12px;">
  <h2 style="margin: 0 0 14px; font-size: 20px; font-weight: 800; color: #132855;">Good news, {{first_name}}! Your access is approved.</h2>
  <p style="margin: 0 0 16px; font-size: 14.5px; line-height: 1.6; color: #475569;">Our admissions faculty has verified your candidate profile. You can now log in to review the 12-week curriculum syllabus, explore the 5 foundational cards, check your milestone credit discounts, and begin your adaptive assessment.</p>
  
  <div style="background: #f8fafc; border: 1.5px solid #e2e8f0; border-radius: 12px; padding: 18px; margin: 20px 0;">
    <p style="margin: 0 0 12px; font-size: 12px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.5px; color: #132855;">Your Login Credentials</p>
    <p style="margin: 0 0 8px; font-size: 14px; color: #1e293b;"><strong>Login URL:</strong> <a href="{{login_url}}" style="color: #2563eb;">{{login_url}}</a></p>
    <p style="margin: 0 0 8px; font-size: 14px; color: #1e293b;"><strong>Registered Email:</strong> {{email}}</p>
    <p style="margin: 0; font-size: 14px; color: #1e293b;"><strong>Login Password:</strong> <code style="background: #ffffff; padding: 4px 10px; border-radius: 6px; border: 1px solid #cbd5e1; font-family: monospace; font-size: 15px; font-weight: bold; color: #132855;">{{password}}</code></p>
    <p style="margin: 10px 0 0; font-size: 12px; color: #64748b;">This password never expires. You can log in with it anytime, or choose to update it to a custom password from your candidate portal.</p>
  </div>

  <p style="margin: 24px 0 16px;"><a href="{{login_url}}" style="display: inline-block; background: #132855; color: #fffc6a; padding: 14px 28px; border-radius: 10px; text-decoration: none; font-weight: bold; font-size: 14px;">Log in to Candidate Portal →</a></p>
  <p style="font-size: 12px; color: #7f8699; margin-top: 24px; border-top: 1px solid #f1f5f9; padding-top: 16px;">Studio Incubator · 101, Anushree Apartment, Ghole Road, Shivajinagar, Pune 411005</p>
</div>
</body></html>`,
  },
  {
    triggerKey: 'app_submitted',
    name: 'Assessment Received (+₹4,000 Credits)',
    category: 'instant',
    description: 'Dispatched when candidate submits adaptive assessment. Adds +₹4,000 credits and notifies faculty.',
    subject: 'Got it, {{first_name}}. ₹{{assessment_credit}} added to your credits',
    sendToCandidate: true,
    sendToAdmin: true,
    sendWhatsappCandidate: true,
    sendWhatsappAdmin: true,
    whatsappContent: `🎯 Assessment Received! Congratulations, *{{first_name}}* — you've completed your adaptive assessment and unlocked an additional *+₹4,000 tuition credits*.\n\n🏆 *Total Credits Earned:* ₹{{credits}}\n💰 *Your Adjusted Fee:* ₹{{final_fee}}\n\nJuily & JB are reviewing your submission. You can view your scorecard here:\n👉 {{portal_url}}`,
    delayHours: 0,
    cronExpression: null,
    htmlContent: `<!doctype html><html><body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; color: #132855;">
<h2>Assessment submitted successfully!</h2>
<p>Hi {{first_name}}, we have received your adaptive assessment responses and 2-minute video.</p>
<div style="background: #fbf7d9; padding: 16px; border-radius: 14px; margin: 20px 0; color: #3d3a00;">
  <p style="margin: 0; font-size: 15px; font-weight: bold;">+₹4,000 milestone credit added!</p>
  <p style="margin: 4px 0 0; font-size: 14px;">Total credits earned: <strong>₹{{credits}}</strong>. Net fee: <strong>₹{{final_fee}}</strong>.</p>
</div>
<p>Juily and JB will review your responses and reach out within 3–5 working days for your conversation.</p>
<p><a href="{{portal_url}}" style="display: inline-block; background: #132855; color: #fffc6a; padding: 12px 24px; border-radius: 999px; text-decoration: none; font-weight: bold;">View Application Status →</a></p>
</body></html>`,
  },
  {
    triggerKey: 'user_selection',
    name: 'Offer Extended & Seat Reservation Open',
    category: 'instant',
    description: 'Sent when candidate is formally selected for Cohort 1. Includes scholarship band and deposit link.',
    subject: "{{first_name}}, you're in: your offer for {{cohort_name}}",
    sendToCandidate: true,
    sendToAdmin: true,
    sendWhatsappCandidate: true,
    sendWhatsappAdmin: true,
    whatsappContent: `🎉 *Congratulations {{first_name}}!* You have been selected for Cohort 1 of the AI Product Design & Agentic AI programme at Studio Incubator, Pune.\n\nYour formal scholarship offer and seat reservation are ready in your portal. Check your offer and reserve your seat:\n👉 {{portal_url}}`,
    delayHours: 0,
    cronExpression: null,
    htmlContent: `<!doctype html><html><body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; color: #132855;">
<div style="background: #fffc6a; padding: 12px 18px; border-radius: 12px; font-weight: bold; display: inline-block; margin-bottom: 20px;">Offer of Selection · Cohort 1</div>
<h2>Dear {{first_name}},</h2>
<p>On behalf of the admissions board, we are delighted to offer you a seat in Cohort 1 of <strong>AI Product Design and Agentic AI</strong>, starting 4 January 2027 in Shivajinagar, Pune.</p>
<div style="background: #f4f4f4; padding: 18px; border-radius: 14px; margin: 20px 0;">
  <p style="margin: 0;"><strong>Cohort:</strong> 12 seats, in-person (Shivajinagar)</p>
  <p style="margin: 6px 0 0;"><strong>Final Net Payable Tuition:</strong> ₹{{final_fee}}</p>
  <p style="margin: 6px 0 0;"><strong>Seat Deposit to Lock:</strong> ₹10,000 (Adjustable against tuition)</p>
</div>
<p>To confirm your place, please review your offer letter and place your seat deposit before {{deadline_date}}.</p>
<p><a href="{{portal_url}}" style="display: inline-block; background: #132855; color: #fffc6a; padding: 14px 28px; border-radius: 999px; text-decoration: none; font-weight: bold;">Review Offer & Lock Seat →</a></p>
</body></html>`,
  },
  {
    triggerKey: 'user_not_selection',
    name: 'Application Decision (Not Selected)',
    category: 'instant',
    description: 'Courteous notification if admissions panel does not offer a seat for the current cohort.',
    subject: 'About your application for {{cohort_name}}',
    sendToCandidate: true,
    sendToAdmin: false,
    sendWhatsappCandidate: true,
    sendWhatsappAdmin: false,
    whatsappContent: `Hello {{first_name}}, an update regarding your application for Cohort 1 has been posted to your candidate dashboard. Please log in to review the admissions committee decision:\n👉 {{portal_url}}`,
    delayHours: 0,
    cronExpression: null,
    htmlContent: `<!doctype html><html><body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; color: #132855;">
<h2>Dear {{first_name}},</h2>
<p>Thank you for taking the time to complete the adaptive assessment and conversation for Studio Incubator Cohort 1.</p>
<p>Due to the small pod format of 12 seats, we are unable to offer you admission for this upcoming cohort. We sincerely appreciate the energy and thoughtfulness you brought to your application.</p>
<p>Our team will keep your profile on file for future specialist tracks and alumni workshops.</p>
</body></html>`,
  },
  {
    triggerKey: 'on_hold',
    name: 'Application On Hold / Pod Matching',
    category: 'instant',
    description: 'Sent when candidate dossier is placed on hold for cohort balancing or pod fit evaluation.',
    subject: 'An update on your application, {{first_name}}',
    sendToCandidate: true,
    sendToAdmin: false,
    sendWhatsappCandidate: true,
    sendWhatsappAdmin: false,
    whatsappContent: `Hello {{first_name}}, your application for Cohort 1 is currently under review for cohort pod fit. Our admissions faculty will update you once team matching is evaluated. You can track your status anytime:\n👉 {{portal_url}}`,
    delayHours: 0,
    cronExpression: null,
    htmlContent: `<!doctype html><html><body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; color: #132855;">
<h2>Hi {{first_name}},</h2>
<p>Your application is currently on hold as our faculty finalizes pod composition and team balancing for Cohort 1.</p>
<p>No action is needed on your part right now. We will provide a definitive update by {{deadline_date}}.</p>
</body></html>`,
  },
  {
    triggerKey: 'unlock_next_attempt',
    name: 'Assessment Re-attempt Granted',
    category: 'instant',
    description: 'Sent when faculty unlocks an additional assessment attempt for the candidate.',
    subject: '{{first_name}}, your application is open again',
    sendToCandidate: true,
    sendToAdmin: false,
    sendWhatsappCandidate: true,
    sendWhatsappAdmin: false,
    whatsappContent: `✨ *New Assessment Attempt Unlocked!* Hello {{first_name}}, our admissions team has granted you a fresh assessment attempt. You can retake the assessment to improve your score:\n👉 {{assessment_url}}`,
    delayHours: 0,
    cronExpression: null,
    htmlContent: `<!doctype html><html><body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; color: #132855;">
<h2>Hi {{first_name}},</h2>
<p>A faculty member has unlocked a new assessment attempt on your dashboard.</p>
<p>You can re-take the questions and submit a fresh response whenever you are ready.</p>
<p><a href="{{assessment_url}}" style="display: inline-block; background: #132855; color: #fffc6a; padding: 12px 24px; border-radius: 999px; text-decoration: none; font-weight: bold;">Begin Re-attempt →</a></p>
</body></html>`,
  },
  {
    triggerKey: 'video_upload_error',
    name: 'Video Upload Issue Notice',
    category: 'instant',
    description: 'Alerts candidate if video processing encountered an issue so they can re-upload.',
    subject: "Your video didn't come through, {{first_name}}. A quick fix",
    sendToCandidate: true,
    sendToAdmin: true,
    sendWhatsappCandidate: true,
    sendWhatsappAdmin: true,
    whatsappContent: `⚠️ Notice: We encountered an issue processing your 2-minute video introduction, *{{first_name}}*. Please log in to your portal and re-upload your clip to complete your application:\n👉 {{portal_url}}`,
    delayHours: 0,
    cronExpression: null,
    htmlContent: `<!doctype html><html><body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; color: #132855;">
<h2>Hi {{first_name}},</h2>
<p>We encountered an issue processing your 2-minute video response for the adaptive assessment.</p>
<p>Please log in to your dashboard and re-upload your video clip or record directly using your smartphone camera.</p>
<p><a href="{{assessment_url}}" style="display: inline-block; background: #132855; color: #fffc6a; padding: 12px 24px; border-radius: 999px; text-decoration: none; font-weight: bold;">Re-upload Video Clip →</a></p>
</body></html>`,
  },
  {
    triggerKey: 'intro_pending',
    name: 'Follow-up: 5 Deep-Dive Cards Unread',
    category: 'scheduled',
    description: 'Automated follow-up sent after 48 hours if candidate has not read the 5 syllabus cards.',
    subject: 'Five short cards before your application, {{first_name}}',
    sendToCandidate: true,
    sendToAdmin: false,
    sendWhatsappCandidate: true,
    sendWhatsappAdmin: false,
    whatsappContent: `💡 Quick reminder, *{{first_name}}*: Before taking your adaptive assessment, make sure to explore the 5 foundational syllabus cards on your dashboard to unlock full prep context:\n👉 {{portal_url}}`,
    delayHours: 48,
    cronExpression: '0 10 * * *',
    htmlContent: `<!doctype html><html><body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; color: #132855; background: #ffffff;">
<div style="background: #132855; padding: 18px 24px; border-radius: 12px 12px 0 0; border-bottom: 3px solid #fffc6a;">
  <span style="font-size: 16px; font-weight: 800; color: #ffffff;">Studio Incubator</span>
  <span style="background: rgba(255,252,106,0.2); color: #fffc6a; font-size: 11px; font-weight: 700; text-transform: uppercase; padding: 3px 8px; border-radius: 6px; margin-left: 10px;">Foundational Syllabus</span>
</div>
<div style="padding: 24px; border: 1px solid #e2e8f0; border-top: none; border-radius: 0 0 12px 12px;">
  <h2 style="margin: 0 0 14px; font-size: 20px; font-weight: 800; color: #132855;">Hi {{first_name}}, 5 short cards before your assessment</h2>
  <p style="margin: 0 0 16px; font-size: 14.5px; line-height: 1.6; color: #475569;">You recently joined Studio Incubator with ₹{{credits}} in welcome credits. Before taking the adaptive assessment, please review the 5 foundational syllabus cards below so you have full context on the 12-week curriculum, sprint cycles, and portfolio pieces.</p>
  
  {{cards_status_html}}

  <p style="margin: 24px 0 16px;">
    <a href="{{portal_url}}" style="display: inline-block; background: #132855; color: #fffc6a; padding: 14px 28px; border-radius: 10px; text-decoration: none; font-weight: bold; font-size: 14px;">Continue Reading Cards in Portal &rarr;</a>
  </p>
  <p style="font-size: 12px; color: #7f8699; margin-top: 24px; border-top: 1px solid #f1f5f9; padding-top: 16px;">Studio Incubator · 101, Anushree Apartment, Ghole Road, Shivajinagar, Pune 411005</p>
</div>
</body></html>`,
  },
  {
    triggerKey: 'incomplete_application',
    name: 'Follow-up: Assessment Incomplete (24h Reminder)',
    category: 'scheduled',
    description: 'Automated reminder sent if candidate starts assessment or checklist but pauses over 24h.',
    subject: 'Your application is saved at step {{in_progress_step}}, {{first_name}}',
    sendToCandidate: true,
    sendToAdmin: false,
    sendWhatsappCandidate: true,
    sendWhatsappAdmin: false,
    whatsappContent: `⏳ Hey *{{first_name}}*, your adaptive assessment is waiting. Completing it unlocks *+₹4,000 in tuition credits* towards your Cohort 1 enrollment. Pick up where you left off:\n👉 {{assessment_url}}`,
    delayHours: 24,
    cronExpression: '0 11 * * *',
    htmlContent: `<!doctype html><html><body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; color: #132855;">
<h2>Hi {{first_name}},</h2>
<p>You have an adaptive assessment attempt in progress. Submitting your responses will add <strong>₹4,000</strong> to your tuition credits and submit your candidate dossier to Juily and JB.</p>
<div style="background: #fbf7d9; padding: 16px; border-radius: 12px; margin: 20px 0; color: #3d3a00;">
  <p style="margin: 0; font-size: 14px; font-weight: bold;">Saved Progress: Step {{in_progress_step}} of 16</p>
  <p style="margin: 4px 0 0; font-size: 13px;">All your previous answers are securely stored and ready for you.</p>
</div>
<p><a href="{{assessment_url}}" style="display: inline-block; background: #132855; color: #fffc6a; padding: 12px 24px; border-radius: 999px; text-decoration: none; font-weight: bold;">Resume Your Assessment →</a></p>
<p style="font-size: 12px; color: #7f8699; margin-top: 30px;">Studio Incubator · Shivajinagar, Pune</p>
</body></html>`,
  },
  {
    triggerKey: 'incomplete_application_48h',
    name: 'Follow-up: Assessment Draft Reminder (48h)',
    category: 'scheduled',
    description: 'Day 2 follow-up reminder sent if candidate assessment remains paused after 48 hours.',
    subject: 'Still there, {{first_name}}? Your answers are waiting',
    sendToCandidate: true,
    sendToAdmin: false,
    sendWhatsappCandidate: true,
    sendWhatsappAdmin: false,
    whatsappContent: `⏰ Day 2 Reminder: Your assessment progress is saved, *{{first_name}}*. Submit your responses today to secure your application review for the upcoming cohort:\n👉 {{assessment_url}}`,
    delayHours: 48,
    cronExpression: '0 14 * * *',
    htmlContent: `<!doctype html><html><body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; color: #132855;">
<h2>Hi {{first_name}},</h2>
<p>Just checking in on your Studio Incubator application. You previously started your assessment (reached Step {{in_progress_step}} of 16).</p>
<p>It takes only about 10–15 more minutes to wrap up. Completing it brings your total tuition credits to <strong>₹{{credits}}</strong>!</p>
<p><a href="{{assessment_url}}" style="display: inline-block; background: #132855; color: #fffc6a; padding: 12px 24px; border-radius: 999px; text-decoration: none; font-weight: bold;">Pick Up Where You Left Off →</a></p>
<p style="font-size: 12px; color: #7f8699; margin-top: 30px;">Need help or have questions? Reply directly to this email or ask SIA on the website.</p>
</body></html>`,
  },
  {
    triggerKey: 'incomplete_application_72h',
    name: 'Follow-up: Final Assessment Nudge (72h)',
    category: 'scheduled',
    description: 'Day 3 final reminder before rolling admissions cohort review closes.',
    subject: 'Last reminder, {{first_name}}: applications close {{deadline_date}}',
    sendToCandidate: true,
    sendToAdmin: true,
    sendWhatsappCandidate: true,
    sendWhatsappAdmin: true,
    whatsappContent: `🚨 *Final Notice:* Cohort 1 applicant review is closing soon. Don't leave your ₹{{credits}} in credits behind, *{{first_name}}*. Complete your assessment now:\n👉 {{assessment_url}}`,
    delayHours: 72,
    cronExpression: '0 10 * * *',
    htmlContent: `<!doctype html><html><body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; color: #132855;">
<div style="background: #fffc6a; padding: 10px 16px; border-radius: 10px; font-weight: bold; display: inline-block; margin-bottom: 16px;">Cohort 1 · 12 In-Person Seats</div>
<h2>Hi {{first_name}},</h2>
<p>Applications for Cohort 1 are being reviewed by faculty, and seats are filling up on a rolling basis.</p>
<p>Your assessment draft is at Step {{in_progress_step}} of 16. Please complete and submit it before {{deadline_date}} to ensure your profile is considered for admission and scholarship credits.</p>
<p><a href="{{assessment_url}}" style="display: inline-block; background: #132855; color: #fffc6a; padding: 14px 28px; border-radius: 999px; text-decoration: none; font-weight: bold;">Finish & Submit Assessment →</a></p>
</body></html>`,
  },
  {
    triggerKey: 'video_pending',
    name: 'Follow-up: Video Clip Pending',
    category: 'scheduled',
    description: 'Automated reminder if candidate answered written questions but video is missing over 12h.',
    subject: 'One last step, {{first_name}}: your 2-minute video',
    sendToCandidate: true,
    sendToAdmin: false,
    sendWhatsappCandidate: true,
    sendWhatsappAdmin: false,
    whatsappContent: `📹 You're almost there, *{{first_name}}*! Your written assessment was received. Complete your 2-minute video introduction to finalize your portfolio submission:\n👉 {{portal_url}}`,
    delayHours: 12,
    cronExpression: '0 14 * * *',
    htmlContent: `<!doctype html><html><body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; color: #132855;">
<h2>Hi {{first_name}},</h2>
<p>Your written scenario answers look great! There is just one final step: record or upload your 2-minute video response explaining how you would design an AI assistant.</p>
<p><a href="{{assessment_url}}" style="display: inline-block; background: #132855; color: #fffc6a; padding: 12px 24px; border-radius: 999px; text-decoration: none; font-weight: bold;">Submit 2-Minute Video →</a></p>
</body></html>`,
  },
  {
    triggerKey: 'tier_deadline_reminder',
    name: 'Follow-up: Launch Offer & Cohort Deadline',
    category: 'scheduled',
    description: 'Urgency reminder sent before early-bird launch pricing or cohort seat admissions close.',
    subject: '{{cohort_name}} applications close on {{deadline_date}}',
    sendToCandidate: true,
    sendToAdmin: true,
    sendWhatsappCandidate: true,
    sendWhatsappAdmin: true,
    whatsappContent: `⚡ *Cohort 1 Priority Window Closing!* Current tuition is locked at ₹{{final_fee}} with your ₹{{credits}} earned credits. Reserve your studio seat before seats fill:\n👉 {{portal_url}}`,
    delayHours: 72,
    cronExpression: '0 9 * * *',
    htmlContent: `<!doctype html><html><body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; color: #132855;">
<div style="background: #fffc6a; padding: 12px 18px; border-radius: 12px; font-weight: bold; display: inline-block; margin-bottom: 20px;">Deadline Approaching</div>
<h2>Hi {{first_name}},</h2>
<p>Cohort 1 has only 12 in-person seats at our Shivajinagar studio, and applications are closing on {{deadline_date}}.</p>
<p>Make sure your assessment is submitted so our faculty can evaluate your profile and apply your earned credits (up to ₹{{credits_max}}).</p>
<p><a href="{{portal_url}}" style="display: inline-block; background: #132855; color: #fffc6a; padding: 14px 28px; border-radius: 999px; text-decoration: none; font-weight: bold;">Complete Application Now →</a></p>
</body></html>`,
  },
  {
    triggerKey: 'session_reminder_24h',
    name: 'Saturday Session: 24h Venue & Spot Reminder',
    category: 'scheduled',
    description: 'Sent 24 hours prior to booked Saturday Readiness Session with Pune studio location, parking, and timings.',
    subject: 'See you tomorrow, {{first_name}}: your free session at 9 am',
    sendToCandidate: true,
    sendToAdmin: false,
    sendWhatsappCandidate: true,
    sendWhatsappAdmin: false,
    whatsappContent: `📍 *See you tomorrow at Studio Incubator!* Hi {{first_name}}, your free Saturday AI Readiness session is tomorrow at 9:00 AM.\n\n🏢 *Venue:* 101, Anushree Apt, Ghole Rd, Shivajinagar, Pune\n🗺️ *Maps:* {{maps_url}}\n\nNeed help? Call {{studio_phone}}. See you at the studio!`,
    delayHours: 24,
    cronExpression: '0 10 * * 5',
    htmlContent: `<!doctype html><html><body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; color: #132855;">
<div style="background: #fffc6a; padding: 10px 16px; border-radius: 10px; font-weight: bold; display: inline-block; margin-bottom: 16px;">Tomorrow · 9:00 AM – 12:00 PM</div>
<h2>We look forward to seeing you tomorrow, {{first_name}}!</h2>
<p>Your spot for the free Saturday Readiness Session is confirmed at our Shivajinagar studio.</p>
<div style="background: #f4f4f4; padding: 18px; border-radius: 14px; margin: 20px 0; line-height: 1.6;">
  <p style="margin: 0;"><strong>Venue:</strong> 101, Anushree Apartment, Ghole Road, Shivajinagar, Pune 411005</p>
  <p style="margin: 6px 0 0;"><strong>Landmark:</strong> Opposite MJM Hospital Lane, above Hotel Namaskar.</p>
  <p style="margin: 6px 0 0;"><strong>Timings:</strong> 9:00 AM to 12:00 PM (doors open at 8:45 AM)</p>
  <p style="margin: 6px 0 0;"><strong>What to bring:</strong> A laptop or notebook for live studio exercises.</p>
</div>
<p><a href="https://www.google.com/maps/search/?api=1&query=Studio+Incubator+Ghole+Road+Shivajinagar+Pune" style="display: inline-block; background: #132855; color: #fffc6a; padding: 12px 24px; border-radius: 999px; text-decoration: none; font-weight: bold;">Open Google Maps Directions →</a></p>
<p style="font-size: 13px; color: #7f8699; margin-top: 24px;">Need to reschedule? Reply directly to this email or message desk support on WhatsApp: +91 70305 08822.</p>
</body></html>`,
  },
  {
    triggerKey: 'session_post_attended',
    name: 'Saturday Session: Attendance & Next Steps (+₹4,000 Credits)',
    category: 'instant',
    description: 'Sent after candidate attends Saturday session. Directs to candidate portal to take adaptive assessment.',
    subject: 'Lovely meeting you today, {{first_name}}',
    sendToCandidate: true,
    sendToAdmin: false,
    sendWhatsappCandidate: true,
    sendWhatsappAdmin: false,
    whatsappContent: `🙌 It was great meeting you at Studio Incubator today, *{{first_name}}*! Your Saturday session attendance bonus (+₹2,000 credits) has been added to your portal. Continue your journey:\n👉 {{portal_url}}`,
    delayHours: 0,
    cronExpression: null,
    htmlContent: `<!doctype html><html><body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; color: #132855;">
<h2>Thank you for joining us today, {{first_name}}!</h2>
<p>It was fantastic having you at Studio Incubator for the Saturday Readiness Session and walking through AI product workflows together.</p>
<div style="background: #fbf7d9; padding: 18px; border-radius: 14px; margin: 20px 0; color: #3d3a00;">
  <p style="margin: 0; font-weight: bold; font-size: 15px;">Unlock up to ₹{{credits_max}} total tuition credits</p>
  <p style="margin: 6px 0 0; font-size: 14px;">Complete your adaptive assessment in your candidate portal to earn +₹{{assessment_credit}} credits toward Cohort 1 tuition.</p>
</div>
<p><a href="{{portal_url}}" style="display: inline-block; background: #132855; color: #fffc6a; padding: 14px 28px; border-radius: 999px; text-decoration: none; font-weight: bold;">Open Portal & Start Assessment →</a></p>
<p style="font-size: 13px; color: #7f8699; margin-top: 24px;">Have questions about sprints, tuition, or curriculum? Ask SIA on the site or reply directly to this email.</p>
</body></html>`,
  },
  {
    triggerKey: 'session_post_missed',
    name: 'Saturday Session: Missed Session / Reschedule Spot',
    category: 'instant',
    description: 'Sent when candidate was unable to attend their booked session. Offers simple 1-click spot reschedule.',
    subject: 'We missed you today, {{first_name}}. Pick another Saturday?',
    sendToCandidate: true,
    sendToAdmin: false,
    sendWhatsappCandidate: true,
    sendWhatsappAdmin: false,
    whatsappContent: `Hello {{first_name}}, we missed you at Saturday's discovery session at Studio Incubator! You can easily reschedule or book another upcoming session date here:\n👉 {{booking_url}}`,
    delayHours: 0,
    cronExpression: null,
    htmlContent: `<!doctype html><html><body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; color: #132855;">
<h2>Hi {{first_name}},</h2>
<p>We missed you at today's Saturday Readiness Session at Studio Incubator.</p>
<p>We know unexpected schedule conflicts happen. Spots are capped at 12 participants per week to keep discussions intimate, but you are welcome to pick another upcoming Saturday that suits you.</p>
<p><a href="https://www.studioincubator.com/free-readiness-sessions" style="display: inline-block; background: #132855; color: #fffc6a; padding: 12px 24px; border-radius: 999px; text-decoration: none; font-weight: bold;">Reschedule for Next Saturday →</a></p>
<p style="font-size: 13px; color: #7f8699; margin-top: 24px;">If you would rather explore the syllabus cards directly, log in to your candidate portal: <a href="{{portal_url}}" style="color: #132855; font-weight: bold;">{{portal_url}}</a>.</p>
</body></html>`,
  },
]

export const DEFAULT_JOURNEY_TRIGGERS: DefaultJourneyTrigger[] = RAW_DEFAULT_JOURNEY_TRIGGERS.map((t) => ({
  ...t,
  adminSubject: buildDefaultAdminAlertSubject(t.name),
  adminHtmlContent: buildDefaultAdminAlertHtml(t.name, t.description),
  adminWhatsappContent: buildDefaultAdminAlertWhatsApp(t.name),
}))
