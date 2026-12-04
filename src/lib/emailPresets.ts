import { GLOBAL_VARIABLE_DEFAULTS } from '@/lib/globalVariables'

export interface EmailPreset {
  id: string
  title: string
  subject: string
  body: string
  description?: string
}

export const CLIENT_EMAIL_PRESETS: EmailPreset[] = [
  {
    id: 'alumni_open_studio',
    title: 'Alumni Open Studio (Rich HTML Showcase & Artwork)',
    description: 'Full HTML invitation with studio header, gradient, typography and alumni pass',
    subject: "Something new at the studio, and you're invited first",
    body: `<!doctype html>
<html lang="en-IN" xmlns="http://www.w3.org/1999/xhtml">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="x-apple-disable-message-reformatting">
<meta name="color-scheme" content="light only"><meta name="supported-color-schemes" content="light only">
<title>Something new at the studio, and you're invited first</title>
<link href="https://fonts.googleapis.com/css2?family=DM+Mono:wght@400&family=Manrope:wght@400;600;700;800&display=swap" rel="stylesheet">
<style>
 body{margin:0;padding:0;background:#f1efe9} img{-ms-interpolation-mode:bicubic} a{color:#132855}
 @media (max-width:620px){
  .wrap{width:100%!important} .px{padding-left:22px!important;padding-right:22px!important}
  .stack{display:block!important;width:100%!important;box-sizing:border-box!important;text-align:left!important}
  .heroimg{width:100%!important;max-width:100%!important;height:240px!important;object-fit:cover;object-position:50% 25%;border-radius:22px!important;margin-top:4px!important} .heropad{padding:0 16px 16px 16px!important}
  .h1{font-size:34px!important} .chips td{display:inline-block!important}
 }
</style>
</head>
<body style="margin:0;padding:0;background:#f1efe9">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent">An AI programme built on everything you learnt here.&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#f1efe9" style="background:#f1efe9"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" class="wrap" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;max-width:600px;background:#ffffff;border-radius:28px;overflow:hidden">
<tr><td class="px" style="padding:26px 40px 8px">
 <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
  <td><img src="/email-assets/logo-navy.png" width="86" alt="Studio Incubator" style="display:block;width:86px;height:auto;border:0"></td>
  <td align="right" style="font-family:'DM Mono',ui-monospace,Menlo,Consolas,monospace;font-size:12px;letter-spacing:.1em;text-transform:uppercase;color:#4d5670">Cohort 1 &middot; 4 Jan 2027</td>
 </tr></table>
</td></tr>
<tr><td class="px" style="padding:16px 24px 8px">
 <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#efecfb" style="background:#efecfb;background-image:linear-gradient(150deg,#efecfb 0%,#e8effb 70%,#f2f4f8 100%);border-radius:26px"><tr>
  <td class="stack" valign="middle" style="padding:30px 10px 30px 28px">
   <p style="margin:0 0 12px;font-family:'DM Mono',ui-monospace,Menlo,Consolas,monospace;font-size:13px;letter-spacing:.1em;text-transform:uppercase;color:#4d5670">For our alumni</p>
   <h1 class="h1" style="margin:0;font-family:Manrope,'Helvetica Neue',Helvetica,Arial,sans-serif;font-size:38px;line-height:1.04;letter-spacing:-1.4px;font-weight:700;color:#132855">Come back<br><span style="color:#7f6fd6">to the studio.</span></h1>
  </td>
  <td class="stack heropad" valign="bottom" width="200" style="padding:20px 22px 0 0"><img class="heroimg" src="/email-assets/hero-2.jpg" width="190" alt="" style="display:block;width:190px;height:auto;border:0;border-radius:22px 22px 0 0"></td>
 </tr></table>
</td></tr>
<tr><td class="px" style="padding:28px 40px 30px">
<p style="margin:0 0 16px;font-family:Manrope,'Helvetica Neue',Helvetica,Arial,sans-serif;font-size:17px;line-height:1.6;color:#1c2538;font-weight:400">Hi [First name],</p><p style="margin:0 0 16px;font-family:Manrope,'Helvetica Neue',Helvetica,Arial,sans-serif;font-size:17px;line-height:1.6;color:#1c2538;font-weight:400">It's been a while. I've been watching our alumni at Persistent, Cybage, Oracle and beyond, and one thing keeps coming up: every product now has an AI part, and someone has to design how it behaves.</p><p style="margin:0 0 16px;font-family:Manrope,'Helvetica Neue',Helvetica,Arial,sans-serif;font-size:17px;line-height:1.6;color:#1c2538;font-weight:400">So we've built the next step. <b>AI Product Design and Agentic AI</b> is a 12-week, in-person programme at the studio. You design and build a real AI product, agents included, and defend it before a panel. No coding needed to start.</p><p style="margin:0 0 16px;font-family:Manrope,'Helvetica Neue',Helvetica,Arial,sans-serif;font-size:17px;line-height:1.6;color:#1c2538;font-weight:400">It builds directly on what you learnt with us: users, flows, critique. We just point it at AI.</p><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:4px 0 22px"><tr><td style="padding:18px 20px;border-radius:18px;background:#fbf7d9;font-family:Manrope,'Helvetica Neue',Helvetica,Arial,sans-serif;font-size:17px;line-height:1.5;color:#3d3a00"><b>Alumni open studio</b><br>Saturday 28 November &middot; 10:00 am – 1:00 pm &middot; Shivajinagar<br><span style='font-size:15px'>See the space, meet JB and me, and see what this cohort will build.</span></td></tr></table><table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 22px"><tr><td bgcolor="#fffc6a" style="border-radius:999px;box-shadow:0 0 0 1px rgba(160,150,0,.25)"><a href="https://www.studioincubator.com/alumni?utm_source=email&utm_medium=email&utm_campaign=cohort1&utm_content=A1" style="display:inline-block;padding:16px 30px;font-family:Manrope,'Helvetica Neue',Helvetica,Arial,sans-serif;font-size:17px;font-weight:700;color:#14171f;text-decoration:none;border-radius:999px">Save my spot &rarr;</a></td></tr></table><p style="margin:0 0 8px;font-family:Manrope,'Helvetica Neue',Helvetica,Arial,sans-serif;font-size:17px;line-height:1.6;color:#1c2538;font-weight:400">Warmly,</p><table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:6px 0 4px"><tr><td style="padding-right:14px"><span style="display:inline-block;width:48px;height:48px;line-height:48px;border-radius:50%;background:#fbf7d9;text-align:center;font-family:Manrope,'Helvetica Neue',Helvetica,Arial,sans-serif;font-size:20px;font-weight:700;color:#132855">J</span></td><td style="font-family:Manrope,'Helvetica Neue',Helvetica,Arial,sans-serif;font-size:17px;font-weight:700;color:#132855">Juily</td></tr></table><p style="margin:0 0 0px;font-family:Manrope,'Helvetica Neue',Helvetica,Arial,sans-serif;font-size:15px;line-height:1.6;color:#4d5670;font-weight:400">P.S. Cohort 1 has 12 seats and starts on 4 January. Includes ₹2,000 alumni studio grant.</p>
</td></tr>

<tr><td style="padding:0"><img src="/email-assets/footer-studio.jpg" width="600" alt="Learners at Studio Incubator, Pune" style="display:block;width:100%;max-width:600px;height:auto;border:0"></td></tr>
<tr><td class="px" bgcolor="#132855" style="background:#132855;padding:28px 40px 32px">
 <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
  <td class="stack" valign="top" style="font-family:Manrope,'Helvetica Neue',Helvetica,Arial,sans-serif;font-size:15px;line-height:1.6;color:#c9d2e3">
   <img src="/email-assets/logo-white.png" width="90" alt="Studio Incubator" style="display:block;width:90px;height:auto;border:0;margin:0 0 14px">
   <span style="color:#ffffff;font-weight:700">In the studio, not on a video call.</span><br>
   101, Anushree Apartment, Ghole Road, Shivajinagar, Pune 411005<br>
   WhatsApp <a href="https://wa.me/917030508822" style="color:#fffc6a;text-decoration:none">+91 70305 08822</a>
  </td>
  <td class="stack" valign="top" align="right" style="font-family:Manrope,'Helvetica Neue',Helvetica,Arial,sans-serif;font-size:15px;line-height:2;color:#c9d2e3;white-space:nowrap">
   <a href="{{programme_url}}" style="color:#ffffff;text-decoration:none">AI programme</a><br>
   <a href="https://www.studioincubator.com/book-a-session" style="color:#ffffff;text-decoration:none">Free Saturday session</a><br>
   <a href="https://www.studioincubator.com/student-work" style="color:#ffffff;text-decoration:none">Student work</a><br>
   <a href="https://instagram.com/studioincubator" style="color:#ffffff;text-decoration:none">Instagram</a> &middot; <a href="https://linkedin.com/school/studioincubator" style="color:#ffffff;text-decoration:none">LinkedIn</a>
  </td></tr></table>
  <p style="margin:22px 0 0;padding-top:18px;border-top:1px solid rgba(255,255,255,.14);font-family:Manrope,'Helvetica Neue',Helvetica,Arial,sans-serif;font-size:13px;line-height:1.6;color:#9fb0cc">You're getting this because you studied with Studio Incubator. <a href="#unsubscribe" style="color:#c9d2e3;text-decoration:underline">Unsubscribe</a> &middot; Studio Incubator is the learning studio of Qquench Media Pvt Ltd.</p>
</td></tr>
</table>
</td></tr></table>
</body></html>`,
  },
  {
    id: 'contact_auto_reply',
    title: 'Website Contact Auto-Confirmation',
    description: 'Instant receipt for general website inquiries with Pune studio details',
    subject: 'We received your message, {{name}} – Studio Incubator Pune',
    body: `<div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px 0; background: #ffffff;">
  <div style="margin-bottom: 20px;">
    <span style="display: inline-block; padding: 4px 10px; background: #fffc6a; color: #132855; font-size: 11px; font-weight: 700; border-radius: 6px; text-transform: uppercase; letter-spacing: 0.5px;">Studio Incubator</span>
  </div>
  <h2 style="color: #132855; font-size: 22px; font-weight: 800; margin-top: 0; margin-bottom: 16px;">Hi {{name}}, we have your message.</h2>
  <p style="color: #4d5670; font-size: 14px; line-height: 1.6; margin-bottom: 16px;">
    Thank you for reaching out to Studio Incubator Pune regarding: <strong>{{subject}}</strong>.
  </p>
  <p style="color: #4d5670; font-size: 14px; line-height: 1.6; margin-bottom: 24px;">
    Our faculty and admissions team reviews inquiries within one working day (Monday–Saturday, 9 am–6 pm). If your inquiry is regarding our 12-week AI Product &amp; Agentic AI Programme, Cohort 1 admissions close {{cohort_deadline}}.
  </p>
  <div style="padding: 18px; background: #f5f5f1; border-radius: 12px; margin-bottom: 24px;">
    <h4 style="margin: 0 0 8px 0; color: #132855; font-size: 13px; font-weight: 700;">Visiting our Pune Campus?</h4>
    <p style="margin: 0; color: #5a6178; font-size: 12.5px; line-height: 1.5;">
      We host Free Saturday Discovery Sessions every weekend at 101, Anushree Apartment, Ghole Road, Shivajinagar, Pune.
    </p>
  </div>
  <div style="margin-bottom: 28px;">
    <a href="https://studioincubator.com/book-a-session" style="display: inline-block; padding: 12px 24px; background: #132855; color: #fffc6a; font-weight: 700; font-size: 13px; text-decoration: none; border-radius: 10px;">
      Book a Free Studio Tour →
    </a>
  </div>
  <p style="color: #4d5670; font-size: 13px; line-height: 1.5; margin-bottom: 0;">
    Warm regards,<br />
    <strong>Juily &amp; JB</strong><br />
    <span style="color: #7f8699; font-size: 12px;">Studio Incubator · Pune, Maharashtra</span>
  </p>
</div>`,
  },
  {
    id: 'candidate_verification',
    title: 'Candidate Application Received & Verification',
    description: 'Admissions check notice with ₹2,000 Early Bird Credit and portal login link',
    subject: "We're verifying your details, {{name}} – Studio Incubator",
    body: `<div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px 0; background: #ffffff;">
  <div style="margin-bottom: 20px;">
    <span style="display: inline-block; padding: 4px 10px; background: #fffc6a; color: #132855; font-size: 11px; font-weight: 700; border-radius: 6px; text-transform: uppercase;">Cohort 1 Application</span>
  </div>
  <h2 style="color: #132855; font-size: 22px; font-weight: 800; margin: 0 0 16px 0;">We've received your request, {{name}}!</h2>
  <p style="color: #4d5670; font-size: 14px; line-height: 1.6; margin-bottom: 16px;">
    To protect our curriculum quality, our admissions team checks every request, usually within <strong>1 working hour</strong> (Mon–Sat, 9 am–6 pm).
  </p>
  <div style="padding: 16px 20px; background: #fdfdea; border-left: 4px solid #132855; border-radius: 8px; margin-bottom: 20px;">
    <p style="margin: 0; color: #132855; font-size: 13px; font-weight: 600;">
      ✓ ₹2,000 Early Bird Credit reserved for {{email}}.
    </p>
  </div>
  <p style="color: #4d5670; font-size: 14px; line-height: 1.6; margin-bottom: 24px;">
    Once verified, you will receive a secure temporary password to log in to see the full programme details, your fee structure, and the Gate 1 Creative AI Diagnostic.
  </p>
  <div style="margin-bottom: 24px;">
    <a href="https://studioincubator.com/log-in" style="display: inline-block; padding: 12px 24px; background: #132855; color: #fffc6a; font-weight: 700; font-size: 13px; text-decoration: none; border-radius: 10px;">
      Log In to Student Portal →
    </a>
  </div>
  <p style="color: #7f8699; font-size: 12px; border-top: 1px solid #e2e4ea; padding-top: 16px; margin: 0;">
    Studio Incubator · 101, Anushree Apt, Ghole Road, Shivajinagar, Pune 411005.
  </p>
</div>`,
  },
  {
    id: 'saturday_session_pass',
    title: 'Saturday Studio Discovery Campus Pass',
    description: 'Ticket pass for the free in-person Saturday Discovery tour at Pune campus',
    subject: 'Your Saturday Studio Pass – Pune Campus',
    body: `<div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px 0; background: #ffffff;">
  <div style="display: inline-block; padding: 4px 10px; background: #081330; color: #fffc6a; font-size: 11px; font-weight: 700; border-radius: 6px; margin-bottom: 20px;">
    SATURDAY STUDIO PASS
  </div>
  <h2 style="color: #132855; font-size: 22px; font-weight: 800; margin: 0 0 14px 0;">See you on Saturday, {{name}}!</h2>
  <p style="color: #4d5670; font-size: 14px; line-height: 1.6; margin-bottom: 20px;">
    Your seat is confirmed for the <strong>Free Studio Tour &amp; Creative AI Readiness Evaluation</strong> at our Pune Campus.
  </p>
  <div style="padding: 20px; background: #f5f5f1; border-radius: 12px; margin-bottom: 20px;">
    <table style="width: 100%; border-collapse: collapse; font-size: 13px; color: #132855;">
      <tr>
        <td style="padding: 6px 0; color: #7f8699; font-weight: 600; width: 90px;">WHEN:</td>
        <td style="padding: 6px 0; font-weight: 700;">Every Saturday · 10:00 am – 1:00 pm</td>
      </tr>
      <tr>
        <td style="padding: 6px 0; color: #7f8699; font-weight: 600;">WHERE:</td>
        <td style="padding: 6px 0; font-weight: 700;">101, Anushree Apt, Ghole Road, Shivajinagar, Pune</td>
      </tr>
      <tr>
        <td style="padding: 6px 0; color: #7f8699; font-weight: 600;">PASS FOR:</td>
        <td style="padding: 6px 0; font-weight: 700;">{{name}} ({{email}})</td>
      </tr>
    </table>
  </div>
  <p style="color: #4d5670; font-size: 13.5px; line-height: 1.5; margin-bottom: 20px;">
    Bring your laptop if you would like our mentors to review your portfolio or current projects in person.
  </p>
  <a href="https://maps.google.com/?q=101+Anushree+Apartment+Ghole+Road+Pune" style="display: inline-block; padding: 10px 20px; background: #fffc6a; color: #132855; font-weight: 800; font-size: 12.5px; text-decoration: none; border-radius: 8px;">
    Open Campus Location on Google Maps ↗
  </a>
</div>`,
  },
  {
    id: 'employer_partnership',
    title: 'Corporate & Hiring Partner Confirmation',
    description: 'Talent recruitment and capstone challenge acknowledgment for hiring partners',
    subject: 'Studio Incubator Talent Partnership – {{name}}',
    body: `<div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px 0; background: #ffffff;">
  <div style="margin-bottom: 20px;">
    <span style="display: inline-block; padding: 4px 10px; background: #132855; color: #fffc6a; font-size: 11px; font-weight: 700; border-radius: 6px;">HIRING &amp; CAPSTONE PARTNER</span>
  </div>
  <h2 style="color: #132855; font-size: 20px; font-weight: 800; margin: 0 0 16px 0;">Hello {{name}}, thank you for reaching out.</h2>
  <p style="color: #4d5670; font-size: 14px; line-height: 1.6; margin-bottom: 16px;">
    We have received your corporate inquiry regarding AI talent placement, apprentice sponsorship, and capstone challenge proposals.
  </p>
  <p style="color: #4d5670; font-size: 14px; line-height: 1.6; margin-bottom: 24px;">
    Our Industry Relations Director will review your specifications and schedule a 20-minute alignment call with our founding faculty.
  </p>
  <p style="color: #4d5670; font-size: 13px; line-height: 1.5; margin: 0;">
    Best regards,<br />
    <strong>Industry Partnerships Committee</strong><br />
    <span style="color: #7f8699; font-size: 12px;">Studio Incubator · Shivajinagar, Pune</span>
  </p>
</div>`,
  },
]

