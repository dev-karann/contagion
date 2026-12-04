import React from 'react'
import DownIndicator from '@/components/ui/DownIndicator'
import PrimaryButton from '@/components/ui/PrimaryButton'
import PassItOnGrid from './PassItOnGrid'

export interface PassItOnSectionProps {
  intro?: string
  showBottomCta?: boolean
}

const DEFAULT_INTRO =
  'The best stories do not end when a campaign stops. People choose to carry them forward. That is the kind of connection we want to help brands create.'

export const PassItOnSection: React.FC<PassItOnSectionProps> = ({
  intro = DEFAULT_INTRO,
  showBottomCta = true,
}) => {
  return (
    <section className="w-full bg-white pt-[60px] pb-[100px] overflow-hidden" aria-label="Pass it on">
      <div className="wrap flex flex-col items-center text-center">
        {/* Top Down Indicator + Intro */}
        <div className="mb-[100px]">
          <DownIndicator />
        </div>

        <p className="txt max-w-xl mb-12 md:mb-16">
          {intro}
        </p>
      </div>

      {/* Radial Yellow Spread Dot Grid + PASS IT ON (1600px max width) */}
      <PassItOnGrid />

      {showBottomCta && (
        <div className="wrap flex flex-col items-center text-center">
          {/* Bottom CTA Block */}
          <div className="mt-14 md:mt-20 flex flex-col items-center space-y-5">
            <h2 className="d1 text-black">
              Make your
              <br />
              business contagious.
            </h2>

            <p className="txt max-w-lg">
              Start with a short conversation about what you are building, changing or trying to achieve.
            </p>

            <div className="pt-3">
              <PrimaryButton href="/work">See all work</PrimaryButton>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}

export default PassItOnSection
