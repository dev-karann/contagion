import React from 'react'
import PrimaryButton from '@/components/ui/PrimaryButton'

export const ApproachIntroSection: React.FC = () => {
  return (
    <section className="w-full bg-white pt-[100px] pb-[60px]" aria-label="Approach introduction">
      <div className="wrap flex flex-col items-center text-center">
        <p className="text-[18px] font-light text-black/80 leading-relaxed max-w-3xl mb-8">
          Our approach is structured enough to support confident decisions and flexible enough to
          leave room for unexpected creative discoveries. We combine human observation, strategic
          clarity, experimentation, craft and real-world application.
        </p>

        <PrimaryButton href="#contact">Work with us</PrimaryButton>
      </div>
    </section>
  )
}

export default ApproachIntroSection