export const ADMIN_EMAIL_PRESETS: EmailPreset[] = [
  {
    id: 'admin_full_table',
    title: 'Full Lead Capture Notice (Structured Key-Value Table)',
    description: 'Formatted internal dispatch table displaying all submitted fields and metadata',
    subject: '[New Lead] {{name}} submitted {{form_name}}',
    body: `<div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px 0; background: #ffffff;">
  <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 16px;">
    <span style="display: inline-block; width: 10px; height: 10px; border-radius: 50%; background: #fffc6a; border: 2px solid #132855;"></span>
    <span style="font-size: 12px; font-weight: 700; color: #132855; text-transform: uppercase;">Studio Incubator Leads Relay</span>
  </div>
  <h2 style="color: #132855; font-size: 18px; font-weight: 800; margin: 0 0 14px 0;">New Inbound Lead: {{form_name}}</h2>
  <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 16px; margin-bottom: 20px;">
    <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
      <tr style="border-bottom: 1px solid #e2e8f0;">
        <td style="padding: 8px 0; color: #64748b; font-weight: 600; width: 110px;">Contact Name</td>
        <td style="padding: 8px 0; color: #0f172a; font-weight: 700;">{{name}}</td>
      </tr>
      <tr style="border-bottom: 1px solid #e2e8f0;">
        <td style="padding: 8px 0; color: #64748b; font-weight: 600;">Email Address</td>
        <td style="padding: 8px 0; color: #0f172a;"><a href="mailto:{{email}}" style="color: #2563eb;">{{email}}</a></td>
      </tr>
      <tr style="border-bottom: 1px solid #e2e8f0;">
        <td style="padding: 8px 0; color: #64748b; font-weight: 600;">Phone Number</td>
        <td style="padding: 8px 0; color: #0f172a;">{{phone}}</td>
      </tr>
      <tr>
        <td style="padding: 8px 0; color: #64748b; font-weight: 600;">Topic / Subject</td>
        <td style="padding: 8px 0; color: #0f172a; font-weight: 600;">{{subject}}</td>
      </tr>
    </table>
  </div>
  <div style="margin-bottom: 16px;">
    <a href="https://studioincubator.com/admin/leads" style="display: inline-block; padding: 10px 20px; background: #132855; color: #fffc6a; font-weight: 700; font-size: 12px; text-decoration: none; border-radius: 8px;">
      Open in Leads Console →
    </a>
  </div>
  <p style="color: #94a3b8; font-size: 11px; margin: 0;">Automated lead alert dispatched via Studio Incubator unified outbound gateway.</p>
</div>`,
  },
  {
    id: 'admin_urgent_applicant',
    title: 'Admissions Gate Review Alert (High Priority)',
    description: '1-Hour SLA alert sent to admissions officers for candidate access review',
    subject: '[Admissions] New Candidate Application from {{name}}',
    body: `<div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px 0; background: #ffffff;">
  <div style="display: inline-block; padding: 3px 8px; background: #ffe4e6; color: #9f1239; font-size: 11px; font-weight: 700; border-radius: 6px; margin-bottom: 14px;">
    ACTION REQUIRED · 1-HR SLA
  </div>
  <h2 style="color: #132855; font-size: 18px; font-weight: 800; margin: 0 0 12px 0;">Candidate Access Request: {{name}}</h2>
  <p style="color: #4d5670; font-size: 13.5px; line-height: 1.5; margin-bottom: 16px;">
    A new applicant requested access to the <strong>12-Week AI Product Programme</strong>. Please review their submitted profile and approve access.
  </p>
  <div style="padding: 14px; background: #fff1f2; border-radius: 8px; margin-bottom: 18px; font-size: 13px;">
    <div><strong>Applicant:</strong> {{name}}</div>
    <div><strong>Email:</strong> {{email}}</div>
    <div><strong>Phone:</strong> {{phone}}</div>
  </div>
  <a href="https://studioincubator.com/admin/students" style="display: inline-block; padding: 10px 20px; background: #9f1239; color: #ffffff; font-weight: 700; font-size: 12px; text-decoration: none; border-radius: 8px;">
    Review Applicant in Students Hub →
  </a>
</div>`,
  },
]

