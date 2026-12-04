'use client'

import React, { useState } from 'react'
import { Code2, Copy, Check, X, Globe, Key, Layers } from 'lucide-react'

const SAMPLE_FORMS_JSON = JSON.stringify(
  {
    success: true,
    count: 1,
    total: 7,
    formsCount: 1,
    limit: 50,
    offset: 0,
    summary: {
      totalSubmissions: 7,
      byForm: {
        programme_guide: 7,
        contact: 0,
        session_booking: 0,
      },
      byStatus: {
        new: 7,
      },
    },
    forms: [
      {
        slug: 'programme_guide',
        name: 'Programme Guide / Syllabus Download',
        route: '/ai-programme',
        status: 'Live',
        submissionsCount: 7,
        submissions: [
          {
            id: 1,
            formName: 'programme_guide',
            formTitle: 'Programme Guide / Syllabus Download',
            formRoute: '/ai-programme',
            status: 'new',
            name: 'Aarav Sharma',
            email: 'aarav@example.com',
            phone: '+91 98765 43210',
            data: {
              name: 'Aarav Sharma',
              email: 'aarav@example.com',
              phone: '+91 98765 43210',
              background: 'UX & UI Designers',
              utm_source: 'google',
              downloadToken: 'tok_abc123xyz',
              downloadUrl: 'https://studioincubator.com/documents/view/programme-guide?token=...',
            },
            createdAt: '2026-11-26T08:00:00.000Z',
          },
        ],
      },
    ],
    submissions: [
      {
        id: 1,
        formName: 'programme_guide',
        formTitle: 'Programme Guide / Syllabus Download',
        formRoute: '/ai-programme',
        status: 'new',
        name: 'Aarav Sharma',
        email: 'aarav@example.com',
        phone: '+91 98765 43210',
        data: {
          name: 'Aarav Sharma',
          email: 'aarav@example.com',
          phone: '+91 98765 43210',
          background: 'UX & UI Designers',
        },
        createdAt: '2026-11-26T08:00:00.000Z',
      },
    ],
  },
  null,
  2
)

const QUERY_PARAMS = [
  {
    name: 'form / slug',
    example: 'all (default) | contact | session_booking | programme_guide | create_account | comma-separated list',
  },
  {
    name: 'status',
    example: 'all (default) | new | contacted | converted | closed | archived | comma-separated list',
  },
  { name: 'email', example: 'Direct case-insensitive match on submitter email' },
  { name: 'phone', example: 'Match phone, mobile, or WhatsApp number' },
  { name: 'search', example: 'Case-insensitive search across name, email, phone, message, or topic' },
  { name: 'since / from', example: 'ISO-8601 date string for range filtering (createdAt >= since)' },
  { name: 'until / to', example: 'ISO-8601 date string for range filtering (createdAt <= until)' },
  { name: 'limit / offset', example: 'limit (default 50, max 200), offset (default 0)' },
  { name: 'sort', example: 'desc (default) | asc by createdAt' },
]

