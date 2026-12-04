'use client'

import React, { useState } from 'react'
import { Sparkles, Save, RotateCcw, Copy, Check } from 'lucide-react'
import { updateAiEditorialPrompt } from '@/app/(admin)/_actions/aiSettingsActions'
import { DEFAULT_AI_EDITORIAL_PROMPT } from '@/db/aiGatewayMigration'
import { ConfirmDialog, ConfirmDialogConfig } from '@/components/ui/ConfirmDialog'

interface EditorialPromptTabProps {
  initialPrompt?: string | null
  onOpenMasterPromptModal: () => void
}

export function EditorialPromptTab({
  initialPrompt,
  onOpenMasterPromptModal,
}: EditorialPromptTabProps) {
  const [prompt, setPrompt] = useState(initialPrompt || DEFAULT_AI_EDITORIAL_PROMPT)
  const [isSaving, setIsSaving] = useState(false)
  const [copied, setCopied] = useState(false)
  const [statusMsg, setStatusMsg] = useState<string | null>(null)
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogConfig | null>(null)

  const handleSave = async () => {
    setIsSaving(true)
    try {
      const res = await updateAiEditorialPrompt(prompt)
      if (res.success) {
        setStatusMsg('System prompt saved successfully!')
        setTimeout(() => setStatusMsg(null), 3000)
      } else {
        setConfirmDialog({
          isOpen: true,
          title: 'Save Prompt Failed',
          description: res.error || 'Failed to save system prompt.',
          confirmLabel: 'Dismiss',
          cancelLabel: '',
          variant: 'danger',
          onConfirm: () => {},
        })
      }
    } finally {
      setIsSaving(false)
    }
  }

  const handleReset = () => {
    setConfirmDialog({
      isOpen: true,
      title: 'Reset Editorial Prompt',
      description:
        'Reset prompt back to Studio Incubator default? Any customizations or local guidelines will be replaced.',
      confirmLabel: 'Reset Prompt',
      cancelLabel: 'Cancel',
      variant: 'danger',
      requireConfirmationText: 'CONFIRM',
      onConfirm: () => {
        setPrompt(DEFAULT_AI_EDITORIAL_PROMPT)
      },
    })
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(prompt)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-base font-bold text-ink">System Editorial Prompt & Brand Voice</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Instructs AI models on tone of voice, mandatory workflow steps, shortcode rules, and Pune studio context.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-ink hover:bg-slate-100 rounded-lg transition-colors"
              title="Reset to default"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Default
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={isSaving}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-bold text-ink bg-yellow hover:bg-[#fff945] rounded-xl shadow-sm transition-all"
            >
              <Save className="w-3.5 h-3.5" />
              {isSaving ? 'Saving...' : 'Save Prompt'}
            </button>
          </div>
        </div>

        {statusMsg && (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold flex items-center gap-2 animate-fade-in">
            <Check className="w-4 h-4 text-emerald-600" />
            {statusMsg}
          </div>
        )}

        <div className="space-y-1.5">
          <textarea
            rows={20}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            className="w-full p-4 font-mono text-xs text-slate-800 bg-slate-50/70 border border-slate-200 rounded-xl leading-relaxed focus:outline-none focus:border-yellow"
            placeholder="Type your system editorial instructions here..."
          />
        </div>

        <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-500">
          <span>Tip: This prompt is automatically exposed to AI clients connecting through the MCP protocol.</span>
          <button
            type="button"
            onClick={onOpenMasterPromptModal}
            className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:underline"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Open 1-Click Kickoff Prompt Card &rarr;
          </button>
        </div>
      </div>

      <ConfirmDialog dialog={confirmDialog} onClose={() => setConfirmDialog(null)} />
    </div>
  )
}