export const STUDIO_SETTINGS_DEFAULTS: Record<string, string> = GLOBAL_VARIABLE_DEFAULTS

export function interpolateEmailPreview(
  templateText: string,
  sampleData: Record<string, string>
): string {
  let result = templateText || ''
  const merged = { ...STUDIO_SETTINGS_DEFAULTS, ...sampleData }
  Object.entries(merged).forEach(([key, val]) => {
    const regex = new RegExp(`{{${key}}}`, 'gi')
    result = result.replace(regex, val)
  })
  return result
}

export function buildFullEmailHtml(
  rawHtml: string,
  sampleData: Record<string, string>
): string {
  if (!rawHtml || !rawHtml.trim()) {
    return `<!doctype html><html><body style="font-family: Arial, sans-serif; padding: 32px 16px; color: #7f8699; text-align: center; background: #ffffff;"><div style="max-width: 400px; margin: 0 auto; background: #ffffff; padding: 24px; color: #7f8699;">No email content yet. Paste HTML or load a template above.</div></body></html>`
  }

  const merged = { ...STUDIO_SETTINGS_DEFAULTS, ...sampleData }

  // 1. Interpolate variables: {{var}} and legacy [Var] tags
  let html = rawHtml
  Object.entries(merged).forEach(([key, val]) => {
    const braceRegex = new RegExp(`{{${key}}}`, 'gi')
    html = html.replace(braceRegex, val)
  })

  const firstName = merged.name ? merged.name.trim().split(/\s+/)[0] : 'Aarav'
  html = html
    .replace(/\[First name\]/gi, firstName)
    .replace(/\[Full name\]/gi, merged.name || 'Aarav Sharma')
    .replace(/\[Email\]/gi, merged.email || 'aarav@example.com')
    .replace(/\[Phone\]/gi, merged.phone || '+91 98230 12345')
    .replace(/\[time\]/gi, '10:00 am – 1:00 pm')
    .replace(/\[Alumni benefit, if any\.?\]/gi, 'Includes ₹2,000 alumni studio grant.')
    .replace(/\[instagram\]/gi, 'https://instagram.com/studioincubator')
    .replace(/\[linkedin\]/gi, 'https://linkedin.com/school/studioincubator')
    .replace(/\[unsubscribe\]/gi, '#unsubscribe')

  // 2. Normalize relative asset paths (../email-assets/ -> /email-assets/)
  html = html
    .replace(/\.\.\/email-assets\//g, '/email-assets/')
    .replace(/src=["']email-assets\//g, 'src="/email-assets/')

  // 3. If rawHtml is already a complete HTML document (has <!doctype or <html or <body), return directly
  const isCompleteDoc = /<!doctype/i.test(html) || /<html/i.test(html) || /<body/i.test(html)
  if (isCompleteDoc) {
    return html
  }

  // 4. Wrap snippets into an isolated, beautiful email viewport envelope
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <style>
    body {
      margin: 0;
      padding: 24px;
      background-color: #ffffff;
      font-family: Arial, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      color: #132855;
      line-height: 1.6;
    }
    a { color: #132855; }
    img { max-width: 100%; height: auto; }
  </style>
</head>
<body>
  ${html}
</body>
</html>`
}

export interface DetectedImageItem {
  src: string
  alt?: string
  kind?: 'img' | 'background' | 'css' | 'vml'
}

export function extractImagesFromHtml(html: string): DetectedImageItem[] {
  if (!html) return []
  const images: DetectedImageItem[] = []
  const seenSrcs = new Set<string>()

  const addImage = (src: string, alt?: string, kind: 'img' | 'background' | 'css' | 'vml' = 'img') => {
    const trimmed = (src || '').trim()
    if (!trimmed) return
    // Ignore font files or Google fonts
    if (/\.(woff2?|ttf|otf|eot)(\?.*)?$/i.test(trimmed)) return
    if (trimmed.includes('fonts.googleapis.com') || trimmed.includes('fonts.gstatic.com')) return
    if (seenSrcs.has(trimmed)) return
    seenSrcs.add(trimmed)
    images.push({ src: trimmed, alt, kind })
  }

  // 1. Standard <img> tags
  const imgRegex = /<img\s+[^>]*?\bsrc=["']([^"']+)["'][^>]*>/gi
  let match: RegExpExecArray | null
  while ((match = imgRegex.exec(html)) !== null) {
    const fullTag = match[0]
    const src = match[1]
    const altMatch = fullTag.match(/alt=["']([^"']*)["']/i)
    const alt = altMatch ? altMatch[1] : undefined
    addImage(src, alt, 'img')
  }

  // 2. HTML background attributes: e.g. <td background="...">, <table background="...">, <body background="...">
  const bgAttrRegex = /<[a-z0-9_-]+\s+[^>]*?\bbackground=["']([^"']+)["'][^>]*>/gi
  while ((match = bgAttrRegex.exec(html)) !== null) {
    const src = match[1]
    addImage(src, 'Background Attribute', 'background')
  }

  // 3. CSS background-image or background with url(...) in inline styles or <style> blocks
  const cssBgRegex = /(?:background-image|background)\s*:\s*[^;}"']*?url\(\s*['"]?([^'")]+)['"]?\s*\)/gi
  while ((match = cssBgRegex.exec(html)) !== null) {
    const src = match[1]
    addImage(src, 'CSS Background Image', 'css')
  }

  // 4. MSO / Outlook VML elements: <v:fill ... src="..."> and <v:image ... src="...">
  const vmlRegex = /<v:(?:fill|image)\s+[^>]*?\bsrc=["']([^"']+)["'][^>]*>/gi
  while ((match = vmlRegex.exec(html)) !== null) {
    const src = match[1]
    addImage(src, 'Outlook MSO Background', 'vml')
  }

  return images
}
