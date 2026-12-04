'use client'

import React, { useState } from 'react'
import { X, Sparkles, Copy, Check } from 'lucide-react'
import { DEFAULT_AI_EDITORIAL_PROMPT } from '@/db/aiGatewayMigration'

interface MasterPromptModalProps {
  isOpen: boolean
  onClose: () => void
  customPrompt?: string | null
}

export function MasterPromptModal({
  isOpen,
  onClose,
  customPrompt,
}: MasterPromptModalProps) {
  const [copied, setCopied] = useState(false)

  if (!isOpen) return null

  const promptText = customPrompt || DEFAULT_AI_EDITORIAL_PROMPT

  const handleCopy = () => {
    navigator.clipboard.writeText(promptText)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-2xl max-w-3xl w-full p-6 shadow-2xl border border-slate-200">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-yellow/40 border border-yellow flex items-center justify-center text-ink">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-ink">Ready-to-Copy Master AI Kickoff Prompt</h3>
              <p className="text-xs text-slate-500">
                Paste this into Claude Desktop, Cursor, or ChatGPT to instruct the model before drafting articles.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-ink hover:bg-slate-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-4 relative">
          <pre className="p-4 rounded-xl bg-slate-950 text-slate-100 text-xs font-mono overflow-y-auto max-h-96 leading-relaxed border border-slate-800 whitespace-pre-wrap">
            {promptText}
          </pre>
          <button
            type="button"
            onClick={handleCopy}
            className="absolute top-3 right-3 px-3 py-1.5 text-xs font-bold text-ink bg-yellow hover:bg-[#fff945] rounded-lg shadow flex items-center gap-1.5 transition-all"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-800" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied Prompt' : 'Copy Master Prompt'}
          </button>
        </div>

        <div className="pt-4 flex items-center justify-between text-xs text-slate-500">
          <span>The AI model will use its MCP tools to inspect components, browse taxonomy, and save drafts.</span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  )
}
