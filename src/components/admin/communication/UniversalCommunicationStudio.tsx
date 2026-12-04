'use client'

import React, { useState, useRef } from 'react'
import {
  Mail,
  MessageSquare,
  Sparkles,
  Users,
  ShieldAlert,
  GraduationCap,
  Building2,
  BookmarkPlus,
  Send,
} from 'lucide-react'
import {
  UniversalCommunicationStudioProps,
  CommunicationChannel,
  CommunicationRecipient,
} from './types'
import { EmailEditorWithPreview } from '@/components/admin/email/EmailEditorWithPreview'
import { UniversalWhatsAppEditor } from './UniversalWhatsAppEditor'
import {
  DynamicVariablesModal,
  DynamicVariablesButton,
} from '@/components/admin/email/DynamicVariablesModal'
import {
  buildDefaultAdminAlertHtml,
  buildDefaultAdminAlertWhatsApp,
  buildDefaultAdminAlertSubject,
} from '@/lib/constants/defaultJourneyTriggers'

export function UniversalCommunicationStudio({
  data,
  onChange,
  variables,
  variableCategories,
  triggerKey,
  allowedCustomTags,
  sampleOverrides = {},
  folderSlug = 'email-assets',
  defaultCandidateEmail = 'sameer.joshi@example.com',
  defaultCandidateName = 'Sameer Joshi',
  whatsappAdminAlertsEnabled = true,
  defaultAdminPhone = '+91 70305 08822',
  defaultAdminEmail = 'hello@studioincubator.com',
  onNotify,
  topRightActions,
  eventTimingDescription,
  templateSelector,
  layout = 'stacked',
  className = '',
}: UniversalCommunicationStudioProps) {
  // Channel Tab: Email vs WhatsApp
  const [activeChannel, setActiveChannel] = useState<CommunicationChannel>('email')
  // Recipient Sub-Tab: Candidate vs Admin
  const [activeRecipient, setActiveRecipient] = useState<CommunicationRecipient>('candidate')

  // Variables modal state
  const [isVariablesModalOpen, setIsVariablesModalOpen] = useState(false)

  // Cursor snippet inserter refs
  const emailCandidateInsertRef = useRef<((snippet: string) => void) | null>(null)
  const emailAdminInsertRef = useRef<((snippet: string) => void) | null>(null)
  const waCandidateInsertRef = useRef<((snippet: string) => void) | null>(null)
  const waAdminInsertRef = useRef<((snippet: string) => void) | null>(null)

  const handleInsertTagAtCursor = (tag: string) => {
    if (activeChannel === 'email') {
      if (activeRecipient === 'candidate' && emailCandidateInsertRef.current) {
        emailCandidateInsertRef.current(tag)
      } else if (activeRecipient === 'admin' && emailAdminInsertRef.current) {
        emailAdminInsertRef.current(tag)
      }
    } else {
      if (activeRecipient === 'candidate' && waCandidateInsertRef.current) {
        waCandidateInsertRef.current(tag)
      } else if (activeRecipient === 'admin' && waAdminInsertRef.current) {
        waAdminInsertRef.current(tag)
      }
    }
    setIsVariablesModalOpen(false)
    onNotify?.('info', `Inserted ${tag}`)
  }

  // Activity indicators for tabs
  const hasActiveEmail = data.sendToCandidate || data.sendToAdmin
  const hasActiveWhatsapp = data.sendWhatsappCandidate || data.sendWhatsappAdmin

  // Active channel & recipient visual workspace
  const renderActiveStudio = () => {
    if (activeChannel === 'email') {
      return (
        <div className="space-y-3">
          {activeRecipient === 'candidate' ? (
            /* Candidate Email Studio */
            <div className="space-y-3">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] font-semibold">
                    Candidate Email Subject Line
                  </label>
                  <DynamicVariablesButton
                    onClick={() => setIsVariablesModalOpen(true)}
                    count={variables.length}
                  />
                </div>
                <input
                  type="text"
                  value={data.candidateSubject}
                  onChange={(e) => onChange({ candidateSubject: e.target.value })}
                  placeholder="Welcome to Studio Incubator, {{first_name}}"
                  className="w-full text-xs font-medium bg-white border border-[var(--line-2)] rounded-xl px-3.5 py-2.5 text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] shadow-2xs"
                />
              </div>

              <EmailEditorWithPreview
                htmlContent={data.candidateHtml}
                onChangeHtml={(newHtml) => onChange({ candidateHtml: newHtml })}
                subject={data.candidateSubject}
                triggerKey={triggerKey}
                allowedVariables={allowedCustomTags}
                folderSlug={folderSlug}
                recipientName={data.candidateRecipientName || defaultCandidateName}
                recipientEmail={data.candidateRecipientEmail || defaultCandidateEmail}
                sampleOverrides={sampleOverrides}
                onNotify={(type, msg) => onNotify?.(type === 'error' ? 'error' : 'success', msg)}
                onOpenVariables={() => setIsVariablesModalOpen(true)}
                variableCount={variables.length}
                onRegisterInsertSnippet={(fn) => {
                  emailCandidateInsertRef.current = fn
                }}
              />
            </div>
          ) : (
            /* Admissions Alert Email Studio */
            <div className="space-y-3">
              <div>
                <div className="flex items-center justify-between mb-1.5 flex-wrap gap-2">
                  <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] font-semibold">
                    Staff Alert Subject Line
                  </label>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const defaultName = triggerKey ? triggerKey.replace(/[_-]/g, ' ') : 'Admissions Alert'
                        const defHtml = buildDefaultAdminAlertHtml(defaultName)
                        const defSubj = buildDefaultAdminAlertSubject(defaultName)
                        onChange({
                          adminHtml: defHtml,
                          ...(!data.adminSubject?.trim() && { adminSubject: defSubj }),
                        })
                        onNotify?.('success', 'Standard admissions alert template loaded')
                      }}
                      className="px-2.5 py-1 text-2xs font-mono font-bold bg-[var(--canvas-subtle)] hover:bg-slate-200 text-[var(--ink)] border border-[var(--line-2)] rounded-lg flex items-center gap-1 cursor-pointer transition-colors"
                      title="Load or reset to standard admissions staff alert HTML template"
                    >
                      <Sparkles className="w-3 h-3 text-amber-500" />
                      <span>Standard Staff Template</span>
                    </button>
                    <DynamicVariablesButton
                      onClick={() => setIsVariablesModalOpen(true)}
                      count={variables.length}
                    />
                  </div>
                </div>
                <input
                  type="text"
                  value={data.adminSubject}
                  onChange={(e) => onChange({ adminSubject: e.target.value })}
                  placeholder="[New Event Alert] {{name}} - Studio Incubator"
                  className="w-full text-xs font-medium bg-white border border-[var(--line-2)] rounded-xl px-3.5 py-2.5 text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] shadow-2xs"
                />
              </div>

              <EmailEditorWithPreview
                htmlContent={
                  data.adminHtml ||
                  buildDefaultAdminAlertHtml(triggerKey ? triggerKey.replace(/[_-]/g, ' ') : 'Admissions Alert')
                }
                onChangeHtml={(newHtml) => onChange({ adminHtml: newHtml })}
                subject={data.adminSubject}
                triggerKey={triggerKey}
                allowedVariables={allowedCustomTags}
                folderSlug={folderSlug}
                recipientName="Admissions Operations Desk"
                recipientEmail={data.adminRecipients || defaultAdminEmail}
                sampleOverrides={sampleOverrides}
                onNotify={(type, msg) => onNotify?.(type === 'error' ? 'error' : 'success', msg)}
                onOpenVariables={() => setIsVariablesModalOpen(true)}
                variableCount={variables.length}
                onRegisterInsertSnippet={(fn) => {
                  emailAdminInsertRef.current = fn
                }}
              />
            </div>
          )}
        </div>
      )
    }

    /* WhatsApp Channel Studio */
    return (
      <div className="space-y-3">
        {activeRecipient === 'candidate' ? (
          <UniversalWhatsAppEditor
            content={data.candidateWhatsappMessage}
            onChange={(newMsg) => onChange({ candidateWhatsappMessage: newMsg })}
            imageUrl={data.candidateWhatsappImageUrl}
            onChangeImageUrl={(url) => onChange({ candidateWhatsappImageUrl: url })}
            recipientType="candidate"
            previewHeaderTitle="Studio Incubator"
            previewHeaderSubtitle="Official Account · Candidate Confirmation"
            onOpenVariables={() => setIsVariablesModalOpen(true)}
            variableCount={variables.length}
            sampleOverrides={sampleOverrides}
            onNotify={onNotify}
            onRegisterInsertSnippet={(fn) => {
              waCandidateInsertRef.current = fn
            }}
          />
        ) : (
          <UniversalWhatsAppEditor
            content={
              data.adminWhatsappMessage ||
              buildDefaultAdminAlertWhatsApp(triggerKey ? triggerKey.replace(/[_-]/g, ' ') : 'Admissions Alert')
            }
            onChange={(newMsg) => onChange({ adminWhatsappMessage: newMsg })}
            imageUrl={data.adminWhatsappImageUrl}
            onChangeImageUrl={(url) => onChange({ adminWhatsappImageUrl: url })}
            recipientType="admin"
            previewHeaderTitle="SI Admissions Desk"
            previewHeaderSubtitle={`Staff Lead Notification · Target: ${data.adminWhatsappPhone || defaultAdminPhone}`}
            onOpenVariables={() => setIsVariablesModalOpen(true)}
            variableCount={variables.length}
            sampleOverrides={sampleOverrides}
            onNotify={onNotify}
            onRegisterInsertSnippet={(fn) => {
              waAdminInsertRef.current = fn
            }}
          />
        )}
      </div>
    )
  }

  return (
    <div className={`space-y-4 font-sans ${className}`}>
      {layout === 'two_column' ? (
        /* ======================================================== */
        /* TWO-COLUMN STUDIO GRID (Sidebar Details + Editor Canvas) */
        /* ======================================================== */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* LEFT COLUMN: Controls, Matrix & Channel Selectors */}
          <div className="lg:col-span-4 space-y-4">
            {/* 1. Optional Template / Scope Selector */}
            {templateSelector && (
              <div>{templateSelector}</div>
            )}

            {/* 2. Optional Trigger Schedule & Timing Card */}
            {eventTimingDescription && (
              <div className="p-4 rounded-xl bg-slate-50/80 border border-[var(--line-2)] shadow-2xs space-y-2">
                <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] font-semibold">
                  Trigger Schedule &amp; Timing
                </label>
                <div className="p-2.5 rounded-lg bg-white border border-[var(--line-2)] text-xs text-[var(--ink)] flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
                  <span className="text-[11.5px] leading-tight">{eventTimingDescription}</span>
                </div>
              </div>
            )}

            {/* 3. Outbound Dispatch Matrix */}
            <div className="p-4 rounded-xl bg-slate-50/70 border border-[var(--line-2)] space-y-3">
              <span className="block text-2xs font-mono font-semibold uppercase tracking-wider text-[var(--fg-3)]">
                Dispatch Matrix
              </span>

              <div className="space-y-2.5">
                <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-[var(--ink)]">
                  <input
                    type="checkbox"
                    checked={data.sendToCandidate}
                    onChange={(e) => onChange({ sendToCandidate: e.target.checked })}
                    className="rounded border-[var(--line-2)] text-[var(--ink)] focus:ring-[var(--yellow)] cursor-pointer"
                  />
                  <span>Send to Candidate ({`{{email}}`})</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-[var(--ink)]">
                  <input
                    type="checkbox"
                    checked={data.sendToAdmin}
                    onChange={(e) => onChange({ sendToAdmin: e.target.checked })}
                    className="rounded border-[var(--line-2)] text-[var(--ink)] focus:ring-[var(--yellow)] cursor-pointer"
                  />
                  <span>Alert Admissions Desk (Email)</span>
                </label>

                <div className="h-px w-full bg-[var(--line-2)]" />

                <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-[var(--ink)]">
                  <input
                    type="checkbox"
                    checked={data.sendWhatsappCandidate}
                    onChange={(e) => onChange({ sendWhatsappCandidate: e.target.checked })}
                    className="rounded border-[var(--line-2)] text-emerald-600 focus:ring-0 cursor-pointer"
                  />
                  <span className="flex items-center gap-1.5">
                    <span className="px-1.5 py-0.5 rounded text-2xs font-mono font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      WA
                    </span>
                    <span>Send WhatsApp to Candidate ({`{{phone}}`})</span>
                  </span>
                </label>

                <label
                  className={`flex items-center gap-2 text-xs font-semibold ${
                    whatsappAdminAlertsEnabled === false
                      ? 'opacity-60 cursor-not-allowed text-[var(--fg-3)]'
                      : 'cursor-pointer text-[var(--ink)]'
                  }`}
                  title={
                    whatsappAdminAlertsEnabled === false
                      ? 'Admissions Desk WhatsApp alerts are disabled in Settings. Enable master toggle under Settings > WhatsApp.'
                      : undefined
                  }
                >
                  <input
                    type="checkbox"
                    disabled={whatsappAdminAlertsEnabled === false}
                    checked={whatsappAdminAlertsEnabled === false ? false : data.sendWhatsappAdmin}
                    onChange={(e) => onChange({ sendWhatsappAdmin: e.target.checked })}
                    className="rounded border-[var(--line-2)] text-emerald-600 focus:ring-0 cursor-pointer disabled:opacity-50"
                  />
                  <span className="flex items-center gap-1.5 flex-wrap">
                    <span className="px-1.5 py-0.5 rounded text-2xs font-mono font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      WA
                    </span>
                    <span>WhatsApp Alert to Admissions</span>
                  </span>
                </label>
              </div>

              {/* Inline staff address inputs */}
              {(data.sendToAdmin || data.sendWhatsappAdmin) && (
                <div className="pt-2.5 border-t border-[var(--line-2)] space-y-2">
                  {data.sendToAdmin && (
                    <div className="space-y-1">
                      <span className="text-2xs text-[var(--fg-2)] font-mono font-semibold uppercase block">
                        Admin Alert Email:
                      </span>
                      <input
                        type="text"
                        value={data.adminRecipients || defaultAdminEmail}
                        onChange={(e) => onChange({ adminRecipients: e.target.value })}
                        placeholder="hello@studioincubator.com"
                        className="w-full text-xs bg-white border border-[var(--line-2)] rounded-lg px-2.5 py-1.5 text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] shadow-2xs"
                        title="Internal admissions/staff email where alert copies are sent"
                      />
                    </div>
                  )}
                  {data.sendWhatsappAdmin && (
                    <div className="space-y-1">
                      <span className="text-2xs text-emerald-700 font-mono font-semibold uppercase block flex items-center gap-1">
                        <span className="px-1 py-0.5 rounded text-[9.5px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">WA</span>
                        <span>Admin Alert Phone:</span>
                      </span>
                      <input
                        type="text"
                        value={data.adminWhatsappPhone || defaultAdminPhone}
                        onChange={(e) => onChange({ adminWhatsappPhone: e.target.value })}
                        placeholder="+91 70305 08822"
                        className="w-full text-xs bg-white border border-emerald-200 rounded-lg px-2.5 py-1.5 text-[var(--ink)] focus:outline-none focus:border-emerald-500 shadow-2xs"
                        title="Internal admissions staff WhatsApp number where alert messages are dispatched"
                      />
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* 4. Channel & Recipient Navigation */}
            <div className="p-4 rounded-xl bg-slate-50/70 border border-[var(--line-2)] space-y-3">
              <span className="block text-2xs font-mono font-semibold uppercase tracking-wider text-[var(--fg-3)]">
                Channel &amp; Recipient
              </span>

              {/* Channel Switcher */}
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setActiveChannel('email')}
                  className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                    activeChannel === 'email'
                      ? 'bg-[var(--ink)] text-white shadow-2xs'
                      : 'bg-white text-[var(--fg-2)] hover:text-[var(--ink)] border border-[var(--line-2)]'
                  }`}
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span className="text-2xs">Email (HTML)</span>
                  {hasActiveEmail && (
                    <span className="w-1.5 h-1.5 rounded-full bg-[var(--yellow)]" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setActiveChannel('whatsapp')}
                  className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                    activeChannel === 'whatsapp'
                      ? 'bg-emerald-700 text-white shadow-2xs'
                      : 'bg-white text-[var(--fg-2)] hover:text-emerald-700 border border-[var(--line-2)]'
                  }`}
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span className="text-2xs">WhatsApp</span>
                  {hasActiveWhatsapp && (
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  )}
                </button>
              </div>

              {/* Recipient Sub-Switcher */}
              <div className="flex items-center gap-1.5 p-1 rounded-lg bg-slate-200/70 border border-slate-300/60 shadow-2xs">
                <button
                  type="button"
                  onClick={() => setActiveRecipient('candidate')}
                  className={`flex-1 py-1 rounded-md text-2xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1 ${
                    activeRecipient === 'candidate'
                      ? 'bg-white text-[var(--ink)] shadow-2xs'
                      : 'text-[var(--fg-2)] hover:text-[var(--ink)]'
                  }`}
                >
                  <GraduationCap className="w-3 h-3 text-blue-600" />
                  <span>Candidate</span>
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      (activeChannel === 'email' ? data.sendToCandidate : data.sendWhatsappCandidate)
                        ? 'bg-emerald-500'
                        : 'bg-slate-300'
                    }`}
                  />
                </button>

                <button
                  type="button"
                  onClick={() => setActiveRecipient('admin')}
                  className={`flex-1 py-1 rounded-md text-2xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1 ${
                    activeRecipient === 'admin'
                      ? 'bg-white text-[var(--ink)] shadow-2xs'
                      : 'text-[var(--fg-2)] hover:text-[var(--ink)]'
                  }`}
                >
                  <Building2 className="w-3 h-3 text-purple-600" />
                  <span>Admissions</span>
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      (activeChannel === 'email' ? data.sendToAdmin : data.sendWhatsappAdmin)
                        ? 'bg-emerald-500'
                        : 'bg-slate-300'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Full Width Canvas / Editor */}
          <div className="lg:col-span-8 space-y-4">
            {renderActiveStudio()}
          </div>
        </div>
      ) : (
        /* ======================================================== */
        /* STACKED STUDIO LAYOUT (Default: Matches Journey Triggers) */
        /* ======================================================== */
        <>
          {/* 1. TOP ROW: TEMPLATE / CONTEXT & TRIGGER TIMING (OPTIONAL) */}
          {(templateSelector || eventTimingDescription) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {templateSelector && <div>{templateSelector}</div>}
              {eventTimingDescription && (
                <div className={!templateSelector ? 'md:col-span-2' : ''}>
                  <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1.5 font-semibold">
                    Trigger Schedule &amp; Timing
                  </label>
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-[var(--line-2)] text-xs text-[var(--ink)] flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
                    <span>{eventTimingDescription}</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 2. RECIPIENT DISPATCH MATRIX */}
          <div className="p-4 rounded-xl bg-slate-50/70 border border-[var(--line-2)] flex flex-wrap items-center gap-x-6 gap-y-3">
            <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-[var(--ink)]">
              <input
                type="checkbox"
                checked={data.sendToCandidate}
                onChange={(e) => onChange({ sendToCandidate: e.target.checked })}
                className="rounded border-[var(--line-2)] text-[var(--ink)] focus:ring-[var(--yellow)] cursor-pointer"
              />
              <span>Send to Candidate ({`{{email}}`})</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-[var(--ink)]">
              <input
                type="checkbox"
                checked={data.sendToAdmin}
                onChange={(e) => onChange({ sendToAdmin: e.target.checked })}
                className="rounded border-[var(--line-2)] text-[var(--ink)] focus:ring-[var(--yellow)] cursor-pointer"
              />
              <span>Alert Admissions Desk (Email)</span>
            </label>

            <div className="h-4 w-px bg-[var(--line-2)] hidden sm:block" />

            <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-[var(--ink)]">
              <input
                type="checkbox"
                checked={data.sendWhatsappCandidate}
                onChange={(e) => onChange({ sendWhatsappCandidate: e.target.checked })}
                className="rounded border-[var(--line-2)] text-emerald-600 focus:ring-0 cursor-pointer"
              />
              <span className="flex items-center gap-1.5">
                <span className="px-1.5 py-0.5 rounded text-2xs font-mono font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  WA
                </span>
                <span>Send WhatsApp to Candidate ({`{{phone}}`})</span>
              </span>
            </label>

            <label
              className={`flex items-center gap-2 text-xs font-semibold ${
                whatsappAdminAlertsEnabled === false
                  ? 'opacity-60 cursor-not-allowed text-[var(--fg-3)]'
                  : 'cursor-pointer text-[var(--ink)]'
              }`}
              title={
                whatsappAdminAlertsEnabled === false
                  ? 'Admissions Desk WhatsApp alerts are disabled in Settings. Enable master toggle under Settings > WhatsApp.'
                  : undefined
              }
            >
              <input
                type="checkbox"
                disabled={whatsappAdminAlertsEnabled === false}
                checked={whatsappAdminAlertsEnabled === false ? false : data.sendWhatsappAdmin}
                onChange={(e) => onChange({ sendWhatsappAdmin: e.target.checked })}
                className="rounded border-[var(--line-2)] text-emerald-600 focus:ring-0 cursor-pointer disabled:opacity-50"
              />
              <span className="flex items-center gap-1.5 flex-wrap">
                <span className="px-1.5 py-0.5 rounded text-2xs font-mono font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  WA
                </span>
                <span>WhatsApp Alert to Admissions</span>
                {whatsappAdminAlertsEnabled === false && (
                  <span className="text-2xs font-mono font-bold text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">
                    Master OFF in Settings
                  </span>
                )}
              </span>
            </label>

            {/* Admin / Staff Alert Notification Destination Details */}
            {(data.sendToAdmin || data.sendWhatsappAdmin) && (
              <div className="w-full pt-2.5 border-t border-[var(--line-2)] flex flex-wrap items-center gap-x-5 gap-y-2">
                <span className="text-2xs font-mono font-bold uppercase tracking-wider text-[var(--fg-3)] flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-purple-600" />
                  <span>Admin Alert Deliveries:</span>
                </span>

                {data.sendToAdmin && (
                  <div className="flex items-center gap-2">
                    <span className="text-2xs font-mono font-semibold text-[var(--fg-2)]">
                      Admin Email:
                    </span>
                    <input
                      type="text"
                      value={data.adminRecipients || defaultAdminEmail}
                      onChange={(e) => onChange({ adminRecipients: e.target.value })}
                      placeholder="hello@studioincubator.com"
                      className="text-xs bg-white border border-[var(--line-2)] rounded-lg px-2.5 py-1.5 text-[var(--ink)] min-w-[220px] focus:outline-none focus:border-[var(--yellow)] shadow-2xs font-medium"
                      title="Internal admissions/staff email where alert copies are sent"
                    />
                  </div>
                )}

                {data.sendWhatsappAdmin && (
                  <div className="flex items-center gap-2">
                    <span className="text-2xs font-mono font-semibold text-emerald-700 flex items-center gap-1">
                      <span className="px-1 py-0.5 rounded text-[9.5px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        WA
                      </span>
                      <span>Admin Desk Phone:</span>
                    </span>
                    <input
                      type="text"
                      value={data.adminWhatsappPhone || defaultAdminPhone}
                      onChange={(e) => onChange({ adminWhatsappPhone: e.target.value })}
                      placeholder="+91 70305 08822"
                      className="text-xs bg-white border border-emerald-200 rounded-lg px-2.5 py-1.5 text-[var(--ink)] min-w-[160px] focus:outline-none focus:border-emerald-500 shadow-2xs font-medium"
                      title="Internal staff WhatsApp phone number receiving alert messages"
                    />
                  </div>
                )}
              </div>
            )}

            {topRightActions && <div className="ml-auto">{topRightActions}</div>}
          </div>

          {/* 3. CHANNEL TABS: EMAIL (HTML) vs WHATSAPP (GoWA) */}
          <div className="flex items-center gap-2 pt-1 border-b border-[var(--line-2)] pb-2">
            <button
              type="button"
              onClick={() => setActiveChannel('email')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                activeChannel === 'email'
                  ? 'bg-[var(--ink)] text-white shadow-2xs'
                  : 'bg-white text-[var(--fg-2)] hover:text-[var(--ink)] border border-[var(--line-2)] hover:bg-slate-50'
              }`}
            >
              <Mail className="w-3.5 h-3.5" />
              <span>Email Template (HTML)</span>
              {hasActiveEmail && (
                <span className="w-2 h-2 rounded-full bg-[var(--yellow)]" title="Active email dispatch" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveChannel('whatsapp')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                activeChannel === 'whatsapp'
                  ? 'bg-emerald-700 text-white shadow-2xs'
                  : 'bg-white text-[var(--fg-2)] hover:text-emerald-700 border border-[var(--line-2)] hover:bg-emerald-50/50'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>WhatsApp Message (GoWA)</span>
              {hasActiveWhatsapp && (
                <span className="w-2 h-2 rounded-full bg-emerald-400" title="Active WhatsApp dispatch" />
              )}
            </button>
          </div>

          {/* 4. RECIPIENT SUB-TABS: CANDIDATE vs ADMISSIONS DESK */}
          <div className="flex items-center gap-2 p-1 rounded-xl bg-slate-100 border border-[var(--line-2)] max-w-md">
            <button
              type="button"
              onClick={() => setActiveRecipient('candidate')}
              className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                activeRecipient === 'candidate'
                  ? 'bg-white text-[var(--ink)] shadow-2xs'
                  : 'text-[var(--fg-2)] hover:text-[var(--ink)]'
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5 text-blue-600" />
              <span>Candidate / Student</span>
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  (activeChannel === 'email' ? data.sendToCandidate : data.sendWhatsappCandidate)
                    ? 'bg-emerald-500'
                    : 'bg-slate-300'
                }`}
              />
            </button>

            <button
              type="button"
              onClick={() => setActiveRecipient('admin')}
              className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                activeRecipient === 'admin'
                  ? 'bg-white text-[var(--ink)] shadow-2xs'
                  : 'text-[var(--fg-2)] hover:text-[var(--ink)]'
              }`}
            >
              <Building2 className="w-3.5 h-3.5 text-purple-600" />
              <span>Admissions / Staff Alert</span>
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  (activeChannel === 'email' ? data.sendToAdmin : data.sendWhatsappAdmin)
                    ? 'bg-emerald-500'
                    : 'bg-slate-300'
                }`}
              />
            </button>
          </div>

          {/* 5. ACTIVE STUDIO WORKSPACE */}
          {renderActiveStudio()}
        </>
      )}

      {/* ======================================================== */}
      {/* 5. INTEGRATED DYNAMIC VARIABLES MODAL                    */}
      {/* ======================================================== */}
      <DynamicVariablesModal
        isOpen={isVariablesModalOpen}
        onClose={() => setIsVariablesModalOpen(false)}
        title="Dynamic Communication Tokens"
        subtitle={`Available dynamic tags. Clicking any token inserts it at the exact cursor position of the active ${activeChannel === 'email' ? 'email' : 'WhatsApp'} editor.`}
        variables={variables}
        categories={variableCategories}
        copiedTag={null}
        onCopyTag={(tag) => onNotify?.('info', `Copied ${tag}`)}
        onInsertTag={handleInsertTagAtCursor}
      />
    </div>
  )
}
