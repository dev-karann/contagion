import React from 'react'
import Image from 'next/image'
import DownIndicator from '@/components/ui/DownIndicator'
import PrimaryButton from '@/components/ui/PrimaryButton'
import { cdnAsset } from '@/lib/cdn'

export const ProcessClarificationSection: React.FC = () => {
  return (
    <section
      className="w-full bg-white pt-[100px] pb-[100px]"
      aria-label="What the process does not mean"
    >
      <div className="wrap flex flex-col items-center">
        {/* Split Feature Card */}
        <div className="w-full grid grid-cols-1 lg:grid-cols-2 bg-[#FAFAFA] rounded-md shadow-[0_18px_48px_rgba(0,0,0,0.08)] overflow-hidden">
          <div className="relative w-full aspect-square">
            <Image
              src={cdnAsset('/images/homepage-cards-stack-3.webp')}
              alt="What the process does not mean"
              fill
              sizes="(max-width: 1023px) 100vw, 50vw"
              className="object-cover object-center"
            />
          </div>

          <div className="flex flex-col justify-center p-8 sm:p-12 lg:p-16">
            <h2 className="text-[28px] md:text-[34px] font-medium text-black leading-[1.15] mb-4">
              What the process does
              <br />
              not mean
            </h2>

            <p className="text-[16px] text-black/80 leading-relaxed">
              It is not an inflexible four-week formula. A brand with good research may start at
              strategy or production. An existing identity may need only a packaging range or new
              campaign. We use the framework to make choices transparent rather than force clients
              through unnecessary work.
            </p>
          </div>
        </div>

        {/* Down Indicator */}
        <div className="my-[100px]">
          <DownIndicator />
        </div>

        {/* Bottom CTA Block */}
        <div className="flex flex-col items-center text-center space-y-5">
          <h2 className="d1 text-black">
            Make your
            <br />
            business contagious.
          </h2>

          <p className="txt max-w-lg">
            Start with a short conversation about your brand.
          </p>

          <div className="pt-3">
            <PrimaryButton href="#contact">Work With Us</PrimaryButton>
          </div>
        </div>
      </div>
    </section>
  )
}

export default ProcessClarificationSection
