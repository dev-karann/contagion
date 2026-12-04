'use client'

import React from 'react'
import Image from 'next/image'
import {
  User,
  KeyRound,
  GraduationCap,
  CheckSquare,
  Coins,
  ShieldCheck,
  Award,
  LayoutDashboard,
  ClipboardCheck,
  UserCheck,
  MailCheck,
} from 'lucide-react'
import { StatusBadge } from '../../_components/StatusBadge'
import { DossierTabKey } from './types'

export interface DossierSidebarNavProps {
  activeTab: DossierTabKey
  setActiveTab: (tab: DossierTabKey) => void
  studentName: string
  avatar: string | null
  initials: string
  status: string
  seatConfirmed: boolean
  credits: number
  netPayableFee?: number
  gatesCount?: number
  latestAssessmentScore?: number | null
  followupsCount?: number
}

export const DossierSidebarNav: React.FC<DossierSidebarNavProps> = ({
  activeTab,
  setActiveTab,
  studentName,
  avatar,
  initials,
  status,
  seatConfirmed,
  credits,
  netPayableFee,
  gatesCount,
  latestAssessmentScore,
  followupsCount,
}) => {
  const navGroups: Array<{
    title: string
    items: Array<{
      id: DossierTabKey
      label: string
      icon: React.ComponentType<{ className?: string }>
      badge?: string
    }>
  }> = [
    {
      title: 'Candidate Identity',
      items: [
        { id: 'overview', label: 'Candidate Overview', icon: LayoutDashboard },
        { id: 'profile', label: 'Profile & Contact', icon: User },
        { id: 'account', label: 'Account & Password', icon: KeyRound },
      ],
    },
    {
      title: 'Admissions & Evaluation',
      items: [
        { id: 'checklist', label: 'Pre-flight Checklist', icon: CheckSquare },
        {
          id: 'assessment',
          label: 'Assessment & Video',
          icon: ClipboardCheck,
          badge:
            latestAssessmentScore !== undefined && latestAssessmentScore !== null
              ? `${latestAssessmentScore}/100`
              : undefined,
        },
        { id: 'stages', label: 'Faculty Evaluation & Interview', icon: UserCheck },
        { id: 'admissions', label: 'Admissions & Decisions', icon: GraduationCap },
      ],
    },
    {
      title: 'Tuition & Enrollment',
      items: [
        {
          id: 'credits',
          label: 'Milestone Credits',
          icon: Award,
          badge: `₹${credits.toLocaleString('en-IN')}`,
        },
        {
          id: 'fees',
          label: 'Tuition & Payments',
          icon: Coins,
          badge:
            netPayableFee !== undefined ? `₹${netPayableFee.toLocaleString('en-IN')}` : undefined,
        },
      ],
    },
    {
      title: 'Governance & Access',
      items: [
        {
          id: 'followups',
          label: 'Follow-ups & Logs',
          icon: MailCheck,
          badge: followupsCount && followupsCount > 0 ? String(followupsCount) : undefined,
        },
        { id: 'access', label: 'Access & Gating', icon: ShieldCheck },
      ],
    },
  ]

  return (
    <div className="w-full lg:w-60 xl:w-64 shrink-0 lg:sticky lg:top-20">
      <div className="bg-white rounded-xl border border-[var(--line-2)] p-2.5 shadow-2xs space-y-2">
        {/* Candidate Mini Identity */}
        <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100 flex items-center gap-2.5">
          {avatar ? (
            <div className="relative w-8 h-8 rounded-lg overflow-hidden border border-slate-200 shrink-0 bg-slate-100">
              <Image src={avatar} alt={studentName} fill className="object-cover" unoptimized />
            </div>
          ) : (
            <div className="w-8 h-8 rounded-lg bg-[var(--ink)] text-[var(--yellow)] font-semibold text-xs flex items-center justify-center shrink-0">
              {initials}
            </div>
          )}

          <div className="min-w-0 flex-1">
            <div className="text-xs font-semibold text-[var(--ink)] tracking-tight truncate">
              {studentName}
            </div>
            <div className="mt-0.5">
              <StatusBadge status={status} seatConfirmed={seatConfirmed} />
            </div>
          </div>
        </div>

        <nav className="space-y-3 pt-1" aria-label="Candidate Dossier Sections">
          {navGroups.map((group, groupIdx) => (
            <div key={group.title} className="space-y-0.5">
              <div
                className={`px-2.5 pb-1 text-3xs font-mono font-semibold uppercase text-[var(--dim)] tracking-wider ${
                  groupIdx > 0 ? 'pt-2 border-t border-slate-100' : 'pt-0.5'
                }`}
              >
                {group.title}
              </div>

              {group.items.map((item) => {
                const Icon = item.icon
                const isActive = activeTab === item.id
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[var(--ink)] text-white shadow-2xs'
                        : 'text-[var(--fg-2)] hover:text-[var(--ink)] hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <Icon
                        className={`w-3.5 h-3.5 shrink-0 transition-colors ${
                          isActive ? 'text-[var(--yellow)]' : 'text-[var(--dim)]'
                        }`}
                      />
                      <span className="truncate">{item.label}</span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {item.badge && (
                        <span
                          className={`text-[9.5px] px-1.5 py-0.2 rounded font-mono ${
                            isActive
                              ? 'bg-white/15 text-[var(--yellow)] font-semibold'
                              : 'bg-slate-100 text-[var(--dim)]'
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                      {isActive && (
                        <span className="w-1.5 h-1.5 rounded-full bg-[var(--yellow)] shadow-[0_0_6px_var(--yellow)] shrink-0" />
                      )}
                    </div>
                  </button>
                )
              })}
            </div>
          ))}
        </nav>
      </div>
    </div>
  )
}
