'use client'

import React, { useState } from 'react'
import {
  MessageSquare,
  Send,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  BellRing,
  ExternalLink,
  Smartphone,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import { CampusSettingsFormData } from '../types'
import { sendTestWhatsAppAction } from '@/app/(admin)/_actions/whatsappActions'

export interface WhatsAppSettingsTabProps {
  formData: CampusSettingsFormData
  setFormData: React.Dispatch<React.SetStateAction<CampusSettingsFormData>>
  isEditMode: boolean
}

export const WhatsAppSettingsTab: React.FC<WhatsAppSettingsTabProps> = ({
  formData,
  setFormData,
  isEditMode,
}) => {
  const [showPassword, setShowPassword] = useState(false)
  const [testPhone, setTestPhone] = useState(formData.whatsappAdminAlertPhone || '+91 70305 08822')
  const [testMessage, setTestMessage] = useState(
    '🚀 Studio Incubator: Automated WhatsApp Gateway test message dispatched via GoWA multi-device server.'
  )
  const [isSendingTest, setIsSendingTest] = useState(false)
  const [testResult, setTestResult] = useState<{
    success: boolean
    message: string
    details?: unknown
  } | null>(null)

  const handleSendTest = async () => {
    if (!testPhone.trim() || !testMessage.trim()) return
    setIsSendingTest(true)
    setTestResult(null)

    try {
      const res = await sendTestWhatsAppAction({
        phone: testPhone.trim(),
        message: testMessage.trim(),
      })

      if (res.success) {
        setTestResult({
          success: true,
          message: `Dispatched successfully to ${res.whatsappId || testPhone}! (Status: ${res.status ?? 200})`,
          details: res.data,
        })
      } else {
        setTestResult({
          success: false,
          message: res.error || 'Failed to dispatch WhatsApp message.',
          details: res.data,
        })
      }
    } catch (err: unknown) {
      setTestResult({
        success: false,
        message: err instanceof Error ? err.message : 'Network error testing WhatsApp gateway.',
      })
    } finally {
      setIsSendingTest(false)
    }
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-150">
      {/* 1. Main Gateway Configuration Card */}
      <div className="bg-white rounded-2xl border border-[var(--line-2)] p-5 sm:p-6 shadow-2xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-[var(--line-2)] gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-600">
              <MessageSquare className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-bold text-[var(--ink)]">
                  WhatsApp Outbound Gateway (GoWA)
                </h2>
                <span className="font-mono text-2xs px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                  Self-Hosted Multi-Device
                </span>
              </div>
              <p className="text-xs text-[var(--fg-2)] mt-0.5">
                Automated notification and alert dispatch to candidates and admissions desk via GoWA API.
              </p>
            </div>
          </div>

          <label className="flex items-center gap-2 cursor-pointer self-start sm:self-center bg-[var(--canvas-subtle)] px-3 py-1.5 rounded-lg border border-[var(--line-2)]">
            <input
              type="checkbox"
              disabled={!isEditMode}
              checked={formData.whatsappEnabled}
              onChange={(e) => setFormData({ ...formData, whatsappEnabled: e.target.checked })}
              className="rounded border-[var(--line-2)] text-emerald-600 focus:ring-0 cursor-pointer"
            />
            <span className="text-xs font-semibold text-[var(--ink)]">
              {formData.whatsappEnabled ? 'Gateway Active (ON)' : 'Gateway Paused (OFF)'}
            </span>
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] font-semibold">
                GoWA Webhook Endpoint URL
              </label>
              <a
                href="https://gowa-docs.mintlify.site/"
                target="_blank"
                rel="noreferrer"
                className="text-2xs font-mono text-[var(--blue-link)] hover:underline flex items-center gap-1"
              >
                <span>GoWA Documentation</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <input
              type="url"
              disabled={!isEditMode}
              value={formData.whatsappWebhookUrl}
              onChange={(e) => setFormData({ ...formData, whatsappWebhookUrl: e.target.value })}
              placeholder="https://wa.qquench.com/send/message"
              className="w-full px-3.5 py-2.5 rounded-lg border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] font-mono focus:outline-none focus:border-[var(--yellow)] disabled:bg-[var(--canvas-subtle)]"
            />
            <p className="text-2xs text-[var(--dim)] mt-1.5">
              Target endpoint for sending text messages (typically <code>/send/message</code>).
            </p>
          </div>

          {/* Basic Auth Username */}
          <div>
            <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1.5 font-semibold">
              Gateway HTTP Basic Auth User
            </label>
            <input
              type="text"
              disabled={!isEditMode}
              value={formData.whatsappUsername}
              onChange={(e) => setFormData({ ...formData, whatsappUsername: e.target.value })}
              placeholder="qquench"
              className="w-full px-3.5 py-2 rounded-lg border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] font-mono focus:outline-none focus:border-[var(--yellow)] disabled:bg-[var(--canvas-subtle)]"
            />
          </div>

          {/* Basic Auth Password */}
          <div>
            <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1.5 font-semibold">
              Gateway HTTP Basic Auth Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                disabled={!isEditMode}
                value={formData.whatsappPassword || ''}
                onChange={(e) => setFormData({ ...formData, whatsappPassword: e.target.value })}
                placeholder="••••••••••••••••"
                className="w-full pl-3.5 pr-10 py-2 rounded-lg border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] font-mono focus:outline-none focus:border-[var(--yellow)] disabled:bg-[var(--canvas-subtle)]"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--dim)] hover:text-[var(--ink)] p-1 rounded"
              >
                {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Admissions Alert Routing Phone */}
      <div className="bg-white rounded-2xl border border-[var(--line-2)] p-5 sm:p-6 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-[var(--line-2)] gap-3">
          <div className="flex items-center gap-2">
            <BellRing className="w-4 h-4 text-[var(--ink)]" />
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-[var(--ink)]">
                  Admissions Desk WhatsApp Alert Routing
                </h3>
                <span className="text-3xs font-mono font-bold uppercase tracking-wider bg-amber-100 text-amber-900 border border-amber-300 px-1.5 py-0.5 rounded">
                  Master Switch
                </span>
              </div>
              <p className="text-xs text-[var(--fg-2)] mt-0.5">
                Global master switch controlling automated admissions alerts across all journey triggers and website forms.
              </p>
            </div>
          </div>

          <label className="flex items-center gap-2 cursor-pointer self-start sm:self-center bg-[var(--canvas-subtle)] px-3 py-1.5 rounded-lg border border-[var(--line-2)]">
            <input
              type="checkbox"
              disabled={!isEditMode}
              checked={formData.whatsappAdminAlertsEnabled}
              onChange={(e) =>
                setFormData({ ...formData, whatsappAdminAlertsEnabled: e.target.checked })
              }
              className="rounded border-[var(--line-2)] text-emerald-600 focus:ring-0 cursor-pointer"
            />
            <span className="text-xs font-semibold text-[var(--ink)]">
              {formData.whatsappAdminAlertsEnabled ? 'Master Alerts: Active (ON)' : 'Master Alerts: Paused (OFF)'}
            </span>
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
          <div>
            <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1.5 font-semibold">
              Admissions Alert Phone Number
            </label>
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <input
                  type="text"
                  disabled={!isEditMode || !formData.whatsappAdminAlertsEnabled}
                  value={formData.whatsappAdminAlertPhone}
                  onChange={(e) => setFormData({ ...formData, whatsappAdminAlertPhone: e.target.value })}
                  placeholder="+91 70305 08822"
                  className="w-full px-3.5 py-2 rounded-lg border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] font-mono focus:outline-none focus:border-[var(--yellow)] disabled:bg-[var(--canvas-subtle)]"
                />
              </div>
            </div>
            <p className="text-2xs text-[var(--dim)] mt-1.5">
              Receives automated operational alerts when enabled on journey triggers and website form submissions.
            </p>
          </div>

          <div className="bg-[var(--canvas-subtle)] p-3.5 rounded-xl border border-[var(--line-2)] text-2xs space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--ink)]">
              <Smartphone className="w-3.5 h-3.5 text-emerald-600" />
              <span>Standard Format & JID Resolution</span>
            </div>
            <p className="text-[var(--fg-2)] leading-relaxed">
              Target numbers are automatically normalized to 10-digit Indian mobile standard, prefixed with country code <code>91</code>, and resolved to WhatsApp JID:
            </p>
            <div className="font-mono bg-white px-2.5 py-1.5 rounded border border-[var(--line-2)] text-[var(--ink)]">
              +91 70305 08822 &rarr; 917030508822@s.whatsapp.net
            </div>
          </div>
        </div>
      </div>

      {/* 3. Live WhatsApp Dispatch Tester Card */}
      <div className="bg-white rounded-2xl border border-[var(--line-2)] p-5 sm:p-6 shadow-2xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[var(--line-2)]">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-500" />
            <h3 className="text-sm font-bold text-[var(--ink)]">Live WhatsApp Dispatch Tester</h3>
          </div>
          <span className="font-mono text-2xs px-2 py-0.5 rounded bg-[var(--canvas-subtle)] text-[var(--dim)] border border-[var(--line-2)]">
            Instant Test Socket
          </span>
        </div>

        {testResult && (
          <div
            className={`p-3.5 rounded-xl border text-xs flex items-start gap-2.5 ${
              testResult.success
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-red-50 border-red-200 text-red-900'
            }`}
          >
            {testResult.success ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            )}
            <div className="space-y-1">
              <div className="font-semibold">{testResult.message}</div>
              {testResult.details ? (
                <pre className="text-2xs font-mono bg-white/70 p-2 rounded border border-black/10 overflow-x-auto max-h-32">
                  {typeof testResult.details === 'string'
                    ? testResult.details
                    : JSON.stringify(testResult.details, null, 2)}
                </pre>
              ) : null}
            </div>
          </div>
        )}

        <div className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-1">
              <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1 font-semibold">
                Test Target Phone
              </label>
              <input
                type="text"
                value={testPhone}
                onChange={(e) => setTestPhone(e.target.value)}
                placeholder="+91 70305 08822"
                className="w-full px-3 py-2 rounded-lg border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] font-mono focus:outline-none focus:border-[var(--yellow)]"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1 font-semibold">
                Test Message Text
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={testMessage}
                  onChange={(e) => setTestMessage(e.target.value)}
                  placeholder="Type test message here..."
                  className="flex-1 px-3 py-2 rounded-lg border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)]"
                />
                <button
                  type="button"
                  onClick={handleSendTest}
                  disabled={isSendingTest || !testPhone.trim() || !testMessage.trim()}
                  className="px-4 py-2 rounded-lg text-xs font-bold text-[var(--ink)] bg-[var(--yellow)] hover:bg-[#fff952] border border-amber-300 transition-colors shadow-2xs cursor-pointer disabled:opacity-50 shrink-0 flex items-center gap-1.5"
                >
                  <Send className={`w-3.5 h-3.5 ${isSendingTest ? 'animate-spin' : ''}`} />
                  <span>{isSendingTest ? 'Sending...' : 'Send WhatsApp Test'}</span>
                </button>
              </div>
            </div>
          </div>

          <p className="text-2xs text-[var(--dim)]">
            Tests direct connection to <code>{formData.whatsappWebhookUrl || 'https://wa.qquench.com/send/message'}</code> using configured Basic Auth.
          </p>
        </div>
      </div>
    </div>
  )
}
