'use client'

import React from 'react'
import {
  Radio,
  Send,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react'
import { CampusSettingsFormData } from '../types'

export interface WebhooksSettingsTabProps {
  formData: CampusSettingsFormData
  setFormData: React.Dispatch<React.SetStateAction<CampusSettingsFormData>>
  isEditMode: boolean
  isTestingWebhook: boolean
  webhookTestResult: { success: boolean; message: string } | null
  onTestWebhook: () => void
}

export const WebhooksSettingsTab: React.FC<WebhooksSettingsTabProps> = ({
  formData,
  setFormData,
  isEditMode,
  isTestingWebhook,
  webhookTestResult,
  onTestWebhook,
}) => {
  return (
    <div className="space-y-6 animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl border border-[var(--line-2)] p-5 sm:p-6 shadow-2xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[var(--line-2)]">
          <div className="flex items-center gap-2">
            <Radio className="w-4 h-4 text-[var(--ink)]" />
            <h2 className="text-sm font-bold text-[var(--ink)]">Outbound Webhooks Delivery</h2>
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              disabled={!isEditMode}
              checked={formData.webhookEnabled}
              onChange={(e) => setFormData({ ...formData, webhookEnabled: e.target.checked })}
              className="rounded border-[var(--line-2)] text-[var(--ink)] focus:ring-0"
            />
            <span className="text-xs font-semibold text-[var(--ink)]">Enable Webhook</span>
          </label>
        </div>

        {webhookTestResult && (
          <div
            className={`p-3 rounded-xl border text-xs font-medium flex items-center gap-2 ${
              webhookTestResult.success
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-red-50 border-red-200 text-red-800'
            }`}
          >
            {webhookTestResult.success ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
            )}
            <span>{webhookTestResult.message}</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1.5 font-semibold">
              Webhook Target URL
            </label>
            <div className="flex gap-2">
              <input
                type="url"
                disabled={!isEditMode}
                value={formData.webhookUrl}
                onChange={(e) => setFormData({ ...formData, webhookUrl: e.target.value })}
                placeholder="https://n8n.yourdomain.com/webhook/studio-leads"
                className="flex-1 px-3.5 py-2 rounded-lg border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] font-mono focus:outline-none focus:border-[var(--yellow)] disabled:bg-[var(--canvas-subtle)]"
              />
              <button
                type="button"
                onClick={onTestWebhook}
                disabled={isTestingWebhook || !formData.webhookUrl}
                className="px-3.5 py-2 rounded-lg text-xs font-semibold text-[var(--ink)] bg-white border border-[var(--line-2)] hover:bg-slate-50 transition-colors shadow-2xs cursor-pointer disabled:opacity-50 shrink-0 flex items-center gap-1.5"
              >
                <Send className={`w-3.5 h-3.5 ${isTestingWebhook ? 'animate-spin' : ''}`} />
                <span>{isTestingWebhook ? 'Sending...' : 'Test Ping'}</span>
              </button>
            </div>
          </div>

          <div>
            <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1.5 font-semibold">
              Secret Signing Key
            </label>
            <input
              type="password"
              disabled={!isEditMode}
              value={formData.webhookSecret}
              onChange={(e) => setFormData({ ...formData, webhookSecret: e.target.value })}
              placeholder="Sent in X-Webhook-Secret header"
              className="w-full px-3.5 py-2 rounded-lg border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] font-mono focus:outline-none focus:border-[var(--yellow)] disabled:bg-[var(--canvas-subtle)]"
            />
          </div>

          <div>
            <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1.5 font-semibold">
              Active Event Triggers
            </label>
            <div className="p-2.5 rounded-lg border border-[var(--line-2)] bg-[var(--canvas-subtle)] text-2xs font-mono text-[var(--ink)]">
              submission.created · session.booked · application.received
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
