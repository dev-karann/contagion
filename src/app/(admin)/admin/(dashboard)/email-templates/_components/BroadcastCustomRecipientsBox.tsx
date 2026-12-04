'use client'

import React, { useRef } from 'react'
import { Upload, Download, Sparkles } from 'lucide-react'
import {
  parseCustomRecipients,
  parseJsonToRecipients,
  parseCsvToRecipients,
  formatRecipientsToText,
  getSampleJsonTemplateContent,
  getSampleCsvTemplateContent,
  type DetectedCustomVariable,
} from '@/lib/customRecipients'

export interface BroadcastCustomRecipientsBoxProps {
  customEmails: string
  onCustomEmailsChange: (val: string) => void
  parsedCustomEmailsCount: number
  detectedCustomVariables: DetectedCustomVariable[]
  onInsertTag: (tag: string, sampleValue: string) => void
  onNotify: (text: string, type?: 'success' | 'error') => void
}

export function BroadcastCustomRecipientsBox({
  customEmails,
  onCustomEmailsChange,
  parsedCustomEmailsCount,
  detectedCustomVariables,
  onInsertTag,
  onNotify,
}: BroadcastCustomRecipientsBoxProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleDownloadTemplate = (format: 'json' | 'csv') => {
    const content =
      format === 'json' ? getSampleJsonTemplateContent() : getSampleCsvTemplateContent()
    const mime = format === 'json' ? 'application/json' : 'text/csv'
    const blob = new Blob([content], { type: mime })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `studio-broadcast-sample-recipients.${format}`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    onNotify(`Downloaded sample ${format.toUpperCase()} template.`)
  }

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      const text = event.target?.result as string
      if (!text) return

      let parsed = []
      const isJson = file.name.endsWith('.json') || text.trim().startsWith('[') || text.trim().startsWith('{')
      if (isJson) {
        parsed = parseJsonToRecipients(text)
      } else {
        parsed = parseCsvToRecipients(text)
      }

      if (parsed.length === 0) {
        onNotify('No valid email recipients could be found in the uploaded file.', 'error')
        return
      }

      const existing = parseCustomRecipients(customEmails)
      const mergedMap = new Map<string, (typeof parsed)[0]>()
      for (const r of existing) mergedMap.set(r.email.toLowerCase(), r)
      for (const r of parsed) mergedMap.set(r.email.toLowerCase(), r)
      const merged = Array.from(mergedMap.values())
      const formatted = formatRecipientsToText(merged)
      onCustomEmailsChange(formatted)
      onNotify(`Successfully imported ${parsed.length} recipient(s) from ${file.name}`)
    }

    reader.readAsText(file)
    e.target.value = ''
  }

  const handleLoadSampleRecipients = () => {
    const sample = getSampleJsonTemplateContent()
    const parsed = parseJsonToRecipients(sample)
    const formatted = formatRecipientsToText(parsed)
    onCustomEmailsChange(formatted)
    onNotify('Loaded sample JSON recipients into email list.')
  }

  return (
    <div className="pt-2 border-t border-[var(--line-2)] space-y-2 animate-in fade-in duration-150">
      <div className="flex items-center justify-between">
        <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] font-semibold">
          Recipient Email Addresses *
        </label>
        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-blue-50 text-blue-800 border border-blue-200 font-semibold">
          {parsedCustomEmailsCount} valid
        </span>
      </div>

      {/* Import and Template Action Bar */}
      <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
        <input
          type="file"
          ref={fileInputRef}
          accept=".json,.csv,text/csv,application/json,text/plain"
          onChange={handleImportFile}
          className="hidden"
          aria-hidden="true"
        />

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="px-2.5 py-1 rounded-lg border border-[var(--line-2)] bg-white hover:bg-slate-100 text-2xs font-semibold text-[var(--ink)] cursor-pointer shadow-3xs flex items-center gap-1.5"
          title="Upload and import a .json or .csv recipients file"
        >
          <Upload className="w-3 h-3 text-blue-600" />
          <span>Import File</span>
        </button>

        <button
          type="button"
          onClick={() => handleDownloadTemplate('json')}
          className="px-2 py-1 rounded-lg border border-[var(--line-2)] bg-white hover:bg-slate-100 text-[10px] font-mono font-semibold text-[var(--fg-2)] cursor-pointer shadow-3xs flex items-center gap-1"
          title="Download sample JSON template file"
        >
          <Download className="w-3 h-3 text-amber-600" />
          <span>JSON Template</span>
        </button>

        <button
          type="button"
          onClick={() => handleDownloadTemplate('csv')}
          className="px-2 py-1 rounded-lg border border-[var(--line-2)] bg-white hover:bg-slate-100 text-[10px] font-mono font-semibold text-[var(--fg-2)] cursor-pointer shadow-3xs flex items-center gap-1"
          title="Download sample CSV template file"
        >
          <Download className="w-3 h-3 text-emerald-600" />
          <span>CSV Template</span>
        </button>

        <button
          type="button"
          onClick={handleLoadSampleRecipients}
          className="px-2 py-1 rounded-lg border border-indigo-200 bg-indigo-50/80 hover:bg-indigo-100 text-[10px] font-semibold text-indigo-800 cursor-pointer shadow-3xs flex items-center gap-1 ml-auto"
          title="Load sample test recipients into list"
        >
          <Sparkles className="w-3 h-3 text-amber-500" />
          <span>Load Example</span>
        </button>
      </div>

      <textarea
        value={customEmails}
        onChange={(e) => onCustomEmailsChange(e.target.value)}
        placeholder="Enter email addresses or paste JSON / CSV:&#10;&#10;e.g.&#10;Juily Gite <juily@studio.com>, Sameer <sameer@outlook.com>&#10;advisor@partner.com, mentor@agency.io"
        rows={4}
        className="w-full text-xs font-mono bg-white border border-[var(--line-2)] rounded-xl p-2.5 text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] shadow-2xs leading-relaxed"
      />

      {/* Detected Custom Variables from Imported List */}
      {detectedCustomVariables.length > 0 && (
        <div className="p-3 bg-emerald-50/80 border border-emerald-200/90 rounded-xl space-y-2 text-xs text-emerald-950 animate-in fade-in duration-150">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 font-bold text-2xs uppercase tracking-wider text-emerald-900 font-mono">
              <Sparkles className="w-3.5 h-3.5 text-emerald-700" />
              <span>Detected List Variables ({detectedCustomVariables.length})</span>
            </div>
            <span className="text-[10px] text-emerald-700 font-mono font-medium">
              Click to insert at cursor
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {detectedCustomVariables.map((v) => (
              <button
                key={v.tag}
                type="button"
                onClick={() => onInsertTag(v.tag, v.sampleValue)}
                className="group px-2 py-1 rounded-lg bg-white hover:bg-emerald-100/70 border border-emerald-300/80 text-[11px] font-mono text-emerald-950 font-semibold transition-all cursor-pointer shadow-3xs flex items-center gap-1"
                title={`Insert ${v.tag} into template\nSample: "${v.sampleValue}"`}
              >
                <span className="text-emerald-700 font-bold">{v.tag}</span>
                <span className="text-[9.5px] text-emerald-600 font-normal font-sans group-hover:text-emerald-800">
                  = &ldquo;{v.sampleValue}&rdquo;
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Dynamic Variables Guide for Custom Emails */}
      <div className="p-3 bg-blue-50/70 border border-blue-200/80 rounded-xl space-y-1.5 text-xs text-blue-950">
        <div className="flex items-center gap-1.5 font-bold text-2xs uppercase tracking-wider text-blue-900 font-mono">
          <Sparkles className="w-3.5 h-3.5 text-blue-700" />
          <span>Dynamic Variables with Custom Emails</span>
        </div>
        <ul className="text-[11px] text-blue-900/90 space-y-1 leading-relaxed">
          <li>
            <strong>Name &amp; First Name:</strong> Enter recipients as{' '}
            <code className="bg-white/80 px-1 py-0.2 rounded font-mono border border-blue-200">
              First Last &lt;email@example.com&gt;
            </code>{' '}
            to automatically populate <code className="font-mono">{`{{first_name}}`}</code> and{' '}
            <code className="font-mono">{`{{name}}`}</code>.
          </li>
          <li>
            <strong>Candidate Auto-Match:</strong> If an email belongs to a student in your database, their
            tuition credits, portal link, and assessment score are automatically resolved.
          </li>
          <li>
            <strong>Studio &amp; Programme Tokens:</strong>{' '}
            <code className="font-mono">{`{{studio_phone}}`}</code>,{' '}
            <code className="font-mono">{`{{studio_address}}`}</code>, and{' '}
            <code className="font-mono">{`{{portal_url}}`}</code> resolve universally for all recipients.
          </li>
        </ul>
      </div>
    </div>
  )
}
