'use client'

import React from 'react'
import Link from 'next/link'
import { KeyRound } from 'lucide-react'
import { COHORT_FINANCE_DEFAULTS } from '@/lib/cohortFinance'

export interface AccountSupportSectionProps {
  cohortName?: string
  cohortDates?: string
  cohortSummary?: string
}

export const AccountSupportSection: React.FC<AccountSupportSectionProps> = ({
  cohortName = COHORT_FINANCE_DEFAULTS.name,
  cohortDates = COHORT_FINANCE_DEFAULTS.termLabel,
  cohortSummary = `${COHORT_FINANCE_DEFAULTS.duration}, ${COHORT_FINANCE_DEFAULTS.hours}, in person in Shivajinagar.`,
}) => {
  return (
    <section className="mt-8 grid gap-5 md:grid-cols-2" aria-label="Support and cohort information">
      {/* Ask SIA Chat Card */}
      <div className="rounded-[28px] border border-[var(--line-2)] bg-white p-6 sm:p-7 flex items-center justify-between gap-4 sm:gap-6 shadow-sm">
        <div className="flex items-center gap-4 sm:gap-5">
          {/* Conical gradient SIA orb matching screenshot */}
          <div
            className="h-14 w-14 rounded-full flex-none shadow-2xs"
            style={{
              background:
                'conic-gradient(from 180deg at 50% 50%, #fffc6a 0deg, #cde3ff 140deg, #8cb5f8 240deg, #fffc6a 360deg)',
            }}
            aria-hidden="true"
          />
          <div className="flex flex-col">
            <strong className="text-[17px] font-bold text-ink leading-snug">
              Questions? Ask SIA
            </strong>
            <span className="text-[13.5px] text-[#4d5670] leading-normal mt-1">
              Our AI assistant answers any time and passes you to Juily or JB when you need a
              person.
            </span>
          </div>
        </div>

        <button
          type="button"
          data-sia-open="true"
          className="border border-[var(--line-2)] bg-white text-ink font-semibold text-[13.5px] px-6 py-2.5 rounded-full hover:border-ink hover:bg-canvas-subtle transition-colors shrink-0 cursor-pointer shadow-2xs"
        >
          Chat
        </button>
      </div>

      {/* Cohort 1 Details Card */}
      <Link
        href="/ai-programme"
        className="rounded-[28px] border border-[var(--line-2)] bg-white p-6 sm:p-7 flex items-center justify-between gap-4 sm:gap-6 shadow-sm group hover:border-ink transition-colors"
      >
        <div className="flex items-center gap-4 sm:gap-5">
          {/* Soft blue icon circle with Globe */}
          <div className="h-14 w-14 rounded-full bg-[#ECEEF3] flex items-center justify-center flex-none">
            <svg
              viewBox="0 0 24 24"
              className="h-6 w-6 text-ink"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="2" y1="12" x2="22" y2="12" />
              <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
            </svg>
          </div>
          <div className="flex flex-col">
            <strong className="text-[17px] font-bold text-ink leading-snug group-hover:text-ink/80 transition-colors">
              {cohortName}{cohortDates && cohortDates !== 'TBA' ? ` · ${cohortDates}` : ''}
            </strong>
            <span className="text-[13.5px] text-[#4d5670] leading-normal mt-1">
              {cohortSummary}
            </span>
          </div>
        </div>

        {/* Yellow Circle Button with Arrow */}
        <div className="h-11 w-11 rounded-full bg-[var(--yellow)] flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform">
          <svg
            width="9"
            height="8"
            viewBox="0 0 9 8"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <path
              d="M0 3.91211H8.16667M4.66667 7.41211L8.16667 3.91211L4.66667 0.412109"
              strokeWidth="1.16667"
              stroke="#132855"
            />
          </svg>
        </div>
      </Link>

      {/* Account Security & Password Card */}
      <div className="rounded-[28px] border border-[var(--line-2)] bg-white p-6 sm:p-7 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 sm:gap-6 shadow-sm md:col-span-2">
        <div className="flex items-center gap-4 sm:gap-5">
          <div className="h-12 w-12 rounded-full bg-amber-50 border border-amber-200 flex items-center justify-center shrink-0">
            <KeyRound className="h-5 w-5 text-ink" />
          </div>
          <div className="flex flex-col">
            <strong className="text-[17px] font-bold text-ink leading-snug">
              Account Security &amp; Password
            </strong>
            <span className="text-[13.5px] text-[#4d5670] leading-normal mt-0.5">
              Logged in using a temporary password? Change it anytime to keep your candidate portal secure.
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            if (typeof window !== 'undefined') {
              window.dispatchEvent(new CustomEvent('open-change-password-modal'))
            }
          }}
          className="border border-[var(--line-2)] bg-white text-ink font-semibold text-[13.5px] px-6 py-2.5 rounded-full hover:border-ink hover:bg-canvas-subtle transition-colors shrink-0 cursor-pointer shadow-2xs flex items-center gap-2"
        >
          <KeyRound className="w-3.5 h-3.5 text-slate-500" />
          <span>Change Password</span>
        </button>
      </div>
    </section>
  )
}

export default AccountSupportSection
