import React from 'react'
import PrimaryButton from '@/components/ui/PrimaryButton'

export const WorkIntroSection: React.FC = () => {
  return (
    <section className="w-full bg-white pt-[100px] pb-[100px]" aria-label="Work introduction">
      <div className="wrap flex flex-col items-center text-center">
        <p className="text-[18px] font-light text-black/80 leading-relaxed max-w-3xl mb-8">
          Explore how research, an idea and attention to craft become a brand in the real world. We
          organize work by identities, typography, packaging, campaigns, film, digital experiences
          and complete systems so you can follow the creative thinking from concept to application.
        </p>

        <PrimaryButton href="#contact">Lets connect</PrimaryButton>
      </div>
    </section>
  )
}

export default WorkIntroSection
