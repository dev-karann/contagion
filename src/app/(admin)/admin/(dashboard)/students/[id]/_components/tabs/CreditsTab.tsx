'use client'

import React from 'react'
import { Award, CheckCircle2, Share2, Sparkles, ArrowRight, ShieldCheck } from 'lucide-react'

export interface CreditsTabProps {
  isEditMode: boolean
  credits: number
  financialDefaults?: {
    standardFee?: number
    launchOfferFee?: number
    depositAmount?: number
    maxMilestoneCredits?: number
    uiuxAddonFee?: number
    scholarshipHigher?: number
    scholarshipModerate?: number
    scholarshipBasic?: number
    hasUiuxAddon?: boolean
    accountCreatedCredit?: number
    applicationSubmittedCredit?: number
    readinessSessionCredit?: number
    socialSharePlatformCredit?: number
    maxSocialShareCredit?: number
  }
  creditEvents: {
    accountCreated?: boolean
    applicationSubmitted?: boolean
    readinessBooked: boolean
    socialShareCompleted: boolean
    socialShares: {
      whatsapp?: boolean
      linkedin?: boolean
      twitter?: boolean
      facebook?: boolean
      instagram?: boolean
    }
  }
  handleToggleCreditEvent: (
    eventKey: 'accountCreated' | 'applicationSubmitted' | 'readinessBooked' | 'socialShareCompleted'
  ) => void
  handleToggleSocialPlatform: (platform: 'whatsapp' | 'linkedin' | 'facebook' | 'instagram') => void
  onSwitchToFees?: () => void
}

