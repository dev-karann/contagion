'use client'

import React, { useState } from 'react'
import {
  Mail,
  Server,
  Zap,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  Send,
} from 'lucide-react'
import { CampusSettingsFormData } from '../types'

export interface SmtpSettingsTabProps {
  formData: CampusSettingsFormData
  setFormData: React.Dispatch<React.SetStateAction<CampusSettingsFormData>>
  isEditMode: boolean
  isTestingSmtp: boolean
  smtpTestResult: { success: boolean; message: string } | null
  onTestSmtp: () => void
  isSendingTestEmail: boolean
  testEmailResult: { success: boolean; message: string } | null
  testEmailRecipient: string
  setTestEmailRecipient: (recipient: string) => void
  onSendTestEmail: () => void
}

export const SmtpSettingsTab: React.FC<SmtpSettingsTabProps> = ({
  formData,
  setFormData,
  isEditMode,
  isTestingSmtp,
  smtpTestResult,
  onTestSmtp,
  isSendingTestEmail,
  testEmailResult,
  testEmailRecipient,
  setTestEmailRecipient,
  onSendTestEmail,
}) => {
  const [showSmtpPassword, setShowSmtpPassword] = useState(false)

  return (
    <div className="space-y-6 animate-in fade-in duration-150">
      {/* Dispatch Driver Selector Card */}
      <div className="bg-white rounded-2xl border border-[var(--line-2)] p-5 sm:p-6 shadow-2xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[var(--line-2)]">
          <div className="flex items-center gap-2">
            <Mail className="w-4 h-4 text-[var(--ink)]" />
            <h2 className="text-sm font-bold text-[var(--ink)]">Outbound Dispatch Method</h2>
          </div>
          <span className="font-mono text-2xs px-2.5 py-0.5 rounded-full bg-[var(--canvas-subtle)] text-[var(--dim)] border border-[var(--line-2)]">
            {formData.emailDriver === 'smtp' ? 'Direct SMTP' : 'n8n Webhook Mailer'}
          </span>
        </div>

        <p className="text-xs text-[var(--fg-2)]">
          Choose whether outbound notification emails (leads receipts, session bookings, admission alerts) are sent directly via SMTP or forwarded as JSON payloads to an n8n webhook mailer.
        </p>

        {/* Segmented Driver Chooser */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <button
            type="button"
            disabled={!isEditMode}
            onClick={() => setFormData({ ...formData, emailDriver: 'smtp' })}
            className={`p-4 rounded-xl border text-left transition-all cursor-pointer disabled:cursor-not-allowed ${
              formData.emailDriver === 'smtp'
                ? 'border-[var(--ink)] bg-[var(--canvas-subtle)] shadow-xs ring-1 ring-[var(--ink)]'
                : 'border-[var(--line-2)] bg-white hover:border-[var(--line)]'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Server className="w-4 h-4 text-[var(--ink)]" />
                <span className="text-xs font-bold text-[var(--ink)]">Direct SMTP Server</span>
              </div>
              {formData.emailDriver === 'smtp' && (
                <span className="w-2 h-2 rounded-full bg-[var(--yellow)] border border-[var(--ink)]" />
              )}
            </div>
            <p className="text-2xs text-[var(--fg-3)] leading-relaxed">
              Connect directly to Gmail Workspace, Resend, SendGrid, Amazon SES, or custom MTA via TLS/SSL socket.
            </p>
          </button>

          <button
            type="button"
            disabled={!isEditMode}
            onClick={() => setFormData({ ...formData, emailDriver: 'webhook' })}
            className={`p-4 rounded-xl border text-left transition-all cursor-pointer disabled:cursor-not-allowed ${
              formData.emailDriver === 'webhook'
                ? 'border-[var(--ink)] bg-[var(--canvas-subtle)] shadow-xs ring-1 ring-[var(--ink)]'
                : 'border-[var(--line-2)] bg-white hover:border-[var(--line)]'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-[var(--ink)]" />
                <span className="text-xs font-bold text-[var(--ink)]">n8n Webhook Mailer</span>
              </div>
              {formData.emailDriver === 'webhook' && (
                <span className="w-2 h-2 rounded-full bg-[var(--yellow)] border border-[var(--ink)]" />
              )}
            </div>
            <p className="text-2xs text-[var(--fg-3)] leading-relaxed">
              Forward structured email JSON payloads with HTML, plain text, and recipient metadata to an n8n workflow for custom delivery.
            </p>
          </button>
        </div>
      </div>

      {/* Conditional Driver Configuration */}
      {formData.emailDriver === 'smtp' ? (
        /* Direct SMTP Configuration Card */
        <div className="bg-white rounded-2xl border border-[var(--line-2)] p-5 sm:p-6 shadow-2xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[var(--line-2)]">
            <div className="flex items-center gap-2">
              <Server className="w-4 h-4 text-[var(--ink)]" />
              <h2 className="text-sm font-bold text-[var(--ink)]">SMTP Server Credentials</h2>
            </div>
            <button
              type="button"
              onClick={onTestSmtp}
              disabled={isTestingSmtp || !formData.smtpHost}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-[var(--ink)] bg-white border border-[var(--line-2)] hover:bg-slate-50 transition-colors shadow-2xs cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-[var(--ink)] ${isTestingSmtp ? 'animate-spin' : ''}`} />
              <span>{isTestingSmtp ? 'Probing...' : 'Test Socket'}</span>
            </button>
          </div>

          {smtpTestResult && (
            <div
              className={`p-3 rounded-xl border text-xs font-medium flex items-center gap-2 ${
                smtpTestResult.success
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-red-50 border-red-200 text-red-800'
              }`}
            >
              {smtpTestResult.success ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
              )}
              <span>{smtpTestResult.message}</span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1.5 font-semibold">
                SMTP Host Server
              </label>
              <input
                type="text"
                disabled={!isEditMode}
                value={formData.smtpHost}
                onChange={(e) => setFormData({ ...formData, smtpHost: e.target.value })}
                placeholder="e.g. smtp.gmail.com or smtp.resend.com"
                className="w-full px-3.5 py-2 rounded-lg border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] font-mono focus:outline-none focus:border-[var(--yellow)] disabled:bg-[var(--canvas-subtle)]"
              />
              <p className="text-2xs text-[var(--dim)] mt-1 font-mono">
                Use hostname like &quot;smtp.gmail.com&quot; (do not use @).
              </p>
            </div>

            <div>
              <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1.5 font-semibold">
                SMTP Port
              </label>
              <input
                type="number"
                disabled={!isEditMode}
                value={formData.smtpPort}
                onChange={(e) => setFormData({ ...formData, smtpPort: Number(e.target.value) })}
                placeholder="587 or 465"
                className="w-full px-3.5 py-2 rounded-lg border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] font-mono focus:outline-none focus:border-[var(--yellow)] disabled:bg-[var(--canvas-subtle)]"
              />
            </div>

            <div>
              <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1.5 font-semibold">
                SMTP Username / Email
              </label>
              <input
                type="text"
                disabled={!isEditMode}
                value={formData.smtpUser}
                onChange={(e) => setFormData({ ...formData, smtpUser: e.target.value })}
                placeholder="you@gmail.com or api-key"
                className="w-full px-3.5 py-2 rounded-lg border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] font-mono focus:outline-none focus:border-[var(--yellow)] disabled:bg-[var(--canvas-subtle)]"
              />
            </div>

            <div>
              <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1.5 font-semibold">
                SMTP Password / App Password
              </label>
              <div className="relative">
                <input
                  type={showSmtpPassword ? 'text' : 'password'}
                  disabled={!isEditMode}
                  value={formData.smtpPassword}
                  onChange={(e) => setFormData({ ...formData, smtpPassword: e.target.value })}
                  placeholder="Google App Password (16 chars)"
                  className="w-full px-3.5 py-2 pr-10 rounded-lg border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] font-mono focus:outline-none focus:border-[var(--yellow)] disabled:bg-[var(--canvas-subtle)]"
                />
                <button
                  type="button"
                  onClick={() => setShowSmtpPassword(!showSmtpPassword)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--dim)] hover:text-[var(--ink)] p-1 rounded"
                >
                  {showSmtpPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            <div className="md:col-span-2 pt-1">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  disabled={!isEditMode}
                  checked={formData.smtpSecure}
                  onChange={(e) => setFormData({ ...formData, smtpSecure: e.target.checked })}
                  className="rounded border-[var(--line-2)] text-[var(--ink)] focus:ring-0"
                />
                <span className="text-xs font-semibold text-[var(--ink)]">
                  Use SSL/TLS Direct Encryption (Required for Port 465, uncheck for Port 587 STARTTLS)
                </span>
              </label>
            </div>
          </div>
        </div>
      ) : (
        /* n8n Webhook Configuration Card */
        <div className="bg-white rounded-2xl border border-[var(--line-2)] p-5 sm:p-6 shadow-2xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[var(--line-2)]">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-[var(--ink)]" />
              <h2 className="text-sm font-bold text-[var(--ink)]">n8n Email Webhook Configuration</h2>
            </div>
            <span className="font-mono text-2xs px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 font-semibold">
              HTTP POST Dispatcher
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1.5 font-semibold">
                n8n Webhook Endpoint URL
              </label>
              <input
                type="url"
                disabled={!isEditMode}
                value={formData.emailWebhookUrl}
                onChange={(e) => setFormData({ ...formData, emailWebhookUrl: e.target.value })}
                placeholder="https://n8n.qquench.ai/webhook/.../send-email"
                className="w-full px-3.5 py-2 rounded-lg border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] font-mono focus:outline-none focus:border-[var(--yellow)] disabled:bg-[var(--canvas-subtle)]"
              />
              <p className="text-2xs text-[var(--dim)] mt-1">
                Emails will be delivered via POST JSON request with message body, subject, recipient, and formatted HTML.
              </p>
            </div>

            <div className="md:col-span-2">
              <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1.5 font-semibold">
                Webhook Authorization Bearer / Secret Token (Optional)
              </label>
              <input
                type="password"
                disabled={!isEditMode}
                value={formData.emailWebhookSecret}
                onChange={(e) => setFormData({ ...formData, emailWebhookSecret: e.target.value })}
                placeholder="Bearer token or shared secret header"
                className="w-full px-3.5 py-2 rounded-lg border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] font-mono focus:outline-none focus:border-[var(--yellow)] disabled:bg-[var(--canvas-subtle)]"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1.5 font-semibold">
                Expected Webhook JSON Payload
              </label>
              <div className="p-3 rounded-xl border border-[var(--line-2)] bg-[var(--canvas-subtle)] text-2xs font-mono text-[var(--ink)] leading-relaxed overflow-x-auto">
                <code>
                  &#123;&nbsp;&quot;event&quot;: &quot;email.send&quot;, &quot;to&quot;: &quot;candidate@example.com&quot;, &quot;fromName&quot;: &quot;Studio Incubator Admissions&quot;, &quot;fromEmail&quot;: &quot;admissions@studioincubator.com&quot;, &quot;subject&quot;: &quot;...&quot;, &quot;text&quot;: &quot;...&quot;, &quot;html&quot;: &quot;&lt;div&gt;...&lt;/div&gt;&quot;, &quot;timestamp&quot;: &quot;2026-11-02T...&quot;&nbsp;&#125;
                </code>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Sender Identity Card */}
      <div className="bg-white rounded-2xl border border-[var(--line-2)] p-5 sm:p-6 shadow-2xs space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-[var(--line-2)]">
          <Mail className="w-4 h-4 text-[var(--ink)]" />
          <h2 className="text-sm font-bold text-[var(--ink)]">Institute Sender Identity</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1.5 font-semibold">
              Sender &ldquo;From&rdquo; Name
            </label>
            <input
              type="text"
              disabled={!isEditMode}
              value={formData.smtpFromName}
              onChange={(e) => setFormData({ ...formData, smtpFromName: e.target.value })}
              placeholder="Studio Incubator Admissions"
              className="w-full px-3.5 py-2 rounded-lg border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] disabled:bg-[var(--canvas-subtle)]"
            />
          </div>

          <div>
            <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1.5 font-semibold">
              Sender &ldquo;From&rdquo; Email
            </label>
            <input
              type="email"
              disabled={!isEditMode}
              value={formData.smtpFromEmail}
              onChange={(e) => setFormData({ ...formData, smtpFromEmail: e.target.value })}
              placeholder="admissions@studioincubator.com"
              className="w-full px-3.5 py-2 rounded-lg border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] disabled:bg-[var(--canvas-subtle)]"
            />
          </div>
        </div>
      </div>

      {/* Live Test Message / Email Card */}
      <div className="bg-white rounded-2xl border border-[var(--line-2)] p-5 sm:p-6 shadow-2xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[var(--line-2)]">
          <div className="flex items-center gap-2">
            <Send className="w-4 h-4 text-[var(--ink)]" />
            <h2 className="text-sm font-bold text-[var(--ink)]">Send Live Test Message / Email</h2>
          </div>
          <span className="font-mono text-2xs px-2.5 py-0.5 rounded-full bg-[var(--yellow)] text-[var(--ink)] font-bold">
            Live Verification
          </span>
        </div>

        <p className="text-xs text-[var(--fg-2)]">
          Dispatch an immediate test message via <strong className="text-[var(--ink)]">{formData.emailDriver === 'smtp' ? 'Direct SMTP' : 'n8n Webhook Mailer'}</strong> to verify credentials, inbox reachability, and HTML layout.
        </p>

        {testEmailResult && (
          <div
            className={`p-3.5 rounded-xl border text-xs font-medium flex items-center gap-2.5 ${
              testEmailResult.success
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-red-50 border-red-200 text-red-800'
            }`}
          >
            {testEmailResult.success ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
            )}
            <span className="leading-relaxed">{testEmailResult.message}</span>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3 pt-1">
          <div className="flex-1">
            <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1.5 font-semibold">
              Recipient Test Email Address
            </label>
            <input
              type="email"
              value={testEmailRecipient}
              onChange={(e) => setTestEmailRecipient(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-3.5 py-2 rounded-lg border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] font-mono focus:outline-none focus:border-[var(--yellow)]"
            />
          </div>
          <div className="sm:self-end">
            <button
              type="button"
              onClick={onSendTestEmail}
              disabled={isSendingTestEmail || !testEmailRecipient}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-[var(--ink)] bg-[var(--yellow)] hover:bg-[#fff952] transition-colors shadow-2xs cursor-pointer disabled:opacity-50"
            >
              <Send className={`w-3.5 h-3.5 ${isSendingTestEmail ? 'animate-spin' : ''}`} />
              <span>{isSendingTestEmail ? 'Dispatching Test Message...' : 'Send Test Message'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
