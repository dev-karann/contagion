'use client'

import React, { useState } from 'react'
import { Code2, Copy, Check, X, Globe, Key } from 'lucide-react'

interface SessionsApiDocsModalProps {
  sessions?: Array<{ id: number; label: string; status: string }>
}

const SAMPLE_SESSIONS_JSON = JSON.stringify(
  {
    success: true,
    count: 1,
    total: 1,
    sessionsCount: 1,
    limit: 50,
    offset: 0,
    summary: {
      totalSessions: 1,
      openSessions: 1,
      fullSessions: 0,
      totalBookings: 1,
      totalAttended: 0,
      totalCancelled: 0,
      byStatus: {
        registered: 1,
        attended: 0,
        cancelled: 0,
      },
    },
    sessions: [
      {
        id: 1,
        label: 'Sat 28 Nov 2026',
        date: '2026-11-28T05:00:00.000Z',
        timeSlot: '09:00 AM - 12:00 PM',
        status: 'open',
        maxCapacity: 16,
        bookingsCount: 1,
        spotsRemaining: 15,
        attendedCount: 0,
        notes: null,
        bookings: [
          {
            id: 1,
            sessionId: 1,
            sessionLabel: 'Sat 28 Nov 2026',
            name: 'Krishna Paralkar',
            email: 'krishna.paralkar@qquench.ai',
            phone: '8390454625',
            background: 'UX and UI designers',
            status: 'registered',
            attended: false,
            passSent: true,
            convertedToStudent: false,
            cancellationReason: null,
            createdAt: '2026-11-26T10:00:00.000Z',
          },
        ],
      },
    ],
  },
  null,
  2
)

const QUERY_PARAMS = [
  {
    name: 'session / sessionId',
    example: 'all (default) | specific session ID (e.g. 1) | comma-separated IDs (1,2)',
  },
  {
    name: 'sessionStatus',
    example: 'all (default) | open | full | completed | cancelled | comma-separated list',
  },
  {
    name: 'status / bookingStatus',
    example: 'all (default) | registered | attended | cancelled | comma-separated list',
  },
  { name: 'email', example: 'Case-insensitive match on attendee email' },
  { name: 'phone', example: 'Match attendee phone or mobile number' },
  { name: 'search', example: 'Case-insensitive search across name, email, phone, background, or session label' },
  { name: 'since / from', example: 'ISO-8601 date string for range filtering (createdAt >= since)' },
  { name: 'until / to', example: 'ISO-8601 date string for range filtering (createdAt <= until)' },
  { name: 'limit / offset', example: 'limit (default 50, max 200), offset (default 0)' },
  { name: 'sort', example: 'desc (default) | asc by createdAt' },
]

