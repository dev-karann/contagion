import React from 'react'
import Link from 'next/link'
import {
  AlertCircle,
  Video,
  Clock,
  ArrowRight,
  CheckCircle2,
  UserCheck,
} from 'lucide-react'

export interface TriageItem {
  id: number
  name: string
  email: string
  background: string | null
  status: string
  hasVideo: boolean
  needsVideoScoring: boolean
  needsVerification: boolean
  appliedDate?: string | Date | null
}

export interface AdmissionsTriageDeckProps {
  items: TriageItem[]
}

export const AdmissionsTriageDeck: React.FC<AdmissionsTriageDeckProps> = ({ items }) => {
  return (
    <div className="bg-white border border-[var(--line-2)] rounded-xl p-3.5 sm:p-4 shadow-2xs">
      <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-[var(--line-2)]">
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded-md bg-amber-100 flex items-center justify-center text-amber-800">
            <AlertCircle className="w-3.5 h-3.5" />
          </div>
          <span className="text-xs font-semibold text-[var(--ink)]">Admissions Action Queue</span>
          {items.length > 0 && (
            <span className="text-[10px] px-1.5 py-0.2 rounded-full font-semibold bg-amber-100 text-amber-900 border border-amber-200">
              {items.length} {items.length === 1 ? 'task' : 'tasks'}
            </span>
          )}
        </div>
        <span className="text-[11px] text-[var(--fg-3)]">Pending staff evaluation</span>
      </div>

      {items.length === 0 ? (
        <div className="py-5 px-3 rounded-lg bg-slate-50/70 border border-dashed border-[var(--line-2)] flex items-center justify-center gap-2 text-xs text-emerald-800">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span className="font-medium">All candidate assessments &amp; verifications are up to date!</span>
        </div>
      ) : (
        <div className="space-y-2">
          {items.map((item) => (
            <div
              key={item.id}
              className="p-2.5 sm:p-3 rounded-lg bg-amber-50/40 border border-amber-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 transition-all hover:bg-amber-50/70"
            >
              <div className="flex items-start gap-2.5 min-w-0">
                <div className="w-7 h-7 rounded-full bg-[var(--ink)] text-yellow text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  {item.name.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-semibold text-[var(--ink)] truncate">
                      {item.name}
                    </span>
                    {item.hasVideo && (
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.2 rounded text-[10px] font-medium bg-purple-100 text-purple-800 border border-purple-200">
                        <Video className="w-2.5 h-2.5" />
                        <span>Video Ready</span>
                      </span>
                    )}
                    {item.needsVerification && (
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.2 rounded text-[10px] font-medium bg-blue-100 text-blue-800 border border-blue-200">
                        <UserCheck className="w-2.5 h-2.5" />
                        <span>Needs Verification</span>
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-[var(--fg-2)] truncate mt-0.5">
                    {item.background || item.email}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                <Link
                  href={`/admin/students/${item.id}`}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[var(--yellow)] hover:bg-[#fff940] text-[var(--ink)] text-[11.5px] font-bold transition-colors shadow-2xs"
                >
                  <span>Score Dossier</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default AdmissionsTriageDeck
