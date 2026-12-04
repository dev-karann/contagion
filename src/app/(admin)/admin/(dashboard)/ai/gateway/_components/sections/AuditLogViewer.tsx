'use client'

import React, { useState } from 'react'
import { Activity, RefreshCw, CheckCircle2, AlertCircle, XCircle } from 'lucide-react'
import { type AuditLogItem } from '../types'
import { getAiAuditLogs } from '@/app/(admin)/_actions/aiAuditActions'

interface AuditLogViewerProps {
  initialLogs: AuditLogItem[]
}

export function AuditLogViewer({ initialLogs }: AuditLogViewerProps) {
  const [logs, setLogs] = useState<AuditLogItem[]>(initialLogs)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [selectedDetails, setSelectedDetails] = useState<Record<string, any> | null>(null)

  const handleRefresh = async () => {
    setIsRefreshing(true)
    try {
      const res = await getAiAuditLogs(50)
      if (res.success && res.data) {
        setLogs(res.data as any)
      }
    } finally {
      setIsRefreshing(false)
    }
  }

  const renderStatusBadge = (status: string) => {
    switch (status) {
      case 'success':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-2xs font-mono font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
            SUCCESS
          </span>
        )
      case 'denied':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-2xs font-mono font-medium bg-amber-50 text-amber-700 border border-amber-200">
            <AlertCircle className="w-3 h-3 text-amber-600" />
            DENIED
          </span>
        )
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-2xs font-mono font-medium bg-rose-50 text-rose-700 border border-rose-200">
            <XCircle className="w-3 h-3 text-rose-600" />
            ERROR
          </span>
        )
    }
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6">
      <div className="flex items-center justify-between pb-5 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-50 border border-purple-200 flex items-center justify-center text-purple-700">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-ink">AI Telemetry & Request Stream</h2>
            <p className="text-xs text-slate-500">
              Live audit stream of all MCP tool calls and REST gateway actions executed by external AI clients.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={isRefreshing}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      <div className="pt-5 overflow-x-auto">
        {logs.length === 0 ? (
          <div className="text-center py-10 px-4 text-xs text-slate-400 font-mono">
            No gateway activity logged yet. Connect an MCP agent to see real-time calls.
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 text-2xs font-mono uppercase tracking-wider text-slate-400">
                <th className="pb-3 font-semibold">Timestamp</th>
                <th className="pb-3 font-semibold">Action / Tool</th>
                <th className="pb-3 font-semibold">Status</th>
                <th className="pb-3 font-semibold">Endpoint</th>
                <th className="pb-3 font-semibold">Key / Client</th>
                <th className="pb-3 text-right font-semibold">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50/60 transition-colors">
                  <td className="py-3 pr-4 font-mono text-slate-500">
                    {new Date(log.createdAt).toLocaleTimeString('en-GB', {
                      hour: '2-digit',
                      minute: '2-digit',
                      second: '2-digit',
                    })}
                  </td>
                  <td className="py-3 pr-4">
                    <code className="font-mono font-semibold text-ink bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                      {log.action}
                    </code>
                  </td>
                  <td className="py-3 pr-4">{renderStatusBadge(log.status)}</td>
                  <td className="py-3 pr-4 font-mono text-slate-500">{log.endpoint}</td>
                  <td className="py-3 pr-4 text-slate-700">
                    {log.keyName || <span className="text-slate-400 italic">Unidentified / IP</span>}
                  </td>
                  <td className="py-3 text-right">
                    {log.details && Object.keys(log.details).length > 0 ? (
                      <button
                        type="button"
                        onClick={() => setSelectedDetails(log.details)}
                        className="text-2xs font-mono text-blue-600 hover:underline"
                      >
                        Inspect
                      </button>
                    ) : (
                      <span className="text-slate-400 text-2xs font-mono">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Details Modal */}
      {selectedDetails && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-slate-200 space-y-4">
            <h3 className="text-sm font-bold text-ink">Payload Details</h3>
            <pre className="p-3 rounded-xl bg-slate-900 text-slate-100 text-xs font-mono overflow-auto max-h-72">
              {JSON.stringify(selectedDetails, null, 2)}
            </pre>
            <div className="text-right">
              <button
                type="button"
                onClick={() => setSelectedDetails(null)}
                className="px-4 py-1.5 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
