export const DEFAULT_DOCUMENT_DISPATCH_SUBJECT = 'Your {{document_title}} — {{studio_name}}'

export const DEFAULT_DOCUMENT_DISPATCH_HTML = `<!doctype html><html><body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; color: #132855; background: #ffffff;">
  <div style="background: #132855; padding: 20px 24px; border-radius: 12px 12px 0 0; border-bottom: 3px solid #fffc6a;">
    <span style="font-size: 17px; font-weight: 800; color: #ffffff;">{{studio_name}}</span>
    <span style="background: rgba(255,252,106,0.2); color: #fffc6a; font-size: 11px; font-weight: 700; text-transform: uppercase; padding: 3px 8px; border-radius: 6px; margin-left: 10px;">Admissions &amp; Curriculum Dossier</span>
  </div>
  <div style="padding: 24px; border: 1px solid #e2e8f0; border-top: none; border-radius: 0 0 12px 12px;">
    <h1 style="margin: 0 0 16px; font-size: 22px; font-weight: 800; color: #132855; letter-spacing: -0.02em; line-height: 1.3;">
      Here is your {{document_title}}, {{recipient_name}}.
    </h1>
    <p style="margin: 0 0 16px; font-size: 15px; line-height: 1.6; color: #374151;">
      Thank you for requesting the official <strong>{{document_title}}</strong> for our 12-week intensive in Shivajinagar, Pune.
    </p>
    <p style="margin: 0 0 24px; font-size: 14.5px; line-height: 1.6; color: #4b5563;">
      This comprehensive dossier includes week-by-week module breakdowns (AI Agents, RAG, Automation with n8n, Evals &amp; Governance), capstone defense criteria, fee structures, and admissions milestone dates.
    </p>
    
    <div style="text-align: center; margin: 32px 0;">
      <a href="{{download_url}}" style="display: inline-block; background: #fffc6a; color: #132855; font-weight: 800; font-size: 15px; padding: 14px 32px; border-radius: 9999px; text-decoration: none; letter-spacing: -0.01em;">
        Download PDF Document &rarr;
      </a>
    </div>

    <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 16px 20px; margin: 24px 0; font-size: 12.5px; line-height: 1.5; color: #64748b;">
      <p style="margin: 0 0 4px; font-weight: 600; color: #1e293b;">🔒 Personalized Cryptographic Link:</p>
      <p style="margin: 0 0 6px; word-break: break-all;"><a href="{{download_url}}" style="color: #2563eb; text-decoration: underline;">{{download_url}}</a></p>
      <p style="margin: 0; font-size: 11.5px; color: #94a3b8;">This secure download token is valid for 7 days. If it expires, you can request a refreshed link or view online: <a href="{{view_url}}" style="color: #2563eb;">Protected Online Reader</a>.</p>
    </div>

    <p style="margin: 24px 0 0; font-size: 14px; line-height: 1.6; color: #374151;">
      Have questions about admissions, prerequisites, or scheduling a visit to our Pune studio? Feel free to reply directly to this email or speak with our faculty desk at <strong>{{studio_phone}}</strong>.
    </p>
    <p style="margin: 16px 0 0; font-size: 14px; line-height: 1.5; color: #132855; font-weight: 700;">
      Warm regards,<br/>
      <span style="font-weight: 500; color: #4b5563;">Admissions Board — {{studio_name}}</span>
    </p>
    <p style="font-size: 12px; color: #7f8699; margin-top: 24px; border-top: 1px solid #f1f5f9; padding-top: 16px;">
      {{studio_name}} · Shivajinagar, Pune, Maharashtra 411005 · Support: {{support_email}}
    </p>
  </div>
</body></html>`

export const DEFAULT_DOCUMENT_ADMIN_SUBJECT = '[Document Download Alert] {{recipient_name}} — {{document_title}}'