export function FormsApiDocsModal() {
  const [isOpen, setIsOpen] = useState(false)
  const [formFilter, setFormFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [copiedKey, setCopiedKey] = useState<string | null>(null)

  const queryParts: string[] = []
  if (formFilter !== 'all') queryParts.push(`form=${formFilter}`)
  if (statusFilter !== 'all') queryParts.push(`status=${statusFilter}`)

  const endpointPath =
    queryParts.length > 0
      ? `/api/forms/submissions?${queryParts.join('&')}`
      : '/api/forms/submissions'

  const curlGetCommand = `curl -X GET "https://www.studioincubator.com${endpointPath}" \\
  -H "x-api-key: YOUR_API_KEY" \\
  -H "Accept: application/json"`

  const copyText = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedKey(label)
      setTimeout(() => setCopiedKey(null), 2000)
    } catch {
      // Ignore clipboard permission errors
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-medium bg-white border border-[var(--line-2)] text-[var(--ink)] hover:border-[var(--ink)] transition-colors shadow-2xs cursor-pointer shrink-0"
        title="View Form Submissions REST GET API for n8n, Zapier & automations"
      >
        <Code2 className="w-3.5 h-3.5 text-[var(--fg-2)]" />
        <span>Forms GET API</span>
      </button>

      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="forms-api-docs-title"
        >
          <div className="bg-white border border-[var(--line-2)] rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-[var(--line-2)] bg-[var(--canvas-subtle)]">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-2xs font-mono font-medium bg-[var(--yellow)] text-[var(--ink)]">
                  <Globe className="w-3 h-3" />
                  <span>External Automation &amp; Webhook API</span>
                </div>
                <h2
                  id="forms-api-docs-title"
                  className="text-lg font-bold text-[var(--ink)] tracking-tight"
                >
                  Website Forms GET API
                </h2>
                <p className="text-xs text-[var(--fg-2)]">
                  Query form submissions, leads, and nested forms data for external automations (n8n, Zapier, CRMs).
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-lg text-[var(--fg-3)] hover:text-[var(--ink)] hover:bg-white border border-transparent hover:border-[var(--line-2)] transition-colors cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-5 text-xs font-sans">
              {/* Endpoint Overview & Auth Notice */}
              <div className="space-y-3 p-3.5 rounded-xl bg-[var(--canvas-subtle)] border border-[var(--line-2)]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-[var(--fg-2)]">
                    <Key className="w-3.5 h-3.5 text-[var(--ink)]" />
                    <span>
                      Auth:{' '}
                      <code className="font-mono text-[var(--ink)] bg-white px-1.5 py-0.5 rounded border border-slate-200">
                        x-api-key
                      </code>{' '}
                      or{' '}
                      <code className="font-mono text-[var(--ink)] bg-white px-1.5 py-0.5 rounded border border-slate-200">
                        Bearer
                      </code>{' '}
                      (scope:{' '}
                      <code className="font-mono font-semibold text-[var(--ink)]">
                        forms:read
                      </code>
                      )
                    </span>
                  </div>
                  <span className="text-2xs text-[var(--fg-3)] font-mono">
                    Admin session cookie auto-authorized
                  </span>
                </div>

                <div className="text-2xs text-[var(--fg-2)] pt-1 border-t border-[var(--line-2)]">
                  Aliases supported:{' '}
                  <code className="font-mono text-[var(--ink)] bg-white px-1.5 py-0.5 rounded">
                    /api/forms/submissions
                  </code>
                  ,{' '}
                  <code className="font-mono text-[var(--ink)] bg-white px-1.5 py-0.5 rounded">
                    /api/forms/requests
                  </code>
                  , and direct form routes:{' '}
                  <code className="font-mono text-[var(--ink)] bg-white px-1.5 py-0.5 rounded">
                    /api/forms/:slug/submissions
                  </code>
                  .
                </div>
              </div>

              {/* Interactive Query Builder */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[var(--ink)]">
                    Live Query Builder &amp; Form Filter:
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setFormFilter('all')
                      setStatusFilter('all')
                    }}
                    className="text-2xs text-blue-700 hover:underline cursor-pointer"
                  >
                    Reset filters
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-2xs font-medium text-[var(--fg-2)] mb-1">
                      Filter by Form / Slug:
                    </label>
                    <select
                      value={formFilter}
                      onChange={(e) => setFormFilter(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg border border-[var(--line-2)] bg-white text-xs font-mono text-[var(--ink)] focus:outline-none"
                    >
                      <option value="all">all (Return all forms with nested submissions)</option>
                      <option value="contact">contact (Website Contact Form)</option>
                      <option value="session_booking">session_booking (Saturday Session Booking)</option>
                      <option value="create_account">create_account (Create Account / Request Access)</option>
                      <option value="programme_guide">programme_guide (Programme Guide Download)</option>
                      <option value="login">login (Student Portal Login)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-2xs font-medium text-[var(--fg-2)] mb-1">
                      Filter by Status:
                    </label>
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg border border-[var(--line-2)] bg-white text-xs font-mono text-[var(--ink)] focus:outline-none"
                    >
                      <option value="all">all (Any lead status)</option>
                      <option value="new">new (Uncontacted inquiries)</option>
                      <option value="contacted">contacted (Outreach initiated)</option>
                      <option value="converted">converted (Enrolled or completed)</option>
                      <option value="closed">closed (Archived / completed)</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* cURL GET Request Snippet */}
              <div className="space-y-2">
                <div className="flex items-center justify-between border-b border-[var(--line-2)] pb-1.5">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded text-2xs font-mono font-bold bg-blue-600 text-white">
                      GET
                    </span>
                    <span className="font-mono text-2xs text-[var(--fg-2)] truncate max-w-sm">
                      {endpointPath}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => copyText(curlGetCommand, 'curl')}
                    className="inline-flex items-center gap-1 text-2xs font-medium text-[var(--ink)] hover:text-blue-700 cursor-pointer"
                  >
                    {copiedKey === 'curl' ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span className="text-emerald-700 font-semibold">Copied cURL</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-[var(--fg-3)]" />
                        <span>Copy cURL</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="relative">
                  <pre className="p-3.5 rounded-xl bg-[var(--midnight,#081330)] text-slate-100 font-mono text-[11px] leading-relaxed overflow-x-auto">
                    {curlGetCommand}
                  </pre>
                </div>
              </div>

              {/* Supported Query Parameters Table */}
              <div className="space-y-2">
                <span className="font-semibold text-[var(--ink)]">
                  Supported Query Parameters (GET):
                </span>
                <div className="border border-[var(--line-2)] rounded-xl overflow-hidden">
                  <table className="w-full text-left text-2xs border-collapse">
                    <thead className="bg-slate-50 border-b border-[var(--line-2)] font-mono text-[10px] text-[var(--dim)] uppercase">
                      <tr>
                        <th className="py-2 px-3 font-semibold">Parameter</th>
                        <th className="py-2 px-3 font-semibold">Description &amp; Values</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--line-2)]">
                      {QUERY_PARAMS.map((p) => (
                        <tr key={p.name} className="hover:bg-slate-50/50">
                          <td className="py-2 px-3 font-mono font-medium text-[var(--ink)] whitespace-nowrap">
                            {p.name}
                          </td>
                          <td className="py-2 px-3 text-[var(--fg-2)] font-mono text-[11px]">
                            {p.example}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Nested Response Preview */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-blue-600" />
                    <span className="font-semibold text-[var(--ink)]">
                      Nested Form Submissions Response Shape:
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyText(SAMPLE_FORMS_JSON, 'json')}
                    className="inline-flex items-center gap-1 text-2xs font-medium text-[var(--ink)] hover:text-blue-700 cursor-pointer"
                  >
                    {copiedKey === 'json' ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span className="text-emerald-700 font-semibold">Copied JSON</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-[var(--fg-3)]" />
                        <span>Copy Sample</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="relative">
                  <pre className="p-3.5 rounded-xl bg-slate-900 text-slate-100 font-mono text-[10.5px] leading-relaxed max-h-56 overflow-y-auto">
                    {SAMPLE_FORMS_JSON}
                  </pre>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-between px-6 py-3 border-t border-[var(--line-2)] bg-[var(--canvas-subtle)] text-2xs text-[var(--fg-2)]">
              <span>
                Studio Incubator Admissions &amp; Inbound Automation Engine
              </span>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="px-4 py-1.5 rounded-lg bg-[var(--ink)] text-white font-semibold hover:bg-blue-950 transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
