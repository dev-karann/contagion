'use client'

import React, { useState, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import { Zap, Send, Mail, Plus, RefreshCw, Sparkles, TestTube2 } from 'lucide-react'
import { EmailTemplateItem } from '@/app/(admin)/admin/_actions/emailActions'
import { JourneyTriggerItem } from '@/app/(admin)/admin/_actions/triggerActions'
import { EmailBlastItem, AudienceCounts } from '@/app/(admin)/admin/_actions/blastActions'
import { JourneyTriggersManager } from './JourneyTriggersManager'
import { EmailBlastManager } from './EmailBlastManager'
import { WorkflowSandboxView } from './WorkflowSandboxView'

interface EmailTemplatesClientProps {
  initialTemplates: EmailTemplateItem[]
  initialTriggers: JourneyTriggerItem[]
  initialBlasts: EmailBlastItem[]
  audienceCounts: AudienceCounts
  defaultRecipientEmail?: string
  whatsappAdminAlertsEnabled?: boolean
  whatsappAdminAlertPhone?: string
}

export function EmailTemplatesClient({
  initialTemplates,
  initialTriggers,
  initialBlasts,
  audienceCounts,
  defaultRecipientEmail,
  whatsappAdminAlertsEnabled,
  whatsappAdminAlertPhone,
}: EmailTemplatesClientProps) {
  const searchParams = useSearchParams()
  const initialTabFromUrl = searchParams.get('tab') === 'sandbox' || searchParams.get('tab') === 'tester' ? 'sandbox' : 'all'

  const [navTab, setNavTab] = useState<'all' | 'custom' | 'sandbox'>(initialTabFromUrl)
  const [templates, setTemplates] = useState<EmailTemplateItem[]>(initialTemplates)

  useEffect(() => {
    const tabParam = searchParams.get('tab')
    if (tabParam === 'sandbox' || tabParam === 'tester') {
      setNavTab('sandbox')
    }
  }, [searchParams])

  // Signals to trigger child actions from header buttons
  const [createTriggerSignal, setCreateTriggerSignal] = useState(0)
  const [runScanSignal, setRunScanSignal] = useState(0)
  const [isScanPending, setIsScanPending] = useState(false)
  const [showBlastComposerSignal, setShowBlastComposerSignal] = useState(0)

  const customCount = initialTriggers.filter((t) => !t.isSystem).length
  const allTriggersCount = initialTriggers.filter((t) => t.isSystem || t.isEnabled).length

  const handleTemplateAdded = (newTpl: EmailTemplateItem) => {
    setTemplates((prev) => [newTpl, ...prev])
  }

  return (
    <div className="space-y-6 font-sans">
      {/* Studio Header: Title on Left, Action Buttons Side by Side on Right */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-1">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--ink)]">
            Journey Automations
          </h1>
          <p className="text-xs sm:text-sm text-[var(--fg-2)] mt-0.5 max-w-2xl">
            Manage candidate lifecycle journey triggers and automated follow-up schedules dispatched via SMTP.
          </p>
        </div>

        {/* Action buttons side by side to the right of the page title */}
        <div className="flex items-center gap-2.5 flex-row flex-nowrap shrink-0">
          <button
            type="button"
            onClick={() => setCreateTriggerSignal((s) => s + 1)}
            className="btn btn-sm !bg-[var(--yellow)] !text-[var(--ink)] hover:brightness-95 flex items-center gap-1.5 whitespace-nowrap text-xs font-bold px-3.5 py-2 cursor-pointer shadow-2xs"
          >
            <Plus className="w-4 h-4" />
            New Custom Trigger
          </button>
          <button
            type="button"
            onClick={() => setRunScanSignal((s) => s + 1)}
            disabled={isScanPending}
            className="btn btn-sm !bg-white !text-[var(--ink)] !border !border-[var(--line-2)] hover:!bg-slate-50 flex items-center gap-2 whitespace-nowrap text-xs font-medium px-3.5 py-2 cursor-pointer shadow-2xs"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isScanPending ? 'animate-spin' : ''}`} />
            Run Follow-up Scan
          </button>
        </div>
      </div>

      {/* Merged Single Navigation Tab Bar */}
      <div className="flex border-b border-[var(--line-2)] gap-6 overflow-x-auto">
        <button
          type="button"
          onClick={() => setNavTab('all')}
          className={`pb-3 text-xs sm:text-sm font-semibold flex items-center gap-2 border-b-2 transition-all cursor-pointer shrink-0 ${
            navTab === 'all'
              ? 'border-[var(--ink)] text-[var(--ink)]'
              : 'border-transparent text-[var(--fg-2)] hover:text-[var(--ink)]'
          }`}
        >
          <span className="w-2 h-2 rounded-full bg-amber-500 shadow-[0_0_6px_rgba(245,158,11,0.6)]" />
          All Triggers ({allTriggersCount})
        </button>

        <button
          type="button"
          onClick={() => setNavTab('custom')}
          className={`pb-3 text-xs sm:text-sm font-semibold flex items-center gap-1.5 border-b-2 transition-all cursor-pointer shrink-0 ${
            navTab === 'custom'
              ? 'border-purple-600 text-purple-900'
              : 'border-transparent text-[var(--fg-2)] hover:text-[var(--ink)]'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5 text-purple-600" />
          Custom Data Triggers ({customCount})
        </button>

        <button
          type="button"
          onClick={() => setNavTab('sandbox')}
          className={`pb-3 text-xs sm:text-sm font-semibold flex items-center gap-1.5 border-b-2 transition-all cursor-pointer shrink-0 ${
            navTab === 'sandbox'
              ? 'border-emerald-600 text-emerald-900'
              : 'border-transparent text-[var(--fg-2)] hover:text-[var(--ink)]'
          }`}
        >
          <TestTube2 className="w-3.5 h-3.5 text-emerald-600" />
          Workflow Sandbox &amp; Tester
        </button>
      </div>

      {/* Main View: Sandbox or Lifecycle Triggers Manager */}
      {navTab === 'sandbox' ? (
        <WorkflowSandboxView defaultRecipientEmail={defaultRecipientEmail} />
      ) : (
        <JourneyTriggersManager
          initialTriggers={initialTriggers}
          availableTemplates={templates}
          onTemplateAdded={handleTemplateAdded}
          triggerCreateModalSignal={createTriggerSignal}
          triggerRunScanSignal={runScanSignal}
          onScanStatusChange={setIsScanPending}
          activeTriggerTab={navTab as 'all' | 'custom'}
          onTriggerTabChange={(t) => setNavTab(t)}
          defaultRecipientEmail={defaultRecipientEmail}
          whatsappAdminAlertsEnabled={whatsappAdminAlertsEnabled}
          whatsappAdminAlertPhone={whatsappAdminAlertPhone}
        />
      )}
    </div>
  )
}
