import React from 'react'
import PrimaryButton from '@/components/ui/PrimaryButton'
import { cdnAsset } from '@/lib/cdn'

export const HumanReviewSection: React.FC = () => {
  return (
    <section
      data-nav-theme="light"
      className="w-full bg-gold text-black overflow-hidden"
      aria-label="Human review is a feature"
    >
      <div className="wrap">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-end min-h-[580px] lg:min-h-[680px]">
          {/* Left Column */}
          <div className="lg:col-span-6 lg:self-center py-20 md:py-32 space-y-6">
            <h2 className="d1 !font-medium text-black">
              Human review is
              <br />
              a feature
            </h2>

            <p className="txt max-w-xl">
              AI-assisted processes still need editorial judgment, intellectual-property diligence,
              accessibility checks and client signoff.
            </p>

            <p className="txt max-w-xl">
              We build those responsibilities into the workflow.
            </p>

            <div className="pt-2">
              <PrimaryButton href="#contact" variant="outline" showLeftChevrons={false}>
                Lets connect
              </PrimaryButton>
            </div>
          </div>

          {/* Right Column: Portrait flush to bottom */}
          <div className="lg:col-span-6 flex items-end justify-center lg:justify-end pt-6 lg:pt-12">
            <img
              src={cdnAsset('/images/The lady.webp')}
              alt="Human review is a feature"
              className="w-full max-w-[540px] lg:max-w-[600px] h-auto object-contain object-bottom"
              loading="lazy"
            />
          </div>
        </div>
      </div>
    </section>
  )
}

export default HumanReviewSection
