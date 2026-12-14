import React from 'react'
import { cdnAsset } from '@/lib/cdn'

export const ConnectedCapabilitySection: React.FC = () => {
  return (
    <section
      data-nav-theme="light"
      className="w-full bg-gold text-black overflow-hidden"
      aria-label="Explore a connected capability system"
    >
      <div className="wrap">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-end min-h-[580px] lg:min-h-[680px]">
          {/* Left Column */}
          <div className="lg:col-span-6 lg:self-center py-20 md:py-32 space-y-6">
            <h2 className="d1 !font-medium text-black">
              More than an audience

            </h2>

            <p className="txt max-w-xl">
              Research should produce a useful question. Strategy should make choices easier. Identity should make the brand recognizable. Campaigns should give people a reason to engage. Intelligent technology should serve the idea rather than distract from it. The brand is expressive, but the work still has to be practical.
            </p>
          </div>

          {/* Right Column: Portrait flush to bottom */}
          <div className="lg:col-span-6 flex items-end justify-center lg:justify-end pt-6 lg:pt-12">
            <img
              src={cdnAsset('/images/The lady.webp')}
              alt="Explore a connected capability system"
              className="w-full max-w-[540px] lg:max-w-[600px] h-auto object-contain object-bottom"
              loading="lazy"
            />
          </div>
        </div>
      </div>
    </section>
  )
}

export default ConnectedCapabilitySection
