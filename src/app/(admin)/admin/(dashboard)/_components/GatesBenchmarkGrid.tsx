import React from 'react'
import Link from 'next/link'
import { ChevronRight } from 'lucide-react'

export interface GateMetric {
  id: number
  key: string
  stage: string
  name: string
  passedCount: number
  totalCount: number
  passRate: number
}

export interface GatesBenchmarkGridProps {
  gates: GateMetric[]
}

export const GatesBenchmarkGrid: React.FC<GatesBenchmarkGridProps> = ({ gates }) => {
  return (
    <div className="bg-white border border-[var(--line-2)] rounded-xl p-3.5 sm:p-4 shadow-2xs">
      <div className="flex items-center justify-between pb-2 mb-2.5 border-b border-[var(--line-2)]">
        <div>
          <h3 className="text-xs font-semibold text-[var(--ink)]">
            Selection Gates 1–8 Framework
          </h3>
          <p className="text-[11px] text-[var(--fg-3)]">
            Live candidate qualification across the 8 evaluation checkpoints.
          </p>
        </div>
        <Link
          href="/admin/students"
          className="text-[11.5px] font-medium text-[var(--ink)] hover:underline inline-flex items-center gap-0.5"
        >
          <span>Gate Details</span>
          <ChevronRight className="w-3 h-3" />
        </Link>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {gates.map((g) => (
          <div
            key={g.id}
            className="p-2.5 rounded-lg bg-slate-50/70 border border-[var(--line-2)] flex flex-col justify-between hover:bg-slate-100/60 transition-colors"
          >
            <div className="flex items-center justify-between mb-1">
              <span className="font-mono text-[10px] font-semibold text-[var(--fg-3)]">
                {g.stage}
              </span>
              <span className={`text-[10.5px] font-bold ${g.passRate > 0 ? 'text-emerald-700' : 'text-[var(--dim)]'}`}>
                {g.passRate}%
              </span>
            </div>
            <p className="text-xs font-semibold text-[var(--ink)] truncate" title={g.name}>
              {g.name}
            </p>
            <div className="flex items-center justify-between mt-1 text-[10.5px] text-[var(--fg-3)]">
              <span>{g.passedCount} passed</span>
              <span>of {g.totalCount}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default GatesBenchmarkGrid
