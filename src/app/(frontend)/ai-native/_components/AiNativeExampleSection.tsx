import React from 'react'
import PrimaryButton from '@/components/ui/PrimaryButton'
import { cdnAsset } from '@/lib/cdn'

export interface AiNativeExampleSectionProps {
  title?: React.ReactNode
  description?: string
  imageSrc?: string
  ctaLabel?: string
  ctaHref?: string
}

export const AiNativeExampleSection: React.FC<AiNativeExampleSectionProps> = ({
  title = (
    <>
      An example
      <br />
      engagement,
      <br />
      not a claimed
      <br />
      client case
    </>
  ),
  description = 'Imagine a lifestyle brand launching six products in three markets. The core idea and hero campaign are developed by people. An approved production workflow assists with approved aspect-ratio versions, selected localization drafts, asset naming and review routing. Local language reviewers, brand leads and compliance owners approve materials before release. The gain sought is operational clarity and controlled speed, not an unverified promise of cost savings.',
  imageSrc = '/images/The lady.webp',
  ctaLabel,
  ctaHref = '#contact',
}) => {
  return (
    <section
      data-nav-theme="light"
      className="w-full bg-gold text-black overflow-hidden"
      aria-label="An example engagement, not a claimed client case"
    >
      <div className="wrap">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-end min-h-[580px] lg:min-h-[680px]">
          {/* Left Column */}
          <div className="lg:col-span-6 lg:self-center py-20 md:py-32 space-y-6">
            <h2 className="d1 !font-medium text-black">{title}</h2>

            <p className="txt max-w-xl">{description}</p>

            {ctaLabel && (
              <div className="pt-2">
                <PrimaryButton
                  href={ctaHref}
                  showLeftChevrons={false}
                  variant="outline"
                >
                  {ctaLabel}
                </PrimaryButton>
              </div>
            )}
          </div>

          {/* Right Column: Portrait flush to bottom */}
          <div className="lg:col-span-6 flex items-end justify-center lg:justify-end pt-6 lg:pt-12">
            <img
              src={cdnAsset(imageSrc)}
              alt="An example engagement, not a claimed client case"
              className="w-full max-w-[540px] lg:max-w-[600px] h-auto object-contain object-bottom"
              loading="lazy"
            />
          </div>
        </div>
      </div>
    </section>
  )
}

export default AiNativeExampleSection
