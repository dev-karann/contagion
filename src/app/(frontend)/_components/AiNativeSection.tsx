import React from 'react'
import PrimaryButton from '@/components/ui/PrimaryButton'
import { cdnAsset } from '@/lib/cdn'

export const AiNativeSection: React.FC = () => {
  return (
    <section
      data-nav-theme="light"
      className="w-full bg-gold text-black overflow-hidden"
      aria-label="AI-Native"
    >
      <div className="wrap">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-end min-h-[580px] lg:min-h-[680px]">
          {/* Left Column */}
          <div className="lg:col-span-6 py-20 md:py-32 space-y-6">
            <p className="spread flex items-center gap-3 text-black">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-black shrink-0" aria-hidden="true" />
              <span>AI-NATIVE</span>
            </p>

            <h2 className="d1 text-black">
              Human ideas.
              <br />
              Intelligently amplified.
            </h2>

            <p className="txt max-w-xl">
              AI is part of our creative and operational toolkit, not a substitute for empathy, ideas or accountability. We use it where it can meaningfully improve exploration, production, adaptation, intelligence or connected customer experiences, with people directing the work and reviewing the result. AI-assisted production, creative adaptation, conversational agents and brand intelligence can make a powerful idea more usable, more responsive and easier to manage. Our approach keeps the concept, judgment, rights and release decisions with people.
            </p>

            <div className="pt-2">
              <PrimaryButton href="/ai-native" variant="outline" showLeftChevrons={false}>
                Explore AI-Native
              </PrimaryButton>
            </div>
          </div>

          {/* Right Column: Portrait flush to bottom */}
          <div className="lg:col-span-6 flex items-end justify-center lg:justify-end pt-6 lg:pt-12">
            <img
              src={cdnAsset('/images/The lady.webp')}
              alt="Human ideas, intelligently amplified"
              className="w-full max-w-[540px] lg:max-w-[600px] h-auto object-contain object-bottom"
              loading="lazy"
            />
          </div>
        </div>
      </div>
    </section>
  )
}

export default AiNativeSection
