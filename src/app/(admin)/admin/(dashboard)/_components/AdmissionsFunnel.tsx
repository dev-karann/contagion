import React from 'react'
import Link from 'next/link'
import {
  UserCheck,
  ClipboardCheck,
  Video,
  Award,
  CheckCircle2,
  ChevronRight,
} from 'lucide-react'

export interface AdmissionsFunnelProps {
  registeredCount: number
  checklistCount: number
  assessmentCount: number
  offersCount: number
  enrolledCount: number
}

export const AdmissionsFunnel: React.FC<AdmissionsFunnelProps> = ({
  registeredCount,
  checklistCount,
  assessmentCount,
  offersCount,
  enrolledCount,
}) => {
  const steps = [
    {
      id: 'registered',
      stepNum: '01',
      label: 'Account Created',
      subtext: '+₹2k credit',
      count: registeredCount,
      icon: UserCheck,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-100',
    },
    {
      id: 'checklist',
      stepNum: '02',
      label: 'Checklist Done',
      subtext: '5 checks passed',
      count: checklistCount,
      icon: ClipboardCheck,
      color: 'text-indigo-600',
      bgColor: 'bg-indigo-50',
      borderColor: 'border-indigo-100',
    },
    {
      id: 'assessment',
      stepNum: '03',
      label: 'Video & Tasks',
      subtext: '2-min pitch',
      count: assessmentCount,
      icon: Video,
      color: 'text-amber-600',
      bgColor: 'bg-amber-50',
      borderColor: 'border-amber-100',
    },
    {
      id: 'offer',
      stepNum: '04',
      label: 'Offer Extended',
      subtext: 'Gate 8 passed',
      count: offersCount,
      icon: Award,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
      borderColor: 'border-purple-100',
    },
    {
      id: 'enrolled',
      stepNum: '05',
      label: 'Seat Enrolled',
      subtext: '₹10k deposit',
      count: enrolledCount,
      icon: CheckCircle2,
      color: 'text-emerald-700',
      bgColor: 'bg-emerald-50',
      borderColor: 'border-emerald-200',
    },
  ]

  return (
    <div className="bg-white border border-[var(--line-2)] rounded-xl p-3 sm:p-3.5 shadow-2xs">
      <div className="flex items-center justify-between pb-2 mb-2.5 border-b border-[var(--line-2)]">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-[var(--ink)]">Admissions Funnel</span>
          <span className="text-[10.5px] text-[var(--fg-3)]">· Candidate Progression Pipeline</span>
        </div>
        <Link
          href="/admin/students"
          className="text-[11px] font-medium text-[var(--ink)] hover:text-blue-700 transition-colors inline-flex items-center gap-0.5"
        >
          <span>View Pipeline</span>
          <ChevronRight className="w-3 h-3" />
        </Link>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-2">
        {steps.map((s) => {
          const Icon = s.icon
          return (
            <div
              key={s.id}
              className={`relative rounded-lg p-2 sm:p-2.5 border transition-all ${s.bgColor} ${s.borderColor}`}
            >
              <div className="flex items-center justify-between mb-0.5">
                <span className="font-mono text-[9.5px] font-semibold text-[var(--fg-3)] tracking-wider">
                  {s.stepNum}
                </span>
                <Icon className={`w-3 h-3 ${s.color}`} />
              </div>

              <div className="flex items-baseline gap-1 mt-0.5">
                <span className="text-lg xl:text-xl font-bold tracking-tight text-[var(--ink)] leading-none">
                  {s.count}
                </span>
                <span className="text-[10px] text-[var(--fg-3)]">
                  {s.count === 1 ? 'cand.' : 'cand.'}
                </span>
              </div>

              <p className="text-[11.5px] font-semibold text-[var(--ink)] mt-1 leading-tight truncate">
                {s.label}
              </p>
              <p className="text-[10px] text-[var(--fg-3)] leading-tight mt-0.5 truncate">
                {s.subtext}
              </p>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default AdmissionsFunnel