export const CreditsTab: React.FC<CreditsTabProps> = ({
  isEditMode,
  credits,
  financialDefaults,
  creditEvents,
  handleToggleCreditEvent,
  handleToggleSocialPlatform,
  onSwitchToFees,
}) => {
  const maxCeiling = financialDefaults?.maxMilestoneCredits ?? 10000
  const accountCreatedAmount = financialDefaults?.accountCreatedCredit ?? 2000
  const applicationSubmittedAmount = financialDefaults?.applicationSubmittedCredit ?? 4000
  const readinessSessionAmount = financialDefaults?.readinessSessionCredit ?? 2000
  const socialSharePlatformAmount = financialDefaults?.socialSharePlatformCredit ?? 500
  const maxSocialShareAmount = financialDefaults?.maxSocialShareCredit ?? 2000

  const percentEarned = Math.min(100, Math.round((credits / maxCeiling) * 100))

  return (
    <div className="bg-white rounded-xl border border-[var(--line-2)] p-6 shadow-2xs space-y-6">
      {/* Tab Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-semibold text-[var(--ink)] tracking-tight">
              Milestone Credits
            </h2>
            <span className="px-2 py-0.5 rounded-full text-[10.5px] font-semibold bg-yellow/40 text-[var(--ink)] border border-yellow/60">
              Max ₹{maxCeiling.toLocaleString('en-IN')}
            </span>
          </div>
          <p className="text-xs text-[var(--fg-2)] mt-0.5">
            Milestone credits earned through registration, assessment submission, Saturday discovery session, and social shares.
          </p>
        </div>

        {onSwitchToFees && (
          <button
            type="button"
            onClick={onSwitchToFees}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-[var(--ink)] bg-[var(--canvas-subtle)] hover:bg-[var(--line-2)] border border-[var(--line-2)] transition-colors cursor-pointer self-start sm:self-auto"
          >
            <span>Tuition &amp; Payments</span>
            <ArrowRight className="w-3.5 h-3.5 text-[var(--dim)]" />
          </button>
        )}
      </div>

      {/* Credit Progress & Policy Banner */}
      <div className="rounded-2xl border border-[var(--line-2)] bg-gradient-to-br from-slate-50 via-white to-amber-50/30 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[var(--line-2)]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[var(--ink)] text-[var(--yellow)] flex items-center justify-center font-bold text-sm shadow-xs shrink-0">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <span className="text-3xs text-[var(--dim)] uppercase font-semibold tracking-wider block">
                Total Milestone Credits Earned
              </span>
              <div className="flex items-baseline gap-2">
                <span className="text-xl sm:text-2xl font-bold text-[var(--ink)] font-mono">
                  ₹{credits.toLocaleString('en-IN')}
                </span>
                <span className="text-xs font-medium text-[var(--fg-3)]">
                  of ₹{maxCeiling.toLocaleString('en-IN')} ceiling ({percentEarned}%)
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${
              credits >= maxCeiling
                ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                : credits > 0
                ? 'bg-amber-100 text-amber-800 border border-amber-300'
                : 'bg-slate-200 text-slate-700'
            }`}>
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{credits >= maxCeiling ? 'Ceiling Reached (Max)' : 'Eligible Deductions'}</span>
            </span>
          </div>
        </div>

        {/* Progress meter bar */}
        <div className="space-y-1.5">
          <div className="w-full bg-slate-200/80 rounded-full h-2.5 overflow-hidden">
            <div
              className="bg-[var(--ink)] h-2.5 rounded-full transition-all duration-300 relative"
              style={{ width: `${percentEarned}%` }}
            >
              <div className="absolute inset-0 bg-[var(--yellow)] opacity-30 animate-pulse" />
            </div>
          </div>
          <div className="flex items-center justify-between text-3xs text-[var(--dim)] font-mono">
            <span>₹0 (Registration)</span>
            <span>₹5,000 (Halfway)</span>
            <span>₹{maxCeiling.toLocaleString('en-IN')} (Max Ceiling)</span>
          </div>
        </div>

        {/* Policy note */}
        <div className="flex items-start gap-2 pt-1 text-xs text-[var(--fg-3)]">
          <Sparkles className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <p className="leading-relaxed text-[11.5px]">
            <strong>Admissions Policy:</strong> All candidate milestone deductions apply directly against the <strong>₹1,30,000 Launch Offer</strong> (not the standard ₹1,50,000 fee). Combined credits, scholarships, and waivers are subject to the <strong>₹1,00,000 net fee floor</strong>.
          </p>
        </div>
      </div>

      {/* Core Milestone Triggers */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-[var(--ink)] tracking-tight uppercase">
            Admissions Milestones Breakdown
          </h3>
          <span className="text-3xs text-[var(--dim)] font-mono">
            3 Automated &amp; Verification Gates
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {/* Milestone 1: Create Account */}
          <label className={`flex flex-col justify-between p-4 rounded-xl border transition-colors select-none ${
            creditEvents.accountCreated
              ? 'border-emerald-300 bg-emerald-50/40'
              : 'border-[var(--line-2)] bg-slate-50/50'
          } ${!isEditMode ? 'cursor-not-allowed opacity-90' : 'cursor-pointer hover:bg-slate-50'}`}>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="px-2 py-0.5 rounded text-3xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
                  +₹{accountCreatedAmount.toLocaleString('en-IN')}
                </span>
                <input
                  type="checkbox"
                  disabled={!isEditMode}
                  checked={Boolean(creditEvents.accountCreated)}
                  onChange={() => handleToggleCreditEvent('accountCreated')}
                  className="w-4 h-4 rounded border-slate-300 text-[var(--ink)] focus:ring-0 focus:border-[var(--yellow)] disabled:cursor-not-allowed cursor-pointer"
                />
              </div>
              <span className="text-xs font-bold text-[var(--ink)] block">
                Create Account
              </span>
              <p className="text-3xs text-[var(--fg-3)] leading-relaxed">
                Awarded upon verified student profile creation and password setup.
              </p>
            </div>
            <div className="pt-2 mt-2 border-t border-[var(--line-2)]/60 text-3xs font-mono text-[var(--dim)]">
              Status: {creditEvents.accountCreated ? 'Awarded ✓' : 'Pending'}
            </div>
          </label>

          {/* Milestone 2: Application Submitted */}
          <label className={`flex flex-col justify-between p-4 rounded-xl border transition-colors select-none ${
            creditEvents.applicationSubmitted
              ? 'border-emerald-300 bg-emerald-50/40'
              : 'border-[var(--line-2)] bg-slate-50/50'
          } ${!isEditMode ? 'cursor-not-allowed opacity-90' : 'cursor-pointer hover:bg-slate-50'}`}>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="px-2 py-0.5 rounded text-3xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
                  +₹{applicationSubmittedAmount.toLocaleString('en-IN')}
                </span>
                <input
                  type="checkbox"
                  disabled={!isEditMode}
                  checked={Boolean(creditEvents.applicationSubmitted)}
                  onChange={() => handleToggleCreditEvent('applicationSubmitted')}
                  className="w-4 h-4 rounded border-slate-300 text-[var(--ink)] focus:ring-0 focus:border-[var(--yellow)] disabled:cursor-not-allowed cursor-pointer"
                />
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold text-[var(--ink)] block">
                  Application Submitted
                </span>
              </div>
              <p className="text-3xs text-[var(--fg-3)] leading-relaxed">
                14 scenario evaluation questions + 1 self video reflection submitted. Unconditional credit — no strings attached.
              </p>
            </div>
            <div className="pt-2 mt-2 border-t border-[var(--line-2)]/60 text-3xs font-mono text-[var(--dim)]">
              Status: {creditEvents.applicationSubmitted ? 'Awarded ✓ (No strings attached)' : 'Pending submission'}
            </div>
          </label>

          {/* Milestone 3: Saturday Readiness Session */}
          <label className={`flex flex-col justify-between p-4 rounded-xl border transition-colors select-none ${
            creditEvents.readinessBooked
              ? 'border-emerald-300 bg-emerald-50/40'
              : 'border-[var(--line-2)] bg-slate-50/50'
          } ${!isEditMode ? 'cursor-not-allowed opacity-90' : 'cursor-pointer hover:bg-slate-50'}`}>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="px-2 py-0.5 rounded text-3xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
                  +₹{readinessSessionAmount.toLocaleString('en-IN')}
                </span>
                <input
                  type="checkbox"
                  disabled={!isEditMode}
                  checked={Boolean(creditEvents.readinessBooked)}
                  onChange={() => handleToggleCreditEvent('readinessBooked')}
                  className="w-4 h-4 rounded border-slate-300 text-[var(--ink)] focus:ring-0 focus:border-[var(--yellow)] disabled:cursor-not-allowed cursor-pointer"
                />
              </div>
              <span className="text-xs font-bold text-[var(--ink)] block">
                Saturday Readiness Session
              </span>
              <p className="text-3xs text-[var(--fg-3)] leading-relaxed">
                Candidate must book Saturday readiness session and confirm seat booking. Awarded manually by admissions team upon meeting both criteria.
              </p>
            </div>
            <div className="pt-2 mt-2 border-t border-[var(--line-2)]/60 text-3xs font-mono text-[var(--dim)]">
              Status: {creditEvents.readinessBooked ? `Criteria Met & Awarded ✓ (+₹${readinessSessionAmount.toLocaleString('en-IN')})` : 'Pending admin toggle (Session + Seat booking required)'}
            </div>
          </label>
        </div>
      </div>

      {/* Social Share & Referral Platforms */}
      <div className="rounded-xl border border-[var(--line-2)] p-4 bg-slate-50/60 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-[var(--line-2)]">
          <div>
            <div className="flex items-center gap-2">
              <Share2 className="w-3.5 h-3.5 text-[var(--ink)]" />
              <h4 className="text-xs font-bold text-[var(--ink)] tracking-tight">
                Social Share &amp; Referral Platforms (+₹{socialSharePlatformAmount.toLocaleString('en-IN')} each, Max ₹{maxSocialShareAmount.toLocaleString('en-IN')})
              </h4>
            </div>
            <p className="text-3xs text-[var(--fg-3)] mt-0.5">
              Candidate shares Studio Incubator application link across verified social channels.
            </p>
          </div>

          <button
            type="button"
            disabled={!isEditMode}
            onClick={() => handleToggleCreditEvent('socialShareCompleted')}
            className="text-xs font-semibold text-[var(--blue-link)] hover:underline disabled:opacity-50 cursor-pointer self-start sm:self-auto"
          >
            {creditEvents.socialShareCompleted ? 'Unselect All Platforms' : `Select All 4 Platforms (+₹${maxSocialShareAmount.toLocaleString('en-IN')})`}
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {[
            { key: 'linkedin' as const, label: 'LinkedIn', bonus: `+₹${socialSharePlatformAmount.toLocaleString('en-IN')}` },
            { key: 'whatsapp' as const, label: 'WhatsApp', bonus: `+₹${socialSharePlatformAmount.toLocaleString('en-IN')}` },
            { key: 'facebook' as const, label: 'Facebook', bonus: `+₹${socialSharePlatformAmount.toLocaleString('en-IN')}` },
            { key: 'instagram' as const, label: 'Instagram', bonus: `+₹${socialSharePlatformAmount.toLocaleString('en-IN')}` },
          ].map((item) => {
            const isChecked = Boolean(creditEvents.socialShares[item.key])
            return (
              <label
                key={item.key}
                htmlFor={`social-${item.key}`}
                className={`flex items-center justify-between p-3 rounded-xl border transition-colors select-none ${
                  isChecked
                    ? 'border-emerald-300 bg-emerald-50/50'
                    : 'border-[var(--line-2)] bg-white'
                } ${!isEditMode ? 'cursor-not-allowed opacity-80' : 'cursor-pointer hover:bg-slate-50'}`}
              >
                <div className="flex items-center gap-2">
                  <input
                    id={`social-${item.key}`}
                    type="checkbox"
                    disabled={!isEditMode}
                    checked={isChecked}
                    onChange={() => handleToggleSocialPlatform(item.key)}
                    className="w-4 h-4 rounded border-slate-300 text-[var(--ink)] focus:ring-0 focus:border-[var(--yellow)] disabled:cursor-not-allowed cursor-pointer"
                  />
                  <span className="text-xs font-medium text-[var(--ink)]">{item.label}</span>
                </div>
                <span className={`text-3xs font-mono font-semibold px-1.5 py-0.5 rounded ${
                  isChecked ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-500'
                }`}>
                  {item.bonus}
                </span>
              </label>
            )
          })}
        </div>
      </div>
    </div>
  )
}
