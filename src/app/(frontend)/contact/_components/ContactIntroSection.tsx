import React from 'react'
import PrimaryButton from '@/components/ui/PrimaryButton'

export const ContactIntroSection: React.FC = () => {
  return (
    <section className="w-full bg-white pt-[100px] pb-[60px]" aria-label="Contact introduction">
      <div className="wrap flex flex-col items-center text-center">
        <p className="text-[18px] font-light text-black/80 leading-relaxed max-w-3xl mb-8">
          Tell us what you are building, changing or trying to achieve. We would rather understand
          the problem and the ambition first than push you toward a predefined package.
        </p>

        <PrimaryButton href="#contact">Send Your Brief</PrimaryButton>
      </div>
    </section>
  )
}

export default ContactIntroSection