export function SessionsApiDocsModal({ sessions = [] }: SessionsApiDocsModalProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [sessionFilter, setSessionFilter] = useState('all')
  const [bookingStatusFilter, setBookingStatusFilter] = useState('all')
  const [sessionStatusFilter, setSessionStatusFilter] = useState('all')
  const [copiedCurl, setCopiedCurl] = useState(false)
  const [copiedJson, setCopiedJson] = useState(false)

  const baseUrl =
    typeof window !== 'undefined' ? window.location.origin : 'https://studioincubator.com'

  const buildQueryUrl = () => {
    if (sessionFilter !== 'all' && bookingStatusFilter === 'all' && sessionStatusFilter === 'all') {
      return `${baseUrl}/api/sessions/${sessionFilter}/bookings`
    }
    const params = new URLSearchParams()
    if (sessionFilter !== 'all') params.set('session', sessionFilter)
    if (bookingStatusFilter !== 'all') params.set('status', bookingStatusFilter)
    if (sessionStatusFilter !== 'all') params.set('sessionStatus', sessionStatusFilter)
    const qs = params.toString()
    return `${baseUrl}/api/sessions${qs ? `?${qs}` : ''}`
  }

  const curlCommand = `curl -X GET "${buildQueryUrl()}" \\\n  -H "x-api-key: YOUR_API_KEY"`

  const copyToClipboard = async (text: string, type: 'curl' | 'json') => {
    try {
      await navigator.clipboard.writeText(text)
      if (type === 'curl') {
        setCopiedCurl(true)
        setTimeout(() => setCopiedCurl(false), 2000)
      } else {
        setCopiedJson(true)
        setTimeout(() => setCopiedJson(false), 2000)
      }
    } catch {
      // ignore clipboard errors
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--line-2)] bg-white hover:bg-slate-50 text-xs font-medium text-[var(--ink)] transition-colors shadow-2xs cursor-pointer"
        title="View Saturday Readiness Sessions REST GET API Documentation & Live Query Builder"
      >
        <Code2 className="w-3.5 h-3.5 text-[var(--fg-2)]" />
        <span>Sessions GET API</span>
      </button>

      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in"
          onClick={() => setIsOpen(false)}
        >
          <div
            className="bg-white rounded-2xl border border-[var(--line-2)] shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="px-6 py-4 border-b border-[var(--line-2)] flex items-start justify-between bg-slate-50/70">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[var(--yellow)] text-[var(--ink)] border border-amber-300">
                    <Globe className="w-3 h-3" />
                    External Automations &amp; Webhooks
                  </span>
                </div>
                <h2 className="text-lg font-bold text-[var(--ink)] tracking-tight">
                  Saturday Readiness Sessions GET API
                </h2>
                <p className="text-xs text-[var(--fg-2)] mt-0.5">
                  Read-only REST GET endpoint returning Saturday sessions, seat capacities, and nested attendee bookings for n8n, Zapier, and CRMs.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-lg text-[var(--dim)] hover:text-[var(--ink)] hover:bg-slate-200/60 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="p-6 overflow-y-auto space-y-5 text-xs">
              {/* Auth & Endpoints Box */}
              <div className="p-3.5 rounded-xl bg-slate-50 border border-[var(--line-2)] space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-[var(--ink)] font-medium">
                    <Key className="w-3.5 h-3.5 text-amber-600" />
                    <span>Auth:</span>
                    <code className="px-1.5 py-0.5 rounded bg-white border border-[var(--line-2)] font-mono text-[11px]">
                      x-api-key
                    </code>
                    <span className="text-[var(--dim)]">or</span>
                    <code className="px-1.5 py-0.5 rounded bg-white border border-[var(--line-2)] font-mono text-[11px]">
                      Bearer
                    </code>
                    <span className="text-[var(--fg-2)]">
                      (required scope: <code className="font-mono font-semibold text-[var(--ink)]">sessions:read</code>)
                    </span>
                  </div>
                  <span className="text-[11px] text-[var(--dim)]">Admin session cookie auto-authorized</span>
                </div>
                <div className="text-[11px] text-[var(--fg-2)] flex flex-wrap items-center gap-1.5">
                  <span>Endpoints:</span>
                  <code className="px-1.5 py-0.5 rounded bg-white border border-[var(--line-2)] font-mono text-[10.5px]">
                    GET /api/sessions
                  </code>
                  <code className="px-1.5 py-0.5 rounded bg-white border border-[var(--line-2)] font-mono text-[10.5px]">
                    GET /api/sessions/:id
                  </code>
                  <code className="px-1.5 py-0.5 rounded bg-white border border-[var(--line-2)] font-mono text-[10.5px]">
                    GET /api/sessions/:id/bookings
                  </code>
                </div>
              </div>

              {/* Live Query Builder */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-[var(--ink)]">Live Query Builder &amp; Filter</h3>
                  <button
                    type="button"
                    onClick={() => {
                      setSessionFilter('all')
                      setBookingStatusFilter('all')
                      setSessionStatusFilter('all')
                    }}
                    className="text-[11px] text-[var(--blue-link)] hover:underline cursor-pointer"
                  >
                    Reset filters
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-medium text-[var(--fg-2)] mb-1">
                      Filter by Session Date:
                    </label>
                    <select
                      value={sessionFilter}
                      onChange={(e) => setSessionFilter(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] focus:border-[var(--yellow)] focus:outline-none"
                    >
                      <option value="all">all (All sessions + nested bookings)</option>
                      {sessions.map((s) => (
                        <option key={s.id} value={String(s.id)}>
                          #{s.id} · {s.label} ({s.status})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-[var(--fg-2)] mb-1">
                      Booking Status:
                    </label>
                    <select
                      value={bookingStatusFilter}
                      onChange={(e) => setBookingStatusFilter(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] focus:border-[var(--yellow)] focus:outline-none"
                    >
                      <option value="all">all (Any booking status)</option>
                      <option value="registered">registered (Confirmed, pending check-in)</option>
                      <option value="attended">attended (Checked in at studio)</option>
                      <option value="cancelled">cancelled (Rejected / Cancelled)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-[var(--fg-2)] mb-1">
                      Session Status:
                    </label>
                    <select
                      value={sessionStatusFilter}
                      onChange={(e) => setSessionStatusFilter(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] focus:border-[var(--yellow)] focus:outline-none"
                    >
                      <option value="all">all (Any session status)</option>
                      <option value="open">open</option>
                      <option value="full">full</option>
                      <option value="completed">completed</option>
                      <option value="cancelled">cancelled</option>
                    </select>
                  </div>
                </div>

                {/* Live cURL Output */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                      GET
                    </span>
                    <button
                      type="button"
                      onClick={() => copyToClipboard(curlCommand, 'curl')}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--fg-2)] hover:text-[var(--ink)] cursor-pointer"
                    >
                      {copiedCurl ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                          <span className="text-emerald-700">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy cURL</span>
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="p-3.5 rounded-xl bg-[#081330] text-[#c9d2e3] font-mono text-[11px] overflow-x-auto leading-relaxed">
                    {curlCommand}
                  </pre>
                </div>
              </div>

              {/* Query Params Table */}
              <div className="space-y-2">
                <h3 className="font-semibold text-[var(--ink)]">Supported Query Parameters (GET)</h3>
                <div className="border border-[var(--line-2)] rounded-xl overflow-hidden">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-[var(--line-2)] text-[10px] font-mono uppercase text-[var(--fg-3)]">
                        <th className="px-3 py-2">Parameter</th>
                        <th className="px-3 py-2">Description &amp; Values</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--line-2)] text-[11px]">
                      {QUERY_PARAMS.map((qp) => (
                        <tr key={qp.name}>
                          <td className="px-3 py-2 font-mono font-semibold text-[var(--ink)] whitespace-nowrap">
                            {qp.name}
                          </td>
                          <td className="px-3 py-2 text-[var(--fg-2)]">{qp.example}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Sample JSON Output */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-[var(--ink)]">Sample JSON Response</h3>
                  <button
                    type="button"
                    onClick={() => copyToClipboard(SAMPLE_SESSIONS_JSON, 'json')}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--fg-2)] hover:text-[var(--ink)] cursor-pointer"
                  >
                    {copiedJson ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span className="text-emerald-700">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy JSON</span>
                      </>
                    )}
                  </button>
                </div>
                <pre className="p-3.5 rounded-xl bg-slate-900 text-slate-200 font-mono text-[10.5px] overflow-x-auto max-h-60 leading-relaxed">
                  {SAMPLE_SESSIONS_JSON}
                </pre>
              </div>
            </div>

            {/* Footer */}
            <div className="px-6 py-3 border-t border-[var(--line-2)] bg-slate-50 flex items-center justify-between">
              <span className="text-[11px] text-[var(--dim)]">
                Studio Incubator Admissions &amp; Saturday Sessions API
              </span>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="px-4 py-1.5 rounded-xl bg-[var(--ink)] text-white text-xs font-semibold hover:bg-slate-800 transition-colors cursor-pointer"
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
