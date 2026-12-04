'use client'

import React, { useState, useMemo, useRef } from 'react'
import { Mail, Bell } from 'lucide-react'
import { CustomSelect } from '@/components/ui/form/CustomSelect'
import {
  CLIENT_EMAIL_PRESETS,
  ADMIN_EMAIL_PRESETS,
} from '@/lib/emailPresets'
import { PROGRAMME_VARIABLES } from '@/lib/globalVariables'
import { StaffRecipientSelector, AdminUserOption } from '@/components/admin/StaffRecipientSelector'
import { EmailEditorWithPreview } from '@/components/admin/email/EmailEditorWithPreview'
import {
  DynamicVariablesModal,
  DynamicVariablesButton,
  DynamicVariableItem,
} from '@/components/admin/email/DynamicVariablesModal'
import { HIDDEN_ATTRIBUTION_TAGS } from './FormEmailVariablesPalette'

interface EmailsTabProps {
  name: string
  submissionTags: string[]
  studioTagsList: { tag: string; label: string; hint?: string }[]
  copiedTag: string | null
  handleCopyTag: (tag: string) => void
  clientEnabled: boolean
  setClientEnabled: (val: boolean) => void
  clientSubject: string
  setClientSubject: (val: string) => void
  clientBody: string
  setClientBody: React.Dispatch<React.SetStateAction<string>>
  adminEnabled: boolean
  setAdminEnabled: (val: boolean) => void
  adminSubject: string
  setAdminSubject: (val: string) => void
  adminBody: string
  setAdminBody: React.Dispatch<React.SetStateAction<string>>
  adminRecipients: string
  setAdminRecipients: (val: string) => void
  defaultSupportEmail: string
  adminUsersList: AdminUserOption[]
  showToast: (msg: string) => void
}

