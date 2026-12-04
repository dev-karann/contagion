import React from 'react'
import PrimaryButton from '@/components/ui/PrimaryButton'

const DELIVERABLE_ROWS = [
  ['Scope and dependency map', 'Decision log and strategic brief'],
  ['Production and QA checklist', 'Optional ongoing optimization', 'Research approach'],
  ['Creative concept routes', 'Rollout guidance'],
]

export const ApproachDeliverablesSection: React.FC = () => {
  return (
    <section
      className="w-full bg-white pt-[60px] pb-[100px]"
      aria-label="What we deliver"
    >
      <div className="wrap flex flex-col items-center text-center">
        <h2 className="d1 !font-medium text-black mb-10 md:mb-12">
          What we deliver
        </h2>

        <div className="flex flex-col items-center gap-y-2 md:gap-y-2.5 mb-12 md:mb-14">
          {DELIVERABLE_ROWS.map((row, idx) => (
            <div
              key={idx}
              className="flex flex-wrap items-center justify-center gap-y-2 gap-x-3 md:gap-y-2.5 md:gap-x-4"
            >
              {row.map((label) => (
                <span
                  key={label}
                  className="bg-[#F6F6F6] text-black text-[20px] font-normal px-5 py-[15px] rounded-[4px]"
                >
                  {label}
                </span>
              ))}
            </div>
          ))}
        </div>

        <PrimaryButton href="#contact">Lets connect</PrimaryButton>
      </div>
    </section>
  )
}

export default ApproachDeliverablesSection
