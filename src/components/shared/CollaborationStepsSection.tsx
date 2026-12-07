import React from 'react'
import DownIndicator from '@/components/ui/DownIndicator'

export interface CollaborationStep {
  number: string
  title: string
  description: string
}

export interface CollaborationStepsSectionProps {
  title?: string
  steps: CollaborationStep[]
  showDownIndicator?: boolean
  className?: string
  ariaLabel?: string
}

export const CollaborationStepsSection: React.FC<CollaborationStepsSectionProps> = ({
  title = 'A typical collaboration',
  steps,
  showDownIndicator = false,
  className = '',
  ariaLabel = 'A typical collaboration',
}) => {
  return (
    <section
      className={`w-full bg-white pt-[60px] pb-[100px] ${className}`.trim()}
      aria-label={ariaLabel}
    >
      <div className="wrap">
        <h2 className="d1 text-black text-center mb-14 md:mb-20">{title}</h2>

        <div className="relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-6">
          {/* Horizontal dashed connector behind circles on desktop */}
          <svg
            className="hidden lg:block absolute top-[60px] left-[12.5%] w-[75%] h-[2px] pointer-events-none z-0 overflow-visible"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <line
              x1="0"
              y1="1"
              x2="100%"
              y2="1"
              stroke="#868686"
              strokeWidth="1.5"
              strokeDasharray="6 5"
            />
          </svg>

          {steps.map((step) => (
            <div key={step.number} className="relative z-10 flex flex-col items-center text-center">
              <div className="relative w-[120px] h-[120px] rounded-full bg-[#F8F8F8] flex items-center justify-center">
                <svg
                  className="absolute inset-0 w-full h-full pointer-events-none"
                  viewBox="0 0 120 120"
                  fill="none"
                  aria-hidden="true"
                >
                  <circle
                    cx="60"
                    cy="60"
                    r="59"
                    stroke="#868686"
                    strokeWidth="1.5"
                    strokeDasharray="6 5"
                  />
                </svg>
                <span className="relative z-10 text-[32px] font-medium text-black leading-none">
                  {step.number}
                </span>
              </div>

              <svg
                width="2"
                height="24"
                viewBox="0 0 2 24"
                fill="none"
                className="mt-0 mb-3 shrink-0"
                aria-hidden="true"
              >
                <line
                  x1="1"
                  y1="0"
                  x2="1"
                  y2="24"
                  stroke="#868686"
                  strokeWidth="1.5"
                  strokeDasharray="6 5"
                />
              </svg>

              <h3 className="text-[20px] font-medium text-black leading-snug mb-2">
                {step.title}
              </h3>

              <p className="text-[16px] text-black/80 leading-relaxed max-w-[260px]">
                {step.description}
              </p>
            </div>
          ))}
        </div>

        {showDownIndicator && (
          <div className="mt-14 md:mt-20 flex justify-center">
            <DownIndicator />
          </div>
        )}
      </div>
    </section>
  )
}

export default CollaborationStepsSection
