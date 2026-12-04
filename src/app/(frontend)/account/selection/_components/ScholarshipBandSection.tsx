import React from 'react'
import Label from '@/components/ui/Label'

export const ScholarshipBandSection: React.FC = () => {
  return (
    <section className="mt-14 grid gap-[18px] lg:grid-cols-[1.1fr_.9fr]">
      {/* Left Card: Band Readiness Ladder */}
      <div className="card flex flex-col gap-5 p-7">
        <span className="flex items-center gap-3">
          <span className="ico sm !bg-[#ECEEF4] !text-[#132855] !shadow-none" aria-hidden="true">
            <svg
              viewBox="0 0 24 24"
              focusable="false"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 3a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM8.5 14L7 22l5-3 5 3-1.5-8" />
            </svg>
          </span>
          <Label variant="ink">How your scholarship is awarded</Label>
        </span>

        <div className="flex flex-col gap-3">
          <div className="grid grid-cols-[minmax(0,150px)_minmax(0,1fr)] items-center gap-3 text-[14.5px]">
            <span className="font-medium text-ink">Higher readiness</span>
            <i
              className="flex h-10 items-center justify-end rounded-full px-4 font-mono text-[12px] not-italic text-ink bg-[#BFD3EE]"
              style={{ width: '100%' }}
            >
              Largest
            </i>
          </div>

          <div className="grid grid-cols-[minmax(0,150px)_minmax(0,1fr)] items-center gap-3 text-[14.5px]">
            <span className="font-medium text-ink">Moderate readiness</span>
            <i
              className="flex h-10 items-center justify-end rounded-full px-4 font-mono text-[12px] not-italic text-ink bg-[#ECEEF3]"
              style={{ width: '80%' }}
            >
              Mid-range
            </i>
          </div>

          <div className="grid grid-cols-[minmax(0,150px)_minmax(0,1fr)] items-center gap-3 text-[14.5px]">
            <span className="font-medium text-ink">Basic readiness</span>
            <i
              className="flex h-10 items-center justify-end rounded-full px-4 font-mono text-[12px] not-italic text-ink bg-[#F5F6F8]"
              style={{ width: '60%' }}
            >
              Standard
            </i>
          </div>
        </div>

        <p className="text-[14.5px] text-fg-2">
          Stages 2–5 determine your merit scholarship. It is confirmed directly in your offer.
        </p>
      </div>

      {/* Right Card: Limited Scholarships Notice */}
      <div className="flex flex-col justify-between gap-4 rounded-[28px] bg-ink p-7 text-white">
        <span className="ico !bg-[#263963] !text-white" aria-hidden="true">
          <svg
            viewBox="0 0 24 24"
            focusable="false"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2" />
          </svg>
        </span>
        <strong className="text-[24px] font-semibold leading-tight tracking-[-0.03em]">
          Scholarships are limited.
        </strong>
        <p className="text-[15px] text-midnight-fg">
          Credits never expire. Scholarships do: they are limited for each cohort and awarded first
          come, first served to those who confirm. If you take longer to decide, your scholarship
          may go to someone else.
        </p>
      </div>
    </section>
  )
}

export default ScholarshipBandSection
