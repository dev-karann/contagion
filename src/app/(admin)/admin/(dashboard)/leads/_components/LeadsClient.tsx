'use client'

import React, { useState, useMemo } from 'react'
import Link from 'next/link'
import {
  Plus,
  Layers,
  Sparkles,
  CheckCircle2,
} from 'lucide-react'
import { FormSubmissionItem } from '@/app/(admin)/admin/_actions/leadActions'
import { FormConfigItem, INITIAL_FORM_CONFIGS } from './types'
import { FormsTable } from './FormsTable'
import { FormComponentsLibrary } from './FormComponentsLibrary'
import { AdminTabs } from '@/app/(admin)/admin/_components/AdminTabs'
import { FormsApiDocsModal } from './modals/FormsApiDocsModal'

interface LeadsClientProps {
  initialLeads: FormSubmissionItem[]
  initialFormConfigs?: FormConfigItem[]
  initialTab?: 'forms' | 'components'
}

export function LeadsClient({
  initialLeads,
  initialFormConfigs,
  initialTab = 'forms',
}: LeadsClientProps) {
  const [leads] = useState<FormSubmissionItem[]>(initialLeads)
  const [activeTab, setActiveTab] = useState<'forms' | 'components'>(initialTab)
  const [formConfigs, setFormConfigs] = useState<FormConfigItem[]>(initialFormConfigs || INITIAL_FORM_CONFIGS)
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  const showToast = (msg: string) => {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(null), 3000)
  }

  const handleDeleteForm = (deletedSlug: string) => {
    setFormConfigs((prev) => prev.filter((f) => f.slug !== deletedSlug && f.id !== deletedSlug))
    showToast(`Form '${deletedSlug}' was successfully removed.`)
  }

  // Synchronize submission counts into formConfigs
  const computedForms = useMemo(() => {
    return formConfigs.map((f) => ({
      ...f,
      submissionCount: leads.filter((l) => l.formName === f.id || l.formName === f.slug).length,
    }))
  }, [formConfigs, leads])

  return (
    <div className="space-y-5 font-sans">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl bg-[var(--ink)] text-[var(--yellow)] border border-[var(--yellow)]/30 shadow-2xl animate-in slide-in-from-bottom-2 duration-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span className="text-xs font-semibold">{toastMessage}</span>
        </div>
      )}

      {/* ======================================================== */}
      {/* 1. TOP HEADER & MAIN TAB SELECTOR (ALL FORMS & COMPONENTS) */}
      {/* ======================================================== */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 border-b border-[var(--line-2)]">
        <div>
          <div className="flex items-center gap-2 mb-0.5">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--ink)]">
              Website Forms
            </h1>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-100 text-[var(--fg-2)] font-mono font-medium">
              {computedForms.length} Core Forms
            </span>
          </div>
          <p className="text-xs sm:text-sm text-[var(--fg-2)]">
            Manage website forms, field architectures, validation rules, and reusable form components.
          </p>
        </div>

        {/* Top Segmented Tabs: All Forms vs Form Components + API Help */}
        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <FormsApiDocsModal />
          <AdminTabs
            tabs={[
              {
                id: 'forms',
                label: 'All Forms',
                icon: <Layers className="w-3.5 h-3.5" />,
                badge: computedForms.length,
              },
              {
                id: 'components',
                label: 'Components',
                icon: <Sparkles className="w-3.5 h-3.5" />,
                badge: 15,
              },
            ]}
            activeTab={activeTab}
            onChange={setActiveTab}
          />
        </div>
      </div>

      {/* ======================================================== */}
      {/* TAB 1: ALL FORMS TABLE (DEFAULT LANDING VIEW)            */}
      {/* ======================================================== */}
      {activeTab === 'forms' && (
        <div className="space-y-4">
          {/* Top Quick Actions Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-white p-4 rounded-2xl border border-[var(--line-2)] shadow-2xs">
            <div>
              <h2 className="text-sm font-semibold text-[var(--ink)]">
                Configured Forms & Lead Capture
              </h2>
              <p className="text-xs text-[var(--fg-2)]">
                Click any form row or &quot;Configure&quot; to open its dedicated edit page (2 default email templates, webhooks, and fields).
              </p>
            </div>

            <Link
              href="/admin/leads/new"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[var(--ink)] hover:bg-blue-950 text-white font-semibold text-xs transition-colors cursor-pointer shadow-2xs shrink-0 self-start sm:self-auto"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create New Form</span>
            </Link>
          </div>

          {/* Clean, Uncluttered Forms Table */}
          <FormsTable forms={computedForms} onDeleteForm={handleDeleteForm} />
        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 2: FORM COMPONENTS & DESIGN SYSTEM SHOWCASE          */}
      {/* ======================================================== */}
      {activeTab === 'components' && <FormComponentsLibrary />}
    </div>
  )
}

export default LeadsClient
