import React from 'react'
import Label from '@/components/ui/Label'

export interface AccessTimelineStep {
  id: string
  label: string
  title: string
  description: string
  icon: React.ReactNode
}

const DEFAULT_STEPS: AccessTimelineStep[] = [
  {
    id: 'request',
    label: '2 minutes',
    title: 'Request access',
    description: 'Name, email, mobile and LinkedIn',
    icon: (
      <svg viewBox="0 0 24 24" focusable="false" className="w-[22px] h-[22px]">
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
    id: 'verify',
    label: 'Within 1 working hour',
    title: 'We verify you',
    description: 'Our team checks your details',
    icon: (
      <svg viewBox="0 0 24 24" focusable="false" className="w-[22px] h-[22px]">
        <path
          d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z M9 12l2 2 4-4"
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
    id: 'password',
    label: 'Once verified',
    title: 'Password by email',
    description: 'Plus your ₹2,000 credit',
    icon: (
      <svg viewBox="0 0 24 24" focusable="false" className="w-[22px] h-[22px]">
        <path
          d="M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4"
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
    id: 'login',
    label: 'Any time',
    title: 'Log in',
    description: 'Programme details, fees, assessment',
    icon: (
      <svg viewBox="0 0 24 24" focusable="false" className="w-[22px] h-[22px]">
        <path
          d="M5 21V4M5 4h11l-2 4 2 4H5"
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

export interface AccessTimelineProps {
  currentStep?: number // 1-indexed (1: request, 2: verify, 3: password, 4: login)
  steps?: AccessTimelineStep[]
  creditBonusText?: string
  verificationTimeText?: string
  className?: string
}

export const AccessTimeline: React.FC<AccessTimelineProps> = ({
  currentStep,
  steps,
  creditBonusText,
  verificationTimeText,
  className = '',
}) => {
  const resolvedSteps = (steps || DEFAULT_STEPS).map((s) => {
    if (s.id === 'verify' && verificationTimeText) {
      return { ...s, label: verificationTimeText }
    }
    if (s.id === 'password' && creditBonusText) {
      return { ...s, description: creditBonusText }
    }
    return s
  })
  const n = resolvedSteps.length
  // Calculate percentage fill if currentStep is provided
  const fillPercent =
    currentStep !== undefined && currentStep > 1
      ? ((currentStep - 1) / (n - 1)) * 100
      : 0

  return (
    <ol
      className={`tl ${className}`.trim()}
      aria-label="How access works"
      style={
        {
          '--n': n,
          '--fill': fillPercent.toFixed(1),
        } as React.CSSProperties
      }
    >
      {resolvedSteps.map((step, idx) => {
        const stepNum = idx + 1
        let stepClass = 'tl-later'
        if (currentStep !== undefined) {
          if (stepNum < currentStep) stepClass = 'tl-done'
          else if (stepNum === currentStep) stepClass = 'tl-now'
          else stepClass = 'tl-later'
        }

        return (
          <li key={step.id} className={stepClass}>
            <span className="tl-node">
              <span className="ico sm" aria-hidden="true">
                {step.icon}
              </span>
            </span>
            <span className="tl-body">
              <Label>{step.label}</Label>
              <strong>{step.title}</strong>
              <span className="tl-text">{step.description}</span>
            </span>
          </li>
        )
      })}
    </ol>
  )
}

export default AccessTimeline

