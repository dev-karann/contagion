import React from 'react'
import Label from '@/components/ui/Label'
import Button from '@/components/ui/Button'
import styles from './AccountCredits.module.css'

export interface CreditsSummarySectionProps {
  currentCredits?: number
  maxCredits?: number
  isChecklistAccepted?: boolean
  isAssessmentInProgress?: boolean
  isAssessmentSubmitted?: boolean
  isReadinessBooked?: boolean
  socialSharesCount?: number
  inProgressStep?: number
}

export const CreditsSummarySection: React.FC<CreditsSummarySectionProps> = ({
  currentCredits = 2000,
  maxCredits = 10000,
  isChecklistAccepted = false,
  isAssessmentInProgress = false,
  isAssessmentSubmitted = false,
  isReadinessBooked = false,
  socialSharesCount,
  inProgressStep,
}) => {
  const remaining = Math.max(0, maxCredits - currentCredits)
  const circumference = 2 * Math.PI * 46
  const ratio = Math.min(Math.max(currentCredits / maxCredits, 0), 1)
  const strokeDash = `${ratio * circumference} ${circumference}`

  // Dynamic content depending on candidate's milestone progress
  let bannerTitle = `₹${remaining.toLocaleString('en-IN')} more is waiting for you.`
  let bannerDescription =
    "The assessment alone adds ₹4,000. Credits never expire and carry forward if you join a later cohort. Scholarships are limited, so don't wait too long."
  let buttonLabel = 'Earn ₹4,000: take the assessment'
  let buttonHref =
    isChecklistAccepted || isAssessmentInProgress ? '/account/assessment' : '/account/before-you-begin'

  if (remaining === 0) {
    bannerTitle = `All ₹${maxCredits.toLocaleString('en-IN')} credits unlocked!`
    bannerDescription =
      'Congratulations! You have unlocked the full milestone credit deduction. Your tuition reductions are locked in for your cohort.'
    buttonLabel = 'View admissions dashboard'
    buttonHref = '/account'
  } else if (isAssessmentSubmitted) {
    const unearnedSharesCount = Math.max(0, 4 - (socialSharesCount ?? 0))
    const shareRemaining = unearnedSharesCount * 500

    if (unearnedSharesCount > 0) {
      bannerDescription = `Assessment submitted! You have unlocked ₹${currentCredits.toLocaleString(
        'en-IN'
      )}. Share your selection on ${
        unearnedSharesCount === 1 ? '1 more platform' : `${unearnedSharesCount} more platforms`
      } below to unlock your remaining ₹${shareRemaining.toLocaleString('en-IN')} in credits.`
      buttonLabel = `Earn ₹${shareRemaining.toLocaleString('en-IN')}: share on social media`
      buttonHref = '#social-share'
    } else if (!isReadinessBooked) {
      bannerDescription =
        'Assessment submitted! Book your free Saturday readiness studio session to unlock your final ₹2,000 in milestone credits.'
      buttonLabel = 'Book Saturday Session (+₹2,000)'
      buttonHref = '/account/credits#session'
    } else {
      bannerDescription = `You have earned ₹${currentCredits.toLocaleString(
        'en-IN'
      )} in credits so far. Check your admissions dashboard to review your net payable fee.`
      buttonLabel = 'View admissions offer'
      buttonHref = '/account/status/selected'
    }
  } else if (isAssessmentInProgress) {
    bannerDescription = `You left off at Step ${
      inProgressStep || 1
    } of 16. Finish submitting your adaptive assessment to unlock ₹4,000 in immediate fee reductions.`
    buttonLabel = `Resume assessment (Step ${inProgressStep || 1})`
    buttonHref = '/account/assessment'
  }

  return (
    <section className="mt-14 grid items-center gap-8 rounded-[32px] border border-[var(--line)] bg-white p-[clamp(22px,3vw,40px)] md:grid-cols-[auto_1fr] shadow-sm">
      {/* SVG Circular Progress Ring */}
      <svg
        viewBox="0 0 120 120"
        className={styles.cring}
        role="img"
        aria-label={`₹${currentCredits.toLocaleString('en-IN')} OF ₹${maxCredits.toLocaleString('en-IN')}`}
      >
        <circle
          cx="60"
          cy="60"
          r="46"
          fill="none"
          stroke="rgba(19,40,85,.1)"
          strokeWidth="12"
        />
        <circle
          cx="60"
          cy="60"
          r="46"
          fill="none"
          stroke="#fffc6a"
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={strokeDash}
          transform="rotate(-90 60 60)"
          className={styles.cringBar}
        />
        <text x="60" y="58" textAnchor="middle" className={styles.rgBig}>
          ₹{currentCredits.toLocaleString('en-IN')}
        </text>
        <text x="60" y="76" textAnchor="middle" className={styles.rgSmall}>
          OF ₹{maxCredits.toLocaleString('en-IN')}
        </text>
      </svg>

      {/* Credit Details & Action */}
      <div className="flex flex-col gap-3">
        <Label variant="ink">Your credits</Label>
        <strong className="text-[clamp(26px,2.6vw,34px)] font-semibold leading-tight tracking-[-0.035em] text-ink">
          {bannerTitle}
        </strong>
        <p className="text-[15px] text-fg-2">
          {bannerDescription}
        </p>
        <Button
          href={buttonHref}
          variant="primary"
          className="self-start"
        >
          {buttonLabel}
        </Button>
      </div>
    </section>
  )
}

export default CreditsSummarySection

