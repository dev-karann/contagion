'use client'

import React from 'react'
import { Pencil } from 'lucide-react'
import { GatesProgress } from '../../../_actions/studentAdminActions'

export interface GatesTabProps {
  gates: GatesProgress
  isEditMode: boolean
  setIsEditMode: (val: boolean) => void
  handleToggleGate: (gateKey: keyof GatesProgress) => void
  notify: (type: 'success' | 'error' | 'info', text: string) => void
}

export const GatesTab: React.FC<GatesTabProps> = ({
  gates,
  isEditMode,
  setIsEditMode,
  handleToggleGate,
  notify,
}) => {
  return (
    <div className="bg-white rounded-xl border border-[var(--line-2)] p-6 shadow-2xs space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-[var(--line-2)] gap-3">
        <div>
          <h2 className="text-base font-semibold text-[var(--ink)] tracking-tight">
            Selection Gates 1–8 Matrix
          </h2>
          <p className="text-xs text-[var(--fg-2)] mt-0.5">
            Interactive evaluation matrix with auto-synced milestone credits.
          </p>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <span className="text-xs px-2.5 py-1 rounded-full bg-[var(--ink)] text-[var(--yellow)] font-medium">
            {Object.values(gates).filter(Boolean).length}/8 Cleared
          </span>
          {!isEditMode && (
            <button
              type="button"
              onClick={() => {
                setIsEditMode(true)
                notify('info', 'Edit mode activated for Selection Gates.')
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl border border-[var(--line-2)] bg-white hover:bg-slate-50 text-xs font-semibold text-[var(--ink)] transition-colors cursor-pointer shadow-2xs"
            >
              <Pencil className="w-3.5 h-3.5 text-[var(--ink)]" />
              <span>Edit Gates</span>
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
        {[
          {
            key: 'gate1_aptitude' as const,
            number: 1,
            title: 'Aptitude & Self-Check',
            desc: 'Design curiosity & logic assessment.',
            bonus: '+₹2,000 Bonus',
          },
          {
            key: 'gate2_creative' as const,
            number: 2,
            title: 'Creative Thinking Task',
            desc: 'Problem breakdown & prompt intuition.',
            bonus: null,
          },
          {
            key: 'gate3_speaking' as const,
            number: 3,
            title: 'Speaking Task',
            desc: 'Short video self-introduction & motivation.',
            bonus: '+₹2,000 Bonus',
          },
          {
            key: 'gate4_literacy' as const,
            number: 4,
            title: 'AI Literacy Baseline',
            desc: 'Practical usage with LLMs and UX software.',
            bonus: null,
          },
          {
            key: 'gate5_readiness' as const,
            number: 5,
            title: 'Saturday Readiness',
            desc: 'In-person studio session attendance in Pune.',
            bonus: '+₹2,000 Bonus',
          },
          {
            key: 'gate6_interview' as const,
            number: 6,
            title: 'Faculty Interview',
            desc: 'Deep-dive 1-on-1 on portfolio & pod fit.',
            bonus: null,
          },
          {
            key: 'gate7_technical' as const,
            number: 7,
            title: 'Technical Foundations',
            desc: 'Readiness evaluation of hardware & studio tools.',
            bonus: null,
          },
          {
            key: 'gate8_board' as const,
            number: 8,
            title: 'Admissions Board',
            desc: 'Final consensus to extend formal seat offer.',
            bonus: null,
          },
        ].map((gate) => {
          const isChecked = Boolean(gates[gate.key])
          return (
            <div
              key={gate.key}
              onClick={() => isEditMode && handleToggleGate(gate.key)}
              className={`p-3.5 rounded-xl border transition-colors select-none flex items-start gap-2.5 ${
                !isEditMode
                  ? 'cursor-not-allowed opacity-90'
                  : 'cursor-pointer hover:border-[var(--ink)]'
              } ${
                isChecked
                  ? 'border-[var(--yellow)] bg-[var(--yellow)]/10'
                  : 'border-[var(--line-2)] bg-white hover:bg-slate-50'
              }`}
            >
              <input
                type="checkbox"
                checked={isChecked}
                readOnly
                disabled={!isEditMode}
                className="w-4 h-4 mt-0.5 rounded border-slate-300 text-[var(--ink)] focus:ring-0 focus:border-[var(--yellow)] disabled:cursor-not-allowed"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-1.5">
                  <span className="text-xs font-semibold text-[var(--ink)]">
                    Gate {gate.number}: {gate.title}
                  </span>
                  {gate.bonus && (
                    <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-[var(--yellow)] text-[var(--ink)] font-semibold shrink-0">
                      {gate.bonus}
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-[var(--fg-2)] mt-0.5">{gate.desc}</p>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
