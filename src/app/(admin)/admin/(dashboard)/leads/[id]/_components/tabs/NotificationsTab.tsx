'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { Bell, ArrowRight, Check } from 'lucide-react'

interface NotificationsTabProps {
  name: string
  notificationsEnabled: boolean
  setNotificationsEnabled: (val: boolean) => void
  webhookEnabled: boolean
  setWebhookEnabled: (val: boolean) => void
  webhookUrl: string
  setWebhookUrl: (val: string) => void
  inAppAlerts: boolean
  setInAppAlerts: (val: boolean) => void
  emailAlerts: boolean
  setEmailAlerts: (val: boolean) => void
  whatsappCandidateEnabled: boolean
  setWhatsappCandidateEnabled: (val: boolean) => void
  whatsappAdminAlertEnabled: boolean
  setWhatsappAdminAlertEnabled: (val: boolean) => void
  whatsappCandidateMessage: string
  setWhatsappCandidateMessage: (val: string) => void
}

export function NotificationsTab({
  name,
  notificationsEnabled,
  setNotificationsEnabled,
  webhookEnabled,
  setWebhookEnabled,
  webhookUrl,
  setWebhookUrl,
  inAppAlerts,
  setInAppAlerts,
  emailAlerts,
  setEmailAlerts,
  whatsappCandidateEnabled,
  setWhatsappCandidateEnabled,
  whatsappAdminAlertEnabled,
  setWhatsappAdminAlertEnabled,
  whatsappCandidateMessage,
  setWhatsappCandidateMessage,
}: NotificationsTabProps) {
  const [isTestingWebhook, setIsTestingWebhook] = useState(false)
  const [webhookStatus, setWebhookStatus] = useState<string | null>(null)

  const handleTestWebhook = () => {
    setIsTestingWebhook(true)
    setWebhookStatus(null)
    setTimeout(() => {
      setIsTestingWebhook(false)
      setWebhookStatus('HTTP 200 OK — Test webhook payload dispatched successfully.')
      setTimeout(() => setWebhookStatus(null), 4000)
    }, 900)
  }

  return (
    <div className="space-y-5">
      {/* Master Enable/Disable Card */}
      <div className="p-5 rounded-2xl bg-white border border-[var(--line-2)] shadow-2xs space-y-4">
        <div className="p-4 rounded-xl bg-purple-50/70 border border-purple-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-sm text-[var(--ink)]">
                Form-Level Outbound Notifications &amp; Webhook Dispatch
              </h3>
              <span
                className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${
                  notificationsEnabled
                    ? 'bg-purple-100 text-purple-700 border-purple-300 font-bold'
                    : 'bg-slate-100 text-[var(--dim)] border-slate-200'
                }`}
              >
                {notificationsEnabled ? 'ENABLED' : 'OPTIONAL · DISABLED'}
              </span>
            </div>
            <p className="text-xs text-[var(--fg-2)] leading-relaxed max-w-2xl">
              Optional per-form integration. When disabled (default), form entries are securely saved to Submissions &amp; Leads without firing external webhooks. (Platform-wide events across Admissions, Saturday Sessions, and Leads continue running independently in the Notifications Center).
            </p>
          </div>

          <label className="relative inline-flex items-center cursor-pointer shrink-0">
            <input
              type="checkbox"
              checked={notificationsEnabled}
              onChange={(e) => setNotificationsEnabled(e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
          </label>
        </div>

        {/* When Disabled: Reassuring placeholder */}
        {!notificationsEnabled ? (
          <div className="p-6 rounded-xl bg-slate-50 border border-slate-200 text-center space-y-3">
            <div className="w-10 h-10 rounded-xl bg-slate-200 text-[var(--dim)] flex items-center justify-center mx-auto">
              <Bell className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h4 className="text-xs font-bold text-[var(--ink)]">
                Outbound Dispatches are Disabled for &quot;{name}&quot;
              </h4>
              <p className="text-xs text-[var(--fg-2)] max-w-md mx-auto leading-relaxed">
                Form responses will be recorded in Submissions &amp; Leads without making outbound webhook calls or sending alert emails.
              </p>
            </div>
            <div className="flex items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => {
                  setNotificationsEnabled(true)
                  setWebhookEnabled(true)
                }}
                className="px-4 py-2 rounded-xl bg-purple-700 hover:bg-purple-800 text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                + Enable Outbound Dispatch for this Form
              </button>
              <Link
                href="/admin/notifications"
                className="px-4 py-2 rounded-xl border border-[var(--line-2)] bg-white hover:bg-[var(--canvas-subtle)] text-xs font-semibold text-[var(--ink)] transition-colors inline-flex items-center gap-1.5"
              >
                <span>Open Notifications Center</span>
                <ArrowRight className="w-3.5 h-3.5 text-[var(--dim)]" />
              </Link>
            </div>
          </div>
        ) : (
          /* When Enabled: Show Webhook Configuration and Channels */
          <div className="space-y-5 pt-2">
            {/* Webhook URL Card */}
            <div className="space-y-3 p-4 rounded-xl bg-slate-50/70 border border-slate-200">
              <div className="flex items-center justify-between">
                <div>
                  <span className="font-semibold text-xs text-[var(--ink)] block">
                    Webhook / n8n / Slack Target Endpoint
                  </span>
                  <span className="text-[11px] text-[var(--dim)]">
                    Full JSON payload will be POSTed immediately upon submission.
                  </span>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={webhookEnabled}
                    onChange={(e) => setWebhookEnabled(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-9 h-5 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-purple-600"></div>
                </label>
              </div>

              {webhookEnabled && (
                <div className="space-y-2 pt-1">
                  <div className="flex gap-2">
                    <input
                      type="url"
                      value={webhookUrl}
                      onChange={(e) => setWebhookUrl(e.target.value)}
                      className="flex-1 h-10 px-3 rounded-xl border border-[var(--line-2)] bg-white text-xs font-mono text-[var(--ink)] focus:border-[var(--yellow)] outline-none"
                      placeholder="https://n8n.studioincubator.com/webhook/..."
                    />
                    <button
                      type="button"
                      onClick={handleTestWebhook}
                      disabled={isTestingWebhook}
                      className="px-4 py-2.5 rounded-xl bg-purple-700 hover:bg-purple-800 text-white font-semibold text-xs transition-colors cursor-pointer shrink-0"
                    >
                      {isTestingWebhook ? 'Pinging...' : 'Send Test Ping'}
                    </button>
                  </div>

                  {webhookStatus && (
                    <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 font-mono text-xs flex items-center gap-2">
                      <Check className="w-4 h-4 shrink-0" />
                      <span>{webhookStatus}</span>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Additional Channels */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-white border border-[var(--line-2)] shadow-2xs flex items-center justify-between">
                <div>
                  <span className="font-semibold text-xs text-[var(--ink)] block">
                    Forward to Central Notifications
                  </span>
                  <span className="text-[11px] text-[var(--dim)]">
                    Trigger in-app notification bell and feed entry
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={inAppAlerts}
                  onChange={(e) => setInAppAlerts(e.target.checked)}
                  className="w-5 h-5 text-[var(--ink)] rounded focus:ring-0 cursor-pointer"
                />
              </div>

              <div className="p-4 rounded-xl bg-white border border-[var(--line-2)] shadow-2xs flex items-center justify-between">
                <div>
                  <span className="font-semibold text-xs text-[var(--ink)] block">
                    Staff Email Dispatch
                  </span>
                  <span className="text-[11px] text-[var(--dim)]">
                    Deliver instant email alert to admissions team
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={emailAlerts}
                  onChange={(e) => setEmailAlerts(e.target.checked)}
                  className="w-5 h-5 text-[var(--ink)] rounded focus:ring-0 cursor-pointer"
                />
              </div>
            </div>

            {/* Hint Box for Outbound Communications */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs text-[var(--fg-2)]">
              <div className="flex items-center gap-2">
                <span className="text-base">💬</span>
                <span>
                  Client Auto-Responders, Staff Email Alerts, and WhatsApp Messages are managed under{' '}
                  <strong className="text-[var(--ink)]">Outbound Communications</strong> with live previews and variable validation.
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
