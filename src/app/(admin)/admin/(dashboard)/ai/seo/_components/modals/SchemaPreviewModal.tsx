'use client'

import React, { useState } from 'react'
import { X, Copy, Check, Code, Sparkles, Layers } from 'lucide-react'

interface SchemaPreviewModalProps {
  isOpen: boolean
  onClose: () => void
  routePath: string
  title: string
  schemaType: string
  jsonContent: Record<string, unknown>
}

export const SchemaPreviewModal: React.FC<SchemaPreviewModalProps> = ({
  isOpen,
  onClose,
  routePath,
  title,
  schemaType,
  jsonContent,
}) => {
  const [copied, setCopied] = useState(false)

  if (!isOpen) return null

  const formattedJson = JSON.stringify(jsonContent, null, 2)

  const handleCopy = () => {
    navigator.clipboard.writeText(formattedJson)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl max-w-2xl w-full border border-[var(--line-2)] shadow-2xl flex flex-col max-h-[85vh] overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-[var(--line-2)] flex items-center justify-between bg-slate-50/70">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-100/80 border border-amber-300 flex items-center justify-center text-amber-900 shrink-0">
              <Code className="w-5 h-5 text-ink" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-ink text-base">{schemaType} JSON-LD</h3>
                <span className="font-mono text-2xs px-2 py-0.5 rounded-full bg-yellow text-ink font-semibold">
                  Schema.org
                </span>
              </div>
              <p className="text-xs text-fg-2 font-mono mt-0.5">{routePath}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-fg-3 hover:text-ink hover:bg-slate-200/50 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* JSON Preview Content */}
        <div className="p-5 flex-1 overflow-y-auto bg-slate-900 text-slate-100 font-mono text-xs leading-relaxed">
          <pre className="whitespace-pre-wrap">{formattedJson}</pre>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-[var(--line-2)] bg-slate-50 flex items-center justify-between">
          <span className="text-2xs text-fg-3 font-mono">
            Directly active in &lt;head&gt; on live site
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--line-2)] bg-white hover:bg-slate-50 text-xs font-semibold text-fg-2 transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" /> Copied
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" /> Copy JSON-LD
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-yellow text-ink hover:bg-[#fff945] transition-all shadow-xs cursor-pointer select-none active:scale-95"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
