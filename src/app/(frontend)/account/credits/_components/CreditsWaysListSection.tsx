import React from 'react'
import styles from './AccountCredits.module.css'

export interface CreditWay {
  id: string
  number: string
  amount: string
  title: string
  description: string
  ribbonText: string
  isEarned?: boolean
  bgClass: string
  textAmountClass: string
  textTitleClass: string
  textDescClass: string
  iconWrapperClass?: string
  icon: React.ReactNode
}

export interface CreditsWaysListSectionProps {
  currentCredits?: number
  isAssessmentSubmitted?: boolean
  isReadinessBooked?: boolean
  socialSharesCount?: number
  milestones?: {
    accountCreatedCredit?: number
    applicationSubmittedCredit?: number
    readinessSessionCredit?: number
    socialSharePlatformCredit?: number
    maxSocialShareCredit?: number
  }
}

export const CreditsWaysListSection: React.FC<CreditsWaysListSectionProps> = ({
  currentCredits = 2000,
  isAssessmentSubmitted = false,
  isReadinessBooked = false,
  socialSharesCount,
  milestones,
}) => {
  const accAmt = milestones?.accountCreatedCredit ?? 2000
  const appAmt = milestones?.applicationSubmittedCredit ?? 4000
  const readAmt = milestones?.readinessSessionCredit ?? 2000
  const shareAmt = milestones?.socialSharePlatformCredit ?? 500
  const maxShareAmt = milestones?.maxSocialShareCredit ?? 2000

  const isAssessmentEarned = isAssessmentSubmitted || currentCredits >= (accAmt + appAmt)
  const sharesDone = socialSharesCount !== undefined
    ? socialSharesCount
    : Math.min(4, Math.floor(Math.max(0, currentCredits - accAmt - (isAssessmentEarned ? appAmt : 0)) / shareAmt))
  const isShareEarned = sharesDone >= 4
  const isReadinessEarned = isReadinessBooked || currentCredits >= (accAmt + appAmt + maxShareAmt + readAmt)

  const creditWays: CreditWay[] = [
    {
      id: 'signup',
      number: '01',
      amount: `₹${accAmt.toLocaleString('en-IN')}`,
      title: 'Create account',
      description: 'Credited automatically on sign-up.',
      ribbonText: 'Earned',
      isEarned: true,
      bgClass: 'bg-ink text-white shadow-sm',
      textAmountClass: 'text-si-yellow',
      textTitleClass: 'text-white',
      textDescClass: 'text-[#C9D2E3]',
      iconWrapperClass: '!bg-[#263963]',
      icon: (
        <svg viewBox="0 0 24 24" focusable="false" aria-hidden="true">
          <path
            d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM8 12l3 3 5-6"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ),
    },
    {
      id: 'assessment',
      number: '02',
      amount: `₹${appAmt.toLocaleString('en-IN')}`,
      title: 'Submit application',
      description: '80% assessment questions + 20% self video reflection.',
      ribbonText: isAssessmentEarned ? 'Earned' : 'Next',
      isEarned: isAssessmentEarned,
      bgClass: isAssessmentEarned
        ? 'bg-ink text-white shadow-sm'
        : 'bg-[#BFD3EE] text-ink shadow-sm',
      textAmountClass: isAssessmentEarned ? 'text-si-yellow' : 'text-ink',
      textTitleClass: isAssessmentEarned ? 'text-white' : 'text-ink',
      textDescClass: isAssessmentEarned ? 'text-[#C9D2E3]' : 'text-fg-2',
      iconWrapperClass: isAssessmentEarned ? '!bg-[#263963]' : '!bg-[#B3C7E6] !text-[#132855] !shadow-none',
      icon: (
        <svg viewBox="0 0 24 24" focusable="false" aria-hidden="true">
          <path
            d="M4 20l4-1 11-11-3-3L5 16zM14 6l3 3"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ),
    },
    {
      id: 'share',
      number: '03',
      amount:
        sharesDone === 4
          ? `₹${maxShareAmt.toLocaleString('en-IN')}`
          : sharesDone > 0
          ? `₹${(sharesDone * shareAmt).toLocaleString('en-IN')}`
          : `up to ₹${maxShareAmt.toLocaleString('en-IN')}`,
      title: 'Social shares',
      description: `₹${shareAmt.toLocaleString('en-IN')} each on LinkedIn, WhatsApp, Facebook, and Instagram.`,
      ribbonText: isShareEarned ? 'Earned' : sharesDone > 0 ? `${sharesDone}/4 Shared` : '4 platforms',
      isEarned: isShareEarned,
      bgClass: sharesDone > 0
        ? 'bg-ink text-white shadow-sm'
        : 'border border-[var(--line)] bg-white shadow-sm',
      textAmountClass: sharesDone > 0 ? 'text-si-yellow' : 'text-ink',
      textTitleClass: sharesDone > 0 ? 'text-white' : 'text-ink',
      textDescClass: sharesDone > 0 ? 'text-[#C9D2E3]' : 'text-fg-2',
      iconWrapperClass: sharesDone > 0 ? '!bg-[#263963]' : '!bg-[#EFEFEF] !text-[#132855] !shadow-none',
      icon: (
        <svg viewBox="0 0 24 24" focusable="false" aria-hidden="true">
          <path
            d="M18 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM18 22a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM8.6 13.5l6.8 4M15.4 6.5l-6.8 4"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ),
    },
    {
      id: 'session',
      number: '04',
      amount: `₹${readAmt.toLocaleString('en-IN')}`,
      title: 'Saturday session',
      description: 'Book Saturday readiness session and confirm seat booking.',
      ribbonText: isReadinessEarned ? 'Earned' : 'Saturday',
      isEarned: isReadinessEarned,
      bgClass: isReadinessEarned
        ? 'bg-ink text-white shadow-sm'
        : 'border border-[var(--line)] bg-white shadow-sm',
      textAmountClass: isReadinessEarned ? 'text-si-yellow' : 'text-ink',
      textTitleClass: isReadinessEarned ? 'text-white' : 'text-ink',
      textDescClass: isReadinessEarned ? 'text-[#C9D2E3]' : 'text-fg-2',
      iconWrapperClass: isReadinessEarned ? '!bg-[#263963]' : '!bg-[#EFEFEF] !text-[#132855] !shadow-none',
      icon: (
        <svg viewBox="0 0 24 24" focusable="false" aria-hidden="true">
          <path
            d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ),
    },
  ]

  return (
    <ol className="mt-10 sm:mt-14 grid gap-[18px] sm:grid-cols-2 lg:grid-cols-4">
      {creditWays.map((way) => (
        <li
          key={way.id}
          className={`relative flex flex-col gap-3 rounded-[28px] p-6 ${way.bgClass}`}
        >
          {/* Ribbon marker */}
          <span
            className={`${styles.ribbon} ${
              way.isEarned ? '!bg-[#254384] !text-white !border-[#4D5670]' : ''
            }`}
          >
            {way.isEarned && (
              <svg
                className="inline-block flex-none"
                width="14"
                height="14"
                viewBox="0 0 14 14"
                aria-hidden="true"
                focusable="false"
                style={{ verticalAlign: '-2px' }}
              >
                <path
                  d="M2.5 7.4l2.9 2.9 6.1-6.6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            )}
            {way.ribbonText}
          </span>

          {/* Top row: Icon and step number */}
          <div className="flex items-center justify-between">
            <span
              className={`ico sm !h-9 !w-9 ${way.iconWrapperClass || ''}`}
              aria-hidden="true"
            >
              {way.icon}
            </span>
            <span className="font-mono text-[11px] opacity-70">{way.number}</span>
          </div>

          {/* Amount */}
          <strong
            className={`text-[40px] font-semibold leading-none tracking-[-0.05em] ${way.textAmountClass}`}
          >
            {way.amount}
          </strong>

          {/* Title & Description */}
          <span className={`text-[17px] font-semibold ${way.textTitleClass}`}>
            {way.title}
          </span>
          <span className={`text-[14px] ${way.textDescClass}`}>
            {way.description}
          </span>
        </li>
      ))}
    </ol>
  )
}

export default CreditsWaysListSection

