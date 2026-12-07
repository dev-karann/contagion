import React from 'react'
import { cdnAsset } from '@/lib/cdn'

export interface GoldFeatureSectionProps {
  title: React.ReactNode
  description: string
  imageSrc?: string
  imageAlt?: string
  ariaLabel?: string
}

export const GoldFeatureSection: React.FC<GoldFeatureSectionProps> = ({
  title,
  description,
  imageSrc = cdnAsset('/images/The lady.webp'),
  imageAlt = 'Feature highlight',
  ariaLabel = 'Feature highlight',
}) => {
  return (
    <section
      data-nav-theme="light"
      className="w-full bg-gold text-black overflow-hidden"
      aria-label={ariaLabel}
    >
      <div className="wrap">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-end min-h-[580px] lg:min-h-[680px]">
          {/* Left Column */}
          <div className="lg:col-span-6 lg:self-center py-20 md:py-32 space-y-6">
            <h2 className="d1 !font-medium text-black">{title}</h2>

            <p className="txt max-w-xl">{description}</p>
          </div>

          {/* Right Column: Portrait flush to bottom */}
          <div className="lg:col-span-6 flex items-end justify-center lg:justify-end pt-6 lg:pt-12">
            <img
              src={imageSrc}
              alt={imageAlt}
              className="w-full max-w-[540px] lg:max-w-[600px] h-auto object-contain object-bottom"
              loading="lazy"
            />
          </div>
        </div>
      </div>
    </section>
  )
}

export default GoldFeatureSection
