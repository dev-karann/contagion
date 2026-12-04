'use client'

import React, { useState } from 'react'
import {
  BookOpen,
  Zap,
  Globe,
  Clock,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  ExternalLink,
  Code2,
  FileText,
  Link2,
  ShieldCheck,
  Eye,
  ArrowRight,
  Sparkles,
  Smartphone,
  Mail,
  ChevronDown,
} from 'lucide-react'
import { DownloadableDocument } from '@/db/schema'

export interface DocumentsHelpTabProps {
  documents?: DownloadableDocument[]
  onNotify?: (type: 'success' | 'error', msg: string) => void
}

export function DocumentsHelpTab({ documents = [], onNotify }: DocumentsHelpTabProps) {
  const [copiedSnippet, setCopiedSnippet] = useState<string | null>(null)
  const [activeSection, setActiveSection] = useState<'all' | 'inside' | 'outside' | 'reference'>('all')

  // Selected document to preview real variables instead of generic placeholder
  const defaultDoc = documents.length > 0 ? documents[0] : null
  const [selectedDocId, setSelectedDocId] = useState<number | 'custom'>(defaultDoc ? defaultDoc.id : 'custom')

  const activeDoc =
    selectedDocId !== 'custom'
      ? documents.find((d) => d.id === selectedDocId) || defaultDoc
      : null

  const activeSlug = activeDoc?.slug || 'programme_guide'
  const activeTitle = activeDoc?.title || 'AI Programme Guide (PDF)'

  const copyToClipboard = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedSnippet(label)
      if (onNotify) onNotify('success', `Copied ${label} to clipboard!`)
      setTimeout(() => setCopiedSnippet(null), 2500)
    } catch {
      if (onNotify) onNotify('error', 'Failed to copy to clipboard')
    }
  }

  const samplePendingJson = JSON.stringify(
    {
      success: true,
      count: 1,
      filter: { status: 'pending', slug: activeSlug, limit: 50 },
      requests: [
        {
          id: 42,
          recipientName: 'Aarav Sharma',
          recipientEmail: 'aarav@example.com',
          recipientPhone: '+91 98765 43210',
          documentTitle: activeTitle,
          documentSlug: activeSlug,
          documentActive: true,
          token: 'sec_8f91a2bc4e7d013f9a56',
          downloadUrl: 'https://www.studioincubator.com/d/sec_8f91a2bc4e7d013f9a56',
          viewUrl: 'https://www.studioincubator.com/d/sec_8f91a2bc4e7d013f9a56?view=1',
          triggerDispatchUrl: 'https://www.studioincubator.com/api/documents/trigger-dispatch?token=sec_8f91a2bc4e7d013f9a56',
          isDispatched: false,
          dispatchedAt: null,
          downloadCount: 0,
          isRevoked: false,
          isExpired: false,
          expiresAt: '2026-11-25T11:00:00.000Z',
          createdAt: '2026-11-23T11:00:00.000Z',
        },
      ],
    },
    null,
    2
  )

  const curlGetRequests = `curl -X GET "https://www.studioincubator.com/api/documents/requests?slug=${activeSlug}&status=pending" \\
  -H "x-api-key: YOUR_API_KEY" \\
  -H "Accept: application/json"`

  const curlTriggerDispatch = `curl -X GET "https://www.studioincubator.com/api/documents/trigger-dispatch?token=YOUR_TOKEN_HERE&key=YOUR_API_KEY"`

  const curlPostDispatch = `curl -X POST "https://www.studioincubator.com/api/documents/trigger-dispatch" \\
  -H "x-api-key: YOUR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "token": "YOUR_TOKEN_HERE",
    "channel": "whatsapp",
    "dispatchedBy": "n8n_bot"
  }'`

  return (
    <div className="space-y-6 pb-12 font-sans text-[var(--ink)]">
      {/* Header Overview Card */}
      <div className="p-6 rounded-2xl bg-white border border-[var(--line-2)] shadow-2xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-2xs font-mono font-medium bg-[var(--yellow)]/30 border border-[var(--yellow)] text-[var(--ink)]">
              <Sparkles className="w-3 h-3" />
              <span>Integration &amp; Architecture Manual</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--ink)]">
              Downloadable Documents &amp; Dynamic Expirable Links
            </h2>
            <p className="text-xs sm:text-sm text-[var(--fg-2)] max-w-3xl leading-relaxed">
              Learn how time-limited cryptographic tokens work, how to use dedicated template variables inside Studio
              Incubator, and how to connect external automations (n8n, WhatsApp bots, and webhooks).
            </p>
          </div>

          {/* Section Filter Pills */}
          <div className="flex items-center gap-2 flex-wrap shrink-0">
            <button
              type="button"
              onClick={() => setActiveSection('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-colors cursor-pointer ${
                activeSection === 'all'
                  ? 'bg-[var(--yellow)] text-[var(--ink)] font-bold border border-[var(--yellow)] shadow-xs'
                  : 'bg-[var(--canvas-subtle)] text-[var(--fg-2)] hover:text-[var(--ink)] border border-[var(--line-2)]'
              }`}
            >
              All Sections
            </button>
            <button
              type="button"
              onClick={() => setActiveSection('inside')}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-colors cursor-pointer ${
                activeSection === 'inside'
                  ? 'bg-[var(--yellow)] text-[var(--ink)] font-bold border border-[var(--yellow)] shadow-xs'
                  : 'bg-[var(--canvas-subtle)] text-[var(--fg-2)] hover:text-[var(--ink)] border border-[var(--line-2)]'
              }`}
            >
              Inside Studio
            </button>
            <button
              type="button"
              onClick={() => setActiveSection('outside')}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-colors cursor-pointer ${
                activeSection === 'outside'
                  ? 'bg-[var(--yellow)] text-[var(--ink)] font-bold border border-[var(--yellow)] shadow-xs'
                  : 'bg-[var(--canvas-subtle)] text-[var(--fg-2)] hover:text-[var(--ink)] border border-[var(--line-2)]'
              }`}
            >
              Outside (n8n / API)
            </button>
            <button
              type="button"
              onClick={() => setActiveSection('reference')}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-colors cursor-pointer ${
                activeSection === 'reference'
                  ? 'bg-[var(--yellow)] text-[var(--ink)] font-bold border border-[var(--yellow)] shadow-xs'
                  : 'bg-[var(--canvas-subtle)] text-[var(--fg-2)] hover:text-[var(--ink)] border border-[var(--line-2)]'
              }`}
            >
              Status Reference
            </button>
          </div>
        </div>

        {/* Live Document Variable Preview Switcher */}
        {documents.length > 0 && (
          <div className="pt-3 border-t border-[var(--line-2)] flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[var(--canvas-subtle)] p-3.5 rounded-xl">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[var(--yellow)] shadow-[0_0_8px_var(--yellow)] shrink-0" />
              <span className="text-xs font-bold text-[var(--ink)]">
                Active Document Context:
              </span>
              <span className="text-xs text-[var(--fg-3)] hidden sm:inline">
                (Tags &amp; API queries below adapt to this document)
              </span>
            </div>

            <div className="relative">
              <select
                value={selectedDocId}
                onChange={(e) =>
                  setSelectedDocId(e.target.value === 'custom' ? 'custom' : Number(e.target.value))
                }
                className="appearance-none pl-3 pr-8 py-1.5 rounded-lg bg-white border border-[var(--line-2)] text-xs font-mono font-medium text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] cursor-pointer shadow-2xs"
              >
                {documents.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.title} (slug: {d.slug})
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-[var(--dim)] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>
        )}
      </div>

      {/* Section 1: Core System Architecture */}
      {(activeSection === 'all' || activeSection === 'inside') && (
        <section className="p-6 rounded-2xl bg-white border border-[var(--line-2)] shadow-2xs space-y-5">
          <div className="flex items-center gap-2.5 border-b border-[var(--line-2)] pb-3">
            <ShieldCheck className="w-5 h-5 text-indigo-600" />
            <div>
              <h3 className="text-base font-bold text-[var(--ink)]">
                1. How the System Works (Core Concepts)
              </h3>
              <p className="text-xs text-[var(--fg-3)] mt-0.5">
                Multi-layer link security and controlled candidate file delivery
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-5 rounded-xl border border-[var(--line-2)] bg-white space-y-2.5 shadow-2xs">
              <div className="w-8 h-8 rounded-full bg-[var(--yellow)] text-[var(--ink)] font-mono font-medium text-xs flex items-center justify-center shadow-xs">
                01
              </div>
              <h4 className="font-bold text-sm text-[var(--ink)]">
                No Raw File Exposure
              </h4>
              <p className="text-xs sm:text-sm text-[var(--fg-2)] leading-relaxed">
                Raw PDF files on Cloudflare R2 or local storage are never given directly to candidates. A unique cryptographic token is generated for every request (<code className="text-xs font-mono font-medium bg-[var(--canvas-subtle)] px-1.5 py-0.5 rounded border border-[var(--line-2)]">/d/sec_8f91...</code>).
              </p>
            </div>

            <div className="p-5 rounded-xl border border-[var(--line-2)] bg-white space-y-2.5 shadow-2xs">
              <div className="w-8 h-8 rounded-full bg-[var(--yellow)] text-[var(--ink)] font-mono font-medium text-xs flex items-center justify-center shadow-xs">
                02
              </div>
              <h4 className="font-bold text-sm text-[var(--ink)]">
                Strict Expiration &amp; Limits
              </h4>
              <p className="text-xs sm:text-sm text-[var(--fg-2)] leading-relaxed">
                Each link has a strict lifetime window (default 7 days / 168h, configurable from 24h to 30d) and optional max download caps. Expired tokens are rejected with a branded re-request screen.
              </p>
            </div>

            <div className="p-5 rounded-xl border border-[var(--line-2)] bg-white space-y-2.5 shadow-2xs">
              <div className="w-8 h-8 rounded-full bg-[var(--yellow)] text-[var(--ink)] font-mono font-medium text-xs flex items-center justify-center shadow-xs">
                03
              </div>
              <h4 className="font-bold text-sm text-[var(--ink)]">
                Instant Global Kill-Switch
              </h4>
              <p className="text-xs sm:text-sm text-[var(--fg-2)] leading-relaxed">
                Toggling a document OFF in the <strong>Document Library</strong> tab immediately blocks access across all existing links—even if candidates received their link minutes ago.
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Section 2: Inside Studio Incubator */}
      {(activeSection === 'all' || activeSection === 'inside') && (
        <section className="p-6 rounded-2xl bg-white border border-[var(--line-2)] shadow-2xs space-y-6">
          <div className="flex items-center gap-2.5 border-b border-[var(--line-2)] pb-3">
            <Zap className="w-5 h-5 text-amber-500" />
            <div>
              <h3 className="text-base font-bold text-[var(--ink)]">
                2. Using it Inside Studio Incubator
              </h3>
              <p className="text-xs text-[var(--fg-3)] mt-0.5">
                Website form integration, dynamic template variables, and manual admin dispatch
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {/* Step A */}
            <div className="p-5 rounded-xl border border-[var(--line-2)] bg-white space-y-3 shadow-2xs">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-md bg-[var(--yellow)] font-mono font-medium text-2xs text-[var(--ink)]">
                    STEP A
                  </span>
                  <h4 className="font-bold text-xs sm:text-sm text-[var(--ink)]">
                    Candidate Form Submission &amp; Token Creation
                  </h4>
                </div>
                <span className="text-2xs font-mono font-medium text-[var(--dim)]">Client Forms</span>
              </div>
              <p className="text-xs text-[var(--fg-2)] leading-relaxed">
                When a candidate submits a brochure form on pages like <code className="text-xs font-mono font-medium bg-[var(--canvas-subtle)] px-1.5 py-0.5 rounded border border-[var(--line-2)]">/ai-programme</code> or <code className="text-xs font-mono font-medium bg-[var(--canvas-subtle)] px-1.5 py-0.5 rounded border border-[var(--line-2)]">/ai-course-pune</code>:
              </p>
              <ul className="text-xs text-[var(--fg-2)] list-disc pl-5 space-y-1.5 leading-relaxed">
                <li>Their details are saved to the Leads database.</li>
                <li>A unique 48-hour cryptographic token is created and bound to the document slug <code className="text-xs font-mono font-medium text-[var(--ink)]">{activeSlug}</code>.</li>
                <li>The link is registered in the <strong>Issued Expiring Links Registry</strong> with status <span className="font-bold text-amber-700">PENDING DISPATCH</span>.</li>
                <li>The website confirms their request has been received and lets them know the official PDF will be dispatched shortly.</li>
              </ul>
            </div>

            {/* Step B: 3 Dedicated Variables for this document */}
            <div className="p-5 rounded-xl border border-[var(--line-2)] bg-white space-y-3 shadow-2xs">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-md bg-[var(--yellow)] font-mono font-medium text-2xs text-[var(--ink)]">
                    STEP B
                  </span>
                  <h4 className="font-bold text-xs sm:text-sm text-[var(--ink)]">
                    Dedicated Variables for &quot;{activeTitle}&quot;
                  </h4>
                </div>
                <span className="text-2xs font-mono font-medium text-[var(--dim)]">Global Variables</span>
              </div>
              <p className="text-xs text-[var(--fg-2)] leading-relaxed">
                Each document generates its own dedicated set of 3 dynamic variables. You can copy and paste these into email templates in <strong>Journey &amp; Automations</strong>:
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 pt-1">
                {/* Variable 1 */}
                <div className="p-4 rounded-xl bg-[var(--canvas-subtle)] border border-[var(--line-2)] space-y-2 flex flex-col justify-between">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-3xs font-mono font-medium uppercase tracking-wider text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                        Download Link
                      </span>
                      <button
                        type="button"
                        onClick={() => copyToClipboard(`{{${activeSlug}_url}}`, `${activeSlug}_url`)}
                        className="p-1 rounded hover:bg-white text-[var(--fg-3)] hover:text-[var(--ink)] transition-colors cursor-pointer"
                        title="Copy variable tag"
                      >
                        {copiedSnippet === `${activeSlug}_url` ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                    <code className="block text-xs font-mono font-medium text-[var(--ink)] break-all">
                      {`{{${activeSlug}_url}}`}
                    </code>
                    <p className="text-2xs text-[var(--fg-3)] leading-relaxed">
                      Resolves to the candidate&apos;s unique expiring download link (<code className="text-3xs">/d/TOKEN</code>).
                    </p>
                  </div>
                </div>

                {/* Variable 2 */}
                <div className="p-4 rounded-xl bg-[var(--canvas-subtle)] border border-[var(--line-2)] space-y-2 flex flex-col justify-between">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-3xs font-mono font-medium uppercase tracking-wider text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded border border-blue-200">
                        Protected Reader
                      </span>
                      <button
                        type="button"
                        onClick={() => copyToClipboard(`{{${activeSlug}_view_url}}`, `${activeSlug}_view_url`)}
                        className="p-1 rounded hover:bg-white text-[var(--fg-3)] hover:text-[var(--ink)] transition-colors cursor-pointer"
                        title="Copy variable tag"
                      >
                        {copiedSnippet === `${activeSlug}_view_url` ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                    <code className="block text-xs font-mono font-medium text-[var(--ink)] break-all">
                      {`{{${activeSlug}_view_url}}`}
                    </code>
                    <p className="text-2xs text-[var(--fg-3)] leading-relaxed">
                      Opens the protected view-only canvas reader (<code className="text-3xs">/d/TOKEN?view=1</code>) with download options disabled.
                    </p>
                  </div>
                </div>

                {/* Variable 3 */}
                <div className="p-4 rounded-xl bg-[var(--canvas-subtle)] border border-[var(--line-2)] space-y-2 flex flex-col justify-between">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-3xs font-mono font-medium uppercase tracking-wider text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">
                        Trigger Dispatch
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          copyToClipboard(`{{${activeSlug}_trigger_dispatch_url}}`, `${activeSlug}_trigger_dispatch_url`)
                        }
                        className="p-1 rounded hover:bg-white text-[var(--fg-3)] hover:text-[var(--ink)] transition-colors cursor-pointer"
                        title="Copy variable tag"
                      >
                        {copiedSnippet === `${activeSlug}_trigger_dispatch_url` ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                    <code className="block text-xs font-mono font-medium text-[var(--ink)] break-all">
                      {`{{${activeSlug}_trigger_dispatch_url}}`}
                    </code>
                    <p className="text-2xs text-[var(--fg-3)] leading-relaxed">
                      1-Click webhook URL to automatically mark the link as Dispatched when clicked.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Step C */}
            <div className="p-5 rounded-xl border border-[var(--line-2)] bg-white space-y-3 shadow-2xs">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-md bg-[var(--yellow)] font-mono font-medium text-2xs text-[var(--ink)]">
                    STEP C
                  </span>
                  <h4 className="font-bold text-xs sm:text-sm text-[var(--ink)]">
                    Manual Admin Review &amp; Dispatch
                  </h4>
                </div>
                <span className="text-2xs font-mono font-medium text-[var(--dim)]">Registry Tab</span>
              </div>
              <p className="text-xs text-[var(--fg-2)] leading-relaxed">
                Admins can inspect all requests in the <strong>Issued Expiring Links Registry</strong> tab:
              </p>
              <ul className="text-xs text-[var(--fg-2)] list-disc pl-5 space-y-1.5 leading-relaxed">
                <li>
                  Click the yellow <span className="px-1.5 py-0.5 rounded bg-[var(--yellow)] font-bold text-[var(--ink)] text-2xs">Send PDF</span> button on any candidate row to manually trigger email dispatch.
                </li>
                <li>
                  The badge changes from <span className="px-2 py-0.5 rounded-full font-mono text-3xs font-medium bg-amber-100 text-amber-800">PENDING DISPATCH</span> to <span className="px-2 py-0.5 rounded-full font-mono text-3xs font-medium bg-emerald-100 text-emerald-800">DISPATCHED</span>, recording the admin username and timestamp.
                </li>
              </ul>
            </div>
          </div>
        </section>
      )}

      {/* Section 3: Outside Integration (n8n, Webhooks & WhatsApp) */}
      {(activeSection === 'all' || activeSection === 'outside') && (
        <section className="p-6 rounded-2xl bg-white border border-[var(--line-2)] shadow-2xs space-y-5">
          <div className="flex items-center gap-2.5 border-b border-[var(--line-2)] pb-3">
            <Globe className="w-5 h-5 text-blue-600" />
            <div>
              <h3 className="text-base font-bold text-[var(--ink)]">
                3. Using it Outside (n8n, Webhooks, WhatsApp &amp; CRMs)
              </h3>
              <p className="text-xs text-[var(--fg-3)] mt-0.5">
                Automate message dispatch via external workflows and APIs
              </p>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-[var(--fg-2)] leading-relaxed">
            External automation engines like <strong>n8n</strong>, <strong>Zapier</strong>, or custom WhatsApp Cloud API bots can query pending requests and report dispatch events using our two REST endpoints:
          </p>

          {/* Workflow Steps */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            <div className="p-4 rounded-xl bg-[var(--canvas-subtle)] border border-[var(--line-2)] space-y-1.5">
              <div className="font-bold text-[var(--ink)] flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-mono">1</span>
                <span>Poll Pending Requests</span>
              </div>
              <p className="text-2xs text-[var(--fg-3)] leading-relaxed">
                n8n queries <code className="text-3xs font-mono">/api/documents/requests?slug={activeSlug}&amp;status=pending</code> to get unsent tokens.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-[var(--canvas-subtle)] border border-[var(--line-2)] space-y-1.5">
              <div className="font-bold text-[var(--ink)] flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center text-xs font-mono">2</span>
                <span>Send WhatsApp / Email</span>
              </div>
              <p className="text-2xs text-[var(--fg-3)] leading-relaxed">
                n8n dispatches message to candidate with their personalized <code className="text-3xs font-mono">downloadUrl</code>.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-[var(--canvas-subtle)] border border-[var(--line-2)] space-y-1.5">
              <div className="font-bold text-[var(--ink)] flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-xs font-mono">3</span>
                <span>Confirm Dispatch</span>
              </div>
              <p className="text-2xs text-[var(--fg-3)] leading-relaxed">
                n8n accesses <code className="text-3xs font-mono">triggerDispatchUrl</code> to mark the request as Dispatched.
              </p>
            </div>
          </div>

          {/* Endpoint 1 Box */}
          <div className="rounded-xl border border-[var(--line-2)] overflow-hidden bg-[#081330] text-slate-200">
            <div className="flex items-center justify-between px-4 py-2.5 bg-[#050c20] border-b border-white/10 text-xs font-mono">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-bold text-2xs">
                  GET
                </span>
                <span className="text-white font-semibold">/api/documents/requests?slug={activeSlug}&amp;status=pending</span>
              </div>
              <button
                type="button"
                onClick={() => copyToClipboard(curlGetRequests, 'curl_requests')}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 text-2xs font-mono transition-colors cursor-pointer text-white"
              >
                {copiedSnippet === 'curl_requests' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                <span>Copy cURL</span>
              </button>
            </div>
            <div className="p-4 overflow-x-auto text-xs font-mono text-slate-300">
              <pre>{curlGetRequests}</pre>
            </div>
          </div>

          {/* JSON Response Preview */}
          <div className="rounded-xl border border-[var(--line-2)] overflow-hidden bg-[#081330] text-slate-200">
            <div className="flex items-center justify-between px-4 py-2.5 bg-[#050c20] border-b border-white/10 text-xs font-mono">
              <span className="text-white font-semibold">JSON Response Structure</span>
              <button
                type="button"
                onClick={() => copyToClipboard(samplePendingJson, 'sample_json')}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 text-2xs font-mono transition-colors cursor-pointer text-white"
              >
                {copiedSnippet === 'sample_json' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                <span>Copy JSON</span>
              </button>
            </div>
            <div className="p-4 max-h-56 overflow-y-auto text-xs font-mono text-emerald-400">
              <pre>{samplePendingJson}</pre>
            </div>
          </div>

          {/* Endpoint 2 Box */}
          <div className="rounded-xl border border-[var(--line-2)] overflow-hidden bg-[#081330] text-slate-200">
            <div className="flex items-center justify-between px-4 py-2.5 bg-[#050c20] border-b border-white/10 text-xs font-mono">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-blue-500/20 text-blue-400 font-bold text-2xs">
                  GET / POST
                </span>
                <span className="text-white font-semibold">/api/documents/trigger-dispatch</span>
              </div>
              <button
                type="button"
                onClick={() => copyToClipboard(curlTriggerDispatch, 'curl_trigger')}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 text-2xs font-mono transition-colors cursor-pointer text-white"
              >
                {copiedSnippet === 'curl_trigger' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                <span>Copy 1-Click URL</span>
              </button>
            </div>
            <div className="p-4 overflow-x-auto text-xs font-mono text-slate-300 space-y-3">
              <div>
                <p className="text-slate-400 text-2xs mb-1 font-sans"># Method 1: Instant 1-Click GET from webhook or button:</p>
                <pre>{curlTriggerDispatch}</pre>
              </div>
              <div className="border-t border-white/10 pt-3">
                <p className="text-slate-400 text-2xs mb-1 font-sans"># Method 2: Detailed POST with channel metadata:</p>
                <pre>{curlPostDispatch}</pre>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Section 4: Status Reference & Life Cycle */}
      {(activeSection === 'all' || activeSection === 'reference') && (
        <section className="p-6 rounded-2xl bg-white border border-[var(--line-2)] shadow-2xs space-y-4">
          <div className="flex items-center gap-2.5 border-b border-[var(--line-2)] pb-3">
            <Clock className="w-5 h-5 text-indigo-600" />
            <div>
              <h3 className="text-base font-bold text-[var(--ink)]">
                4. Registry Table Columns &amp; Status Reference
              </h3>
              <p className="text-xs text-[var(--fg-3)] mt-0.5">
                Understand each badge and indicator in the Issued Registry
              </p>
            </div>
          </div>

          <div className="overflow-x-auto border border-[var(--line-2)] rounded-xl bg-white">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-[var(--line-2)] font-mono text-2xs text-[var(--fg-3)] uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-4">Column</th>
                  <th className="py-3 px-4">Badge / State</th>
                  <th className="py-3 px-4">Meaning &amp; System Behavior</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--line-2)] text-xs">
                <tr>
                  <td className="py-3.5 px-4 font-mono font-medium text-[var(--ink)]">DISPATCH</td>
                  <td className="py-3.5 px-4">
                    <span className="px-2 py-0.5 rounded-full font-mono font-medium bg-amber-100 text-amber-800 border border-amber-200 text-2xs">
                      PENDING DISPATCH
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-[var(--fg-2)] leading-relaxed">
                    Token is issued but has not been sent via email or WhatsApp yet. Returned by{' '}
                    <code className="text-xs font-mono font-medium bg-[var(--canvas-subtle)] px-1 py-0.5 rounded">?status=pending</code>.
                  </td>
                </tr>
                <tr>
                  <td className="py-3.5 px-4 font-mono font-medium text-[var(--ink)]">DISPATCH</td>
                  <td className="py-3.5 px-4">
                    <span className="px-2 py-0.5 rounded-full font-mono font-medium bg-emerald-100 text-emerald-800 border border-emerald-200 text-2xs">
                      DISPATCHED
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-[var(--fg-2)] leading-relaxed">
                    Sent to candidate either by admin clicking &quot;Send PDF&quot; or external webhook calling{' '}
                    <code className="text-xs font-mono font-medium bg-[var(--canvas-subtle)] px-1 py-0.5 rounded">/api/documents/trigger-dispatch</code>.
                  </td>
                </tr>
                <tr>
                  <td className="py-3.5 px-4 font-mono font-medium text-[var(--ink)]">LINK STATUS</td>
                  <td className="py-3.5 px-4">
                    <span className="px-2 py-0.5 rounded-full font-mono font-medium bg-emerald-50 text-emerald-700 border border-emerald-200 text-2xs">
                      ACTIVE (7D LEFT)
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-[var(--fg-2)] leading-relaxed">
                    Cryptographic token is unexpired and ready to deliver the document. Displays remaining validity window.
                  </td>
                </tr>
                <tr>
                  <td className="py-3.5 px-4 font-mono font-medium text-[var(--ink)]">LINK STATUS</td>
                  <td className="py-3.5 px-4">
                    <span className="px-2 py-0.5 rounded-full font-mono font-medium bg-rose-50 text-rose-700 border border-rose-200 text-2xs">
                      EXPIRED
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-[var(--fg-2)] leading-relaxed">
                    Configured expiration window passed. Candidate attempting to open the link is blocked with a friendly re-request prompt.
                  </td>
                </tr>
                <tr>
                  <td className="py-3.5 px-4 font-mono font-medium text-[var(--ink)]">LINK STATUS</td>
                  <td className="py-3.5 px-4">
                    <span className="px-2 py-0.5 rounded-full font-mono font-medium bg-neutral-100 text-neutral-600 border border-neutral-300 text-2xs">
                      REVOKED
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-[var(--fg-2)] leading-relaxed">
                    Manually invalidated by an administrator using the revoke action.
                  </td>
                </tr>
                <tr>
                  <td className="py-3.5 px-4 font-mono font-medium text-[var(--ink)]">OPENS &amp; FETCHES</td>
                  <td className="py-3.5 px-4 font-mono font-medium text-2xs">Not opened yet / X opens</td>
                  <td className="py-3.5 px-4 text-[var(--fg-2)] leading-relaxed">
                    Real-time telemetry counter incremented whenever the candidate opens the secure canvas reader or fetches the file.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  )
}
