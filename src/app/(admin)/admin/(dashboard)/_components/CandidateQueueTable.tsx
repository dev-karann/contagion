import React from 'react'
import Link from 'next/link'
import {
  ChevronRight,
  Video,
  CheckCircle2,
  Clock,
  ArrowRight,
} from 'lucide-react'

export interface CandidateQueueItem {
  id: number
  name: string
  email: string
  phone: string | null
  background: string | null
  status: string
  creditsEarned: number
  seatConfirmed: boolean
  hasVideo: boolean
  appliedDate?: string | Date | null
}

export interface CandidateQueueTableProps {
  candidates: CandidateQueueItem[]
  totalCandidates: number
}

export const CandidateQueueTable: React.FC<CandidateQueueTableProps> = ({
  candidates,
  totalCandidates,
}) => {
  return (
    <div className="bg-white border border-[var(--line-2)] rounded-xl shadow-2xs overflow-hidden">
      <div className="p-3.5 sm:p-4 border-b border-[var(--line-2)] flex items-center justify-between">
        <div>
          <h3 className="text-xs font-semibold text-[var(--ink)]">
            Active Candidates Queue
          </h3>
          <p className="text-[11px] text-[var(--fg-3)]">
            Latest applicants progressing through Cohort 1 admissions.
          </p>
        </div>
        <Link
          href="/admin/students"
          className="text-[11.5px] font-medium text-[var(--ink)] hover:underline inline-flex items-center gap-0.5"
        >
          <span>View All ({totalCandidates})</span>
          <ChevronRight className="w-3 h-3" />
        </Link>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="bg-slate-50/80 border-b border-[var(--line-2)] text-[var(--fg-3)] font-medium text-[11px]">
              <th className="py-2 px-3.5">Candidate</th>
              <th className="py-2 px-3">Background</th>
              <th className="py-2 px-3">Status</th>
              <th className="py-2 px-3">Assessment</th>
              <th className="py-2 px-3">Credits</th>
              <th className="py-2 px-3.5 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--line-2)]">
            {candidates.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-[var(--dim)]">
                  No registered candidates found in database.
                </td>
              </tr>
            ) : (
              candidates.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50/60 transition-colors">
                  <td className="py-2.5 px-3.5">
                    <div className="font-semibold text-[var(--ink)] leading-tight">
                      {c.name}
                    </div>
                    <div className="text-[10.5px] text-[var(--dim)] mt-0.5">
                      {c.email}
                    </div>
                  </td>
                  <td className="py-2.5 px-3 text-[11px] text-[var(--fg-2)] max-w-[130px] truncate" title={c.background || '—'}>
                    {c.background || '—'}
                  </td>
                  <td className="py-2.5 px-3">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10.5px] font-medium capitalize ${
                        c.status === 'enrolled'
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                          : c.status === 'selected'
                          ? 'bg-[var(--yellow)]/30 text-[var(--ink)] border border-[var(--yellow)]'
                          : c.status === 'under_review'
                          ? 'bg-amber-50 text-amber-800 border border-amber-200'
                          : 'bg-slate-100 text-slate-700 border border-slate-200'
                      }`}
                    >
                      {c.status.replace(/_/g, ' ')}
                    </span>
                  </td>
                  <td className="py-2.5 px-3">
                    {c.hasVideo ? (
                      <span className="inline-flex items-center gap-1 text-[10.5px] text-purple-700 font-medium">
                        <Video className="w-3 h-3 text-purple-600" />
                        <span>Video Ready</span>
                      </span>
                    ) : (
                      <span className="text-[10.5px] text-[var(--dim)] flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        <span>Pending</span>
                      </span>
                    )}
                  </td>
                  <td className="py-2.5 px-3 font-semibold text-[var(--ink)] text-[11.5px]">
                    ₹{(c.creditsEarned || 0).toLocaleString('en-IN')}
                  </td>
                  <td className="py-2.5 px-3.5 text-right">
                    <Link
                      href={`/admin/students/${c.id}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[var(--canvas-subtle)] hover:bg-[var(--yellow)] hover:text-[var(--ink)] text-[var(--ink)] font-semibold text-[11px] transition-colors"
                    >
                      <span>Review</span>
                      <ArrowRight className="w-2.5 h-2.5" />
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default CandidateQueueTable
