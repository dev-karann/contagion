'use client'

import React, { useState } from 'react'
import {
  Sparkles,
  Radio,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react'
import PixelArrow from '@/components/ui/PixelArrow'
import { CampusSettingsFormData } from '../types'

export interface ChatSettingsTabProps {
  formData: CampusSettingsFormData
  setFormData: React.Dispatch<React.SetStateAction<CampusSettingsFormData>>
  isEditMode: boolean
  isTestingChatWebhook: boolean
  chatWebhookTestResult: { success: boolean; message: string } | null
  onTestChatWebhook: () => void
}

export const ChatSettingsTab: React.FC<ChatSettingsTabProps> = ({
  formData,
  setFormData,
  isEditMode,
  isTestingChatWebhook,
  chatWebhookTestResult,
  onTestChatWebhook,
}) => {
  const [previewInput, setPreviewInput] = useState('')

  const getPillPrompt = (pill: string): string => {
    const trimmed = pill.trim()
    const lower = trimmed.toLowerCase()
    if (lower === 'the programme' || lower === 'programme') return 'Tell me about the 12-week Agentic AI UX programme'
    if (lower === 'fees' || lower === 'tuition') return 'How much is tuition and what scholarships are available?'
    if (lower === 'book a session' || lower === 'book session') return 'How can I book a free Saturday studio session in Pune?'
    if (lower === 'pune studio' || lower === 'studio' || lower === 'campus') return 'Where is the Pune studio located and what are the timings?'
    return trimmed
  }

  const quickPillList = formData.chatQuickPills
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean)

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-in fade-in duration-150">
      {/* Settings Column */}
      <div className="lg:col-span-7 space-y-6">
        <div className="bg-white rounded-2xl border border-[var(--line-2)] p-5 sm:p-6 shadow-2xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[var(--line-2)]">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[var(--ink)]" />
              <h2 className="text-sm font-bold text-[var(--ink)]">SIA Assistant Configuration</h2>
            </div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                disabled={!isEditMode}
                checked={formData.chatEnabled}
                onChange={(e) => setFormData({ ...formData, chatEnabled: e.target.checked })}
                className="rounded border-[var(--line-2)] text-[var(--ink)] focus:ring-0"
              />
              <span className="text-xs font-semibold text-[var(--ink)]">Enable Assistant</span>
            </label>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1.5 font-semibold">
                  Assistant Display Name
                </label>
                <input
                  type="text"
                  disabled={!isEditMode}
                  value={formData.chatAssistantName}
                  onChange={(e) => setFormData({ ...formData, chatAssistantName: e.target.value })}
                  placeholder="e.g. SIA"
                  className="w-full px-3.5 py-2 rounded-lg border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] disabled:bg-[var(--canvas-subtle)]"
                />
              </div>

              <div>
                <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1.5 font-semibold">
                  Status Subtitle
                </label>
                <input
                  type="text"
                  disabled={!isEditMode}
                  value={formData.chatSubtitle}
                  onChange={(e) => setFormData({ ...formData, chatSubtitle: e.target.value })}
                  placeholder="e.g. AI assistant"
                  className="w-full px-3.5 py-2 rounded-lg border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] disabled:bg-[var(--canvas-subtle)]"
                />
              </div>
            </div>

            <div>
              <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1.5 font-semibold">
                Welcome Greeting Message
              </label>
              <textarea
                rows={3}
                disabled={!isEditMode}
                value={formData.chatGreeting}
                onChange={(e) => setFormData({ ...formData, chatGreeting: e.target.value })}
                className="w-full px-3.5 py-2 rounded-lg border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] disabled:bg-[var(--canvas-subtle)]"
              />
            </div>

            <div>
              <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1.5 font-semibold">
                Quick Prompt Chips (Comma-separated)
              </label>
              <input
                type="text"
                disabled={!isEditMode}
                value={formData.chatQuickPills}
                onChange={(e) => setFormData({ ...formData, chatQuickPills: e.target.value })}
                placeholder="The programme, Fees, Book a session, Pune Studio"
                className="w-full px-3.5 py-2 rounded-lg border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] disabled:bg-[var(--canvas-subtle)]"
              />
              <span className="text-2xs text-[var(--dim)] mt-1 block">
                Rendered as clickable prompt chips in the chat widget. Clicking any chip populates that question directly into the chat input.
              </span>
            </div>

            <div>
              <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1.5 font-semibold">
                Predictive Actions (Comma-separated)
              </label>
              <input
                type="text"
                disabled={!isEditMode}
                value={formData.chatPredictiveActions || ''}
                onChange={(e) => setFormData({ ...formData, chatPredictiveActions: e.target.value })}
                placeholder="What is the eligibility?,How much is tuition?,When is next Saturday session?,How to apply?"
                className="w-full px-3.5 py-2 rounded-lg border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] disabled:bg-[var(--canvas-subtle)]"
              />
              <span className="text-2xs text-[var(--dim)] mt-1 block">
                Rendered as predictive contextual action chips and suggested follow-ups in the chat widget.
              </span>
            </div>
          </div>
        </div>

        {/* n8n AI Webhook Endpoint */}
        <div className="bg-white rounded-2xl border border-[var(--line-2)] p-5 sm:p-6 shadow-2xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[var(--line-2)]">
            <div className="flex items-center gap-2">
              <Radio className="w-4 h-4 text-[var(--ink)]" />
              <h2 className="text-sm font-bold text-[var(--ink)]">n8n AI Workflow Webhook</h2>
            </div>
            <button
              type="button"
              onClick={onTestChatWebhook}
              disabled={isTestingChatWebhook || !formData.chatWebhookUrl}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-[var(--ink)] bg-white border border-[var(--line-2)] hover:bg-slate-50 transition-colors shadow-2xs cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-[var(--ink)] ${isTestingChatWebhook ? 'animate-spin' : ''}`} />
              <span>{isTestingChatWebhook ? 'Verifying...' : 'Test AI Webhook'}</span>
            </button>
          </div>

          {chatWebhookTestResult && (
            <div
              className={`p-3 rounded-xl border text-xs font-medium flex items-center gap-2 ${
                chatWebhookTestResult.success
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-red-50 border-red-200 text-red-800'
              }`}
            >
              {chatWebhookTestResult.success ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
              )}
              <span>{chatWebhookTestResult.message}</span>
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1.5 font-semibold">
                Webhook Endpoint URL
              </label>
              <input
                type="url"
                disabled={!isEditMode}
                value={formData.chatWebhookUrl}
                onChange={(e) => setFormData({ ...formData, chatWebhookUrl: e.target.value })}
                placeholder="https://n8n.yourdomain.com/webhook/sia-assistant"
                className="w-full px-3.5 py-2 rounded-lg border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] font-mono focus:outline-none focus:border-[var(--yellow)] disabled:bg-[var(--canvas-subtle)]"
              />
              <span className="text-2xs text-[var(--dim)] mt-1 block">
                Messages typed by website visitors will be forwarded via POST request to this n8n AI agent webhook.
              </span>
            </div>

            <div>
              <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1.5 font-semibold">
                Webhook Bearer / Secret Token (Optional)
              </label>
              <input
                type="password"
                disabled={!isEditMode}
                value={formData.chatWebhookSecret}
                onChange={(e) => setFormData({ ...formData, chatWebhookSecret: e.target.value })}
                placeholder="Bearer token or secret header"
                className="w-full px-3.5 py-2 rounded-lg border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] font-mono focus:outline-none focus:border-[var(--yellow)] disabled:bg-[var(--canvas-subtle)]"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Live Preview Column */}
      <div className="lg:col-span-5 space-y-3">
        <div className="flex items-center justify-between">
          <span className="font-mono text-2xs uppercase tracking-wider text-[var(--fg-3)] font-semibold">
            Live Widget Preview
          </span>
          <span className="font-mono text-2xs text-[var(--dim)]">Client Render</span>
        </div>

        {/* SIA Floating Panel Shell matching frontend design exactly */}
        <div className="w-full max-w-[380px] mx-auto rounded-[24px] bg-white border border-[var(--line)] shadow-2xl overflow-hidden font-sans">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-[var(--line)] px-5 py-4 bg-slate-50">
            <span className="flex items-center gap-3">
              <span className="sia-orb flex-none" aria-hidden="true" />
              <span className="flex flex-col">
                <strong className="text-[15px] font-semibold text-ink leading-tight">
                  {formData.chatAssistantName || 'SIA'}
                </strong>
                <span className="font-mono text-[10.5px] text-fg-3 leading-tight mt-0.5">
                  {formData.chatSubtitle || 'AI assistant'}
                </span>
              </span>
            </span>
            <span
              className="grid h-9 w-9 place-items-center rounded-full hover:bg-black/5 transition-colors text-ink cursor-default"
              aria-hidden="true"
            >
              <svg width="14" height="14" viewBox="0 0 14 14">
                <path
                  d="M3 3l8 8M11 3l-8 8"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </div>

          {/* Conversation Thread */}
          <div className="flex flex-col gap-3 px-5 pt-4 pb-2 max-h-[380px] overflow-y-auto bg-white">
            <div className="flex flex-col items-start">
              <div className="max-w-[88%] rounded-2xl rounded-tl-xs px-4 py-3 text-[13.5px] leading-relaxed shadow-2xs whitespace-pre-wrap bg-canvas text-ink border border-[var(--line-2)]">
                {formData.chatGreeting || "Hi, I'm SIA — Studio Incubator's AI assistant. Ask me anything about the 12-week Agentic AI UX programme, our live Pune studio, tuition fees, or booking a free session!"}
              </div>
              <span className="font-mono text-3xs text-[var(--dim)] mt-1 px-1">
                01:00 PM
              </span>
            </div>

            {/* Quick Prompt Chips */}
            {quickPillList.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {quickPillList.map((pill, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setPreviewInput(getPillPrompt(pill))}
                    className="chip !h-7 !text-[10px] uppercase font-mono tracking-wider hover:border-ink hover:text-ink transition-colors cursor-pointer bg-white"
                    title={`Click to fill: "${pill}"`}
                  >
                    {pill}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Message Input Bar */}
          <div className="flex items-center gap-2 border-t border-[var(--line)] py-2.5 px-3 bg-white">
            <input
              type="text"
              value={previewInput}
              onChange={(e) => setPreviewInput(e.target.value)}
              placeholder="Type your question…"
              className="min-h-[44px] flex-1 rounded-full border border-[var(--line-2)] bg-white px-4 text-[14px] text-ink outline-none placeholder:text-[var(--dim)] focus:border-[var(--yellow)] transition-colors"
            />
            <button
              type="button"
              onClick={() => {
                if (previewInput) {
                  setPreviewInput('')
                }
              }}
              title={previewInput ? 'Click to clear input' : 'Send message preview'}
              className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-full bg-[var(--yellow)] hover:bg-[#fff952] text-[var(--ink)] flex items-center justify-center p-0 m-0 border border-[var(--ink)]/10 shadow-xs shrink-0 cursor-pointer active:scale-95 transition-all"
              aria-label="Send message preview"
            >
              <PixelArrow sizeVariant="sm" variant="dark" size={13} className="m-0" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
