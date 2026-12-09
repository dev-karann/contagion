import React from 'react'
import PrimaryButton from '@/components/ui/PrimaryButton'

export const AiNativePromiseSection: React.FC = () => {
  return (
    <section
      className="w-full bg-white py-[80px] md:py-[110px]"
      aria-label="What we can responsibly promise"
    >
      <div className="wrap">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Column: Eyebrow */}
          <div className="lg:col-span-5 flex items-center gap-2.5 pt-2">
            <span className="w-1.5 h-1.5 rounded-full bg-black inline-block shrink-0" />
            <span className="text-[11px] font-medium tracking-[0.22em] uppercase text-black">
              WHAT WE CAN RESPONSIBLY PROMISE
            </span>
          </div>

          {/* Right Column: Heading, Copy & CTA */}
          <div className="lg:col-span-7 max-w-2xl">
            <h2 className="text-[28px] md:text-[36px] font-normal text-black leading-[1.2] mb-6">
              We can propose services that draw on our creative team,{' '}
              <strong className="font-semibold">
                Qquench AI practice and suitable production partners.
              </strong>
            </h2>

            <p className="txt text-black/75 mb-8">
              A specific feature, model, system integration, level of autonomy, rights position or
              delivery schedule is a project requirement to be validated, not an implied
              off-the-shelf product. We distinguish a working capability, a scoped custom
              implementation and an exploratory concept in proposals.
            </p>

            <PrimaryButton href="#contact">Lets connect</PrimaryButton>
          </div>
        </div>
      </div>
    </section>
  )
}

export default AiNativePromiseSection