export function EmailsTab({
  name,
  submissionTags,
  studioTagsList,
  copiedTag,
  handleCopyTag,
  clientEnabled,
  setClientEnabled,
  clientSubject,
  setClientSubject,
  clientBody,
  setClientBody,
  adminEnabled,
  setAdminEnabled,
  adminSubject,
  setAdminSubject,
  adminBody,
  setAdminBody,
  adminRecipients,
  setAdminRecipients,
  defaultSupportEmail,
  adminUsersList,
  showToast,
}: EmailsTabProps) {
  const [emailSubTab, setEmailSubTab] = useState<'client' | 'admin'>('client')
  const [isVariablesModalOpen, setIsVariablesModalOpen] = useState(false)
  const clientInsertRef = useRef<((snippet: string) => void) | null>(null)
  const adminInsertRef = useRef<((snippet: string) => void) | null>(null)

  // Memoized consolidated variables catalog for the modal
  const formVariables: DynamicVariableItem[] = useMemo(() => {
    const list: DynamicVariableItem[] = []

    // 1. Form Submission Fields
    for (const tag of submissionTags) {
      const cleanKey = tag.replace(/[{}\s]/g, '')
      list.push({
        tag,
        key: cleanKey,
        label: cleanKey,
        desc: 'Captured directly from visitor input fields or chosen chips',
        category: 'form',
      })
    }

    // 2. Hidden Tracking & Attribution (UTMs, Click IDs, Referrer)
    for (const item of HIDDEN_ATTRIBUTION_TAGS) {
      list.push({
        tag: item.tag,
        key: item.tag.replace(/[{}\s]/g, ''),
        label: item.label,
        desc: item.desc,
        category: 'tracking',
      })
    }

    // 3. Programme & Schedule (Cohort dates, syllabus URLs, booking links, tuition fees)
    for (const item of PROGRAMME_VARIABLES) {
      list.push({
        tag: item.tag,
        key: item.key,
        label: item.desc.split('(')[0].trim(),
        desc: item.desc,
        sample: item.sample,
        category: 'programme',
      })
    }

    // 4. Studio Settings (Campus Desk, WhatsApp, Hours, Address)
    for (const item of studioTagsList) {
      list.push({
        tag: item.tag,
        key: item.tag.replace(/[{}\s]/g, ''),
        label: item.label,
        hint: item.hint,
        sample: item.hint,
        desc: `${item.label} (live from Admin Settings)`,
        category: 'studio',
      })
    }

    return list
  }, [submissionTags, studioTagsList])

  return (
    <div className="space-y-5">
      {/* Sub-tab Switcher: Client vs Admin Template */}
      <div className="flex items-center p-1 rounded-xl bg-slate-100 border border-[var(--line-2)] max-w-md">
        <button
          type="button"
          onClick={() => setEmailSubTab('client')}
          className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center justify-center gap-2 ${
            emailSubTab === 'client'
              ? 'bg-white text-[var(--ink)] shadow-2xs'
              : 'text-[var(--fg-2)] hover:text-[var(--ink)]'
          }`}
        >
          <Mail className="w-3.5 h-3.5 text-emerald-600" />
          <span>Client Auto-Responder</span>
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              clientEnabled ? 'bg-emerald-500' : 'bg-slate-300'
            }`}
          />
        </button>

        <button
          type="button"
          onClick={() => setEmailSubTab('admin')}
          className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center justify-center gap-2 ${
            emailSubTab === 'admin'
              ? 'bg-white text-[var(--ink)] shadow-2xs'
              : 'text-[var(--fg-2)] hover:text-[var(--ink)]'
          }`}
        >
          <Bell className="w-3.5 h-3.5 text-blue-600" />
          <span>Admin Alert Template</span>
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              adminEnabled ? 'bg-blue-500' : 'bg-slate-300'
            }`}
          />
        </button>
      </div>

      {/* ======================================================== */}
      {/* UNIFIED SINGLE CARD FOR EMAIL TEMPLATE                   */}
      {/* ======================================================== */}
      <div className="rounded-2xl bg-white border border-[var(--line-2)] shadow-2xs overflow-hidden">
        {/* 3-COLUMN CARD HEADER */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 p-4 sm:p-5 bg-slate-50/70 border-b border-[var(--line-2)] items-center">
          {/* 1. Auto-Confirmation Toggle Strip */}
          <div className="md:col-span-5 flex items-center justify-between gap-3 bg-white p-2.5 rounded-xl border border-[var(--line-2)] shadow-2xs">
            <div className="min-w-0 pr-1">
              <div className="flex items-center gap-1.5 flex-wrap">
                <h3 className="font-bold text-xs sm:text-sm text-[var(--ink)] truncate">
                  {emailSubTab === 'client' ? 'Client Auto-Confirmation Email' : 'Internal Staff Notification Alert'}
                </h3>
                <span
                  className={`text-[9.5px] font-mono px-1.5 py-0.2 rounded-full font-bold ${
                    (emailSubTab === 'client' ? clientEnabled : adminEnabled)
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-slate-200 text-slate-600'
                  }`}
                >
                  {(emailSubTab === 'client' ? clientEnabled : adminEnabled) ? 'Active' : 'Off'}
                </span>
              </div>
              <p className="text-[11px] text-[var(--fg-2)] truncate mt-0.5">
                {emailSubTab === 'client'
                  ? 'Dispatched automatically to visitor upon form submit.'
                  : 'Sent to staff/mentors when new lead is captured.'}
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer shrink-0">
              <input
                type="checkbox"
                checked={emailSubTab === 'client' ? clientEnabled : adminEnabled}
                onChange={(e) => {
                  if (emailSubTab === 'client') {
                    setClientEnabled(e.target.checked)
                  } else {
                    setAdminEnabled(e.target.checked)
                  }
                }}
                className="sr-only peer"
              />
              <div
                className={`w-10 h-5 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all ${
                  emailSubTab === 'client' ? 'peer-checked:bg-emerald-600' : 'peer-checked:bg-blue-600'
                }`}
              ></div>
            </label>
          </div>

          {/* 2. Load Pre-Built Template (Custom Select) */}
          <div className="md:col-span-7 flex items-center w-full bg-white p-2.5 rounded-xl border border-[var(--line-2)] shadow-2xs">
            <CustomSelect
              value=""
              placeholder="Load pre-built template..."
              options={(emailSubTab === 'client' ? CLIENT_EMAIL_PRESETS : ADMIN_EMAIL_PRESETS).map((p) => ({
                value: p.id,
                label: p.title,
                description: p.description,
                badge: p.id === 'client_alumni_open_studio' ? 'Rich HTML' : undefined,
              }))}
              onChange={(val) => {
                const presets = emailSubTab === 'client' ? CLIENT_EMAIL_PRESETS : ADMIN_EMAIL_PRESETS
                const preset = presets.find((p) => p.id === val)
                if (preset) {
                  if (emailSubTab === 'client') {
                    setClientSubject(preset.subject)
                    setClientBody(preset.body)
                  } else {
                    setAdminSubject(preset.subject)
                    setAdminBody(preset.body)
                  }
                  showToast(`Loaded template: "${preset.title}"`)
                }
              }}
              sizeVariant="sm"
              className="w-full"
            />
          </div>
        </div>

        {/* CARD BODY: CLIENT SUB-TAB */}
        {emailSubTab === 'client' && (
          <div className="p-5 sm:p-6 space-y-5">
            {!clientEnabled && (
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-center justify-between">
                <span>⚠️ Client auto-confirmation email is currently toggled <strong>OFF</strong>. Visitors will not receive an email upon form submission.</span>
                <button
                  type="button"
                  onClick={() => setClientEnabled(true)}
                  className="px-2.5 py-1 rounded-lg bg-amber-200 hover:bg-amber-300 font-semibold text-amber-950 text-[11px] cursor-pointer shrink-0 ml-3"
                >
                  Turn On
                </button>
              </div>
            )}

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="font-semibold text-[var(--ink)] block text-xs">
                  Email Subject Line
                </label>
                <DynamicVariablesButton
                  onClick={() => setIsVariablesModalOpen(true)}
                  count={formVariables.length}
                />
              </div>
              <input
                type="text"
                value={clientSubject}
                onChange={(e) => setClientSubject(e.target.value)}
                className="w-full h-10 px-3.5 rounded-xl border border-[var(--line-2)] text-xs text-[var(--ink)] focus:border-[var(--yellow)] outline-none shadow-2xs"
                placeholder="We received your message, {{name}}"
              />
            </div>

            {/* Unified Email Editor with Images Detector & Live Preview */}
            <EmailEditorWithPreview
              htmlContent={clientBody}
              onChangeHtml={setClientBody}
              subject={clientSubject}
              recipientName="Aarav Sharma"
              recipientEmail="aarav@example.com"
              allowedVariables={submissionTags}
              sampleOverrides={{
                name: 'Aarav Sharma',
                first_name: 'Aarav',
                firstName: 'Aarav',
                last_name: 'Sharma',
                lastName: 'Sharma',
                email: 'aarav@example.com',
                phone: '+91 98230 12345',
                mobile: '+91 98230 12345',
                background: 'UX and UI designer',
                topic: 'AI Programme Admissions',
                message: 'I would like to understand the weekend studio timings and portfolio requirements.',
                replyMethod: 'Email',
                reply_method: 'Email',
                submitted_at: '23 Nov 2026, 05:00 PM',
                submittedAt: '23 Nov 2026, 05:00 PM',
                subject: clientSubject || 'Contact Form Inquiry',
                form_name: name || 'Website Contact Form',
              }}
              folderSlug="email-assets"
              onNotify={(_type, msg) => showToast(msg)}
              onOpenVariables={() => setIsVariablesModalOpen(true)}
              variableCount={formVariables.length}
              onRegisterInsertSnippet={(fn) => {
                clientInsertRef.current = fn
              }}
            />
          </div>
        )}

        {/* CARD BODY: ADMIN SUB-TAB */}
        {emailSubTab === 'admin' && (
          <div className="p-5 sm:p-6 space-y-5">
            {!adminEnabled && (
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-center justify-between">
                <span>⚠️ Internal staff notification alert is currently toggled <strong>OFF</strong>. Mentors and admissions will not receive an email alert upon new submissions.</span>
                <button
                  type="button"
                  onClick={() => setAdminEnabled(true)}
                  className="px-2.5 py-1 rounded-lg bg-amber-200 hover:bg-amber-300 font-semibold text-amber-950 text-[11px] cursor-pointer shrink-0 ml-3"
                >
                  Turn On
                </button>
              </div>
            )}

            <StaffRecipientSelector
              value={adminRecipients}
              onChange={setAdminRecipients}
              defaultSupportEmail={defaultSupportEmail}
              adminUsersList={adminUsersList}
            />

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="font-semibold text-[var(--ink)] block text-xs">
                  Alert Subject Line
                </label>
                <DynamicVariablesButton
                  onClick={() => setIsVariablesModalOpen(true)}
                  count={formVariables.length}
                />
              </div>
              <input
                type="text"
                value={adminSubject}
                onChange={(e) => setAdminSubject(e.target.value)}
                className="w-full h-10 px-3.5 rounded-xl border border-[var(--line-2)] text-xs text-[var(--ink)] focus:border-[var(--yellow)] outline-none shadow-2xs"
                placeholder="[New Lead] {{name}} - {{form_name}}"
              />
            </div>

            <EmailEditorWithPreview
              htmlContent={adminBody}
              onChangeHtml={setAdminBody}
              subject={adminSubject}
              recipientName="Admissions Team"
              recipientEmail="hello@studioincubator.com"
              senderLine="Studio Incubator Gateway <system@studioincubator.com>"
              allowedVariables={submissionTags}
              sampleOverrides={{
                name: 'Aarav Sharma',
                first_name: 'Aarav',
                firstName: 'Aarav',
                last_name: 'Sharma',
                lastName: 'Sharma',
                email: 'aarav@example.com',
                phone: '+91 98230 12345',
                mobile: '+91 98230 12345',
                background: 'UX and UI designer',
                topic: 'AI Programme Admissions',
                message: 'I would like to understand the weekend studio timings and portfolio requirements.',
                replyMethod: 'Email',
                reply_method: 'Email',
                submitted_at: '23 Nov 2026, 05:00 PM',
                submittedAt: '23 Nov 2026, 05:00 PM',
                subject: adminSubject || 'New Contact Form Submission',
                form_name: name || 'Website Contact Form',
              }}
              folderSlug="email-assets"
              onNotify={(_type, msg) => showToast(msg)}
              onOpenVariables={() => setIsVariablesModalOpen(true)}
              variableCount={formVariables.length}
              onRegisterInsertSnippet={(fn) => {
                adminInsertRef.current = fn
              }}
            />
          </div>
        )}
      </div>

      {/* Dynamic Variables Catalog Modal */}
      <DynamicVariablesModal
        isOpen={isVariablesModalOpen}
        onClose={() => setIsVariablesModalOpen(false)}
        title="Website Form Dynamic Variables"
        subtitle="Variables captured from form submission, campaign attribution UTMs, and live studio settings."
        variables={formVariables}
        categories={[
          { id: 'form', label: 'Form Fields', color: 'blue' },
          { id: 'programme', label: 'Programme & Schedule', color: 'purple' },
          { id: 'studio', label: 'Studio Info', color: 'emerald' },
          { id: 'tracking', label: 'Hidden Tracking', color: 'amber' },
        ]}
        copiedTag={copiedTag}
        onCopyTag={handleCopyTag}
        onInsertTag={(tag) => {
          if (emailSubTab === 'client') {
            if (clientInsertRef.current) {
              clientInsertRef.current(tag)
            } else {
              setClientBody((prev) => prev + tag)
            }
          } else {
            if (adminInsertRef.current) {
              adminInsertRef.current(tag)
            } else {
              setAdminBody((prev) => prev + tag)
            }
          }
          setIsVariablesModalOpen(false)
          showToast(`Inserted ${tag} at cursor`)
        }}
      />
    </div>
  )
}