export const DEFAULT_DOCUMENT_ADMIN_HTML = `<!doctype html><html><body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; color: #132855; background: #ffffff;">
  <div style="background: #132855; padding: 20px 24px; border-radius: 12px 12px 0 0; border-bottom: 3px solid #fffc6a;">
    <span style="font-size: 16px; font-weight: 800; color: #ffffff;">Studio Incubator Admissions</span>
    <span style="font-size: 11px; font-weight: 700; color: #fffc6a; background: rgba(255,252,106,0.15); padding: 3px 8px; border-radius: 4px; margin-left: 10px; text-transform: uppercase;">Document Access Notice</span>
  </div>
  <div style="padding: 24px; border: 1px solid #e2e8f0; border-top: none; border-radius: 0 0 12px 12px; color: #334155; font-size: 14px; line-height: 1.6;">
    <h2 style="margin: 0 0 12px; font-size: 18px; font-weight: 800; color: #132855;">Curriculum Document Downloaded</h2>
    <p style="margin: 0 0 18px; color: #475569;">A prospective applicant has generated a cryptographic download token for an official publication:</p>
    
    <table style="width: 100%; border-collapse: collapse; margin: 16px 0; font-size: 13.5px;">
      <tr><td style="padding: 9px 0; border-bottom: 1px solid #f1f5f9; color: #64748b; width: 140px; font-weight: 500;">Candidate:</td><td style="padding: 9px 0; border-bottom: 1px solid #f1f5f9; font-weight: 700; color: #132855;">{{recipient_name}}</td></tr>
      <tr><td style="padding: 9px 0; border-bottom: 1px solid #f1f5f9; color: #64748b; font-weight: 500;">Email:</td><td style="padding: 9px 0; border-bottom: 1px solid #f1f5f9; font-weight: 600; color: #132855;"><a href="mailto:{{email}}" style="color: #2563eb; text-decoration: none;">{{email}}</a></td></tr>
      <tr><td style="padding: 9px 0; border-bottom: 1px solid #f1f5f9; color: #64748b; font-weight: 500;">Mobile:</td><td style="padding: 9px 0; border-bottom: 1px solid #f1f5f9; font-weight: 600; color: #132855;">{{phone}}</td></tr>
      <tr><td style="padding: 9px 0; border-bottom: 1px solid #f1f5f9; color: #64748b; font-weight: 500;">Publication:</td><td style="padding: 9px 0; border-bottom: 1px solid #f1f5f9; font-weight: 700; color: #132855;">{{document_title}}</td></tr>
      <tr><td style="padding: 9px 0; border-bottom: 1px solid #f1f5f9; color: #64748b; font-weight: 500;">Token Validity:</td><td style="padding: 9px 0; border-bottom: 1px solid #f1f5f9; font-weight: 600; color: #132855;">{{expiry_hours}} hours</td></tr>
      <tr><td style="padding: 9px 0; color: #64748b; font-weight: 500;">Issued At:</td><td style="padding: 9px 0; font-weight: 600; color: #132855;">{{submitted_at}}</td></tr>
    </table>

    <div style="margin-top: 24px; padding-top: 18px; border-top: 1px solid #e2e8f0; font-size: 12.5px; color: #64748b;">
      Lead logged in Admissions Submissions. Verified token: <a href="{{download_url}}" style="color: #2563eb;">{{download_url}}</a>
    </div>
  </div>
</body></html>`

export const DEFAULT_DOCUMENT_CANDIDATE_WA = `Hi {{first_name}} 👋 Here is your secure copy of *{{document_title}}* from Studio Incubator:

📥 Download PDF: {{download_url}}
📖 Read Online: {{view_url}}

⏳ Note: This link is unique to you and active for the next {{expiry_hours}} hours.

Feel free to reply here if you have any questions about curriculum or admissions!

Warm regards,
*Studio Incubator Admissions Team*`

export const DEFAULT_DOCUMENT_ADMIN_WA = `🔔 *New Document Download Alert*

Candidate: *{{recipient_name}}*
Email: {{email}}
Phone: {{phone}}
Publication: *{{document_title}}*
Token Window: {{expiry_hours}} hrs
Issued: {{submitted_at}}`
