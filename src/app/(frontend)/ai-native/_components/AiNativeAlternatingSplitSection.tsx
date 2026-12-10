import React from 'react'
import Image from 'next/image'
import DownIndicator from '@/components/ui/DownIndicator'
import { cdnAsset } from '@/lib/cdn'

export interface AlternatingSplitItem {
  id: string
  title: React.ReactNode
  description: string
  image: string
  imageAlt: string
  imagePosition?: 'left' | 'right'
}

export interface AiNativeAlternatingSplitSectionProps {
  items: AlternatingSplitItem[]
  className?: string
  ariaLabel?: string
}

export const AiNativeAlternatingSplitSection: React.FC<AiNativeAlternatingSplitSectionProps> = ({
  items,
  className = '',
  ariaLabel = 'Service details',
}) => {
  return (
    <section
      className={`w-full bg-[#F7F7F7] py-[80px] md:py-[110px] ${className}`.trim()}
      aria-label={ariaLabel}
    >
      <div className="wrap space-y-[28px] md:space-y-[44px]">
        {items.map((item, idx) => {
          const isImageLeft =
            item.imagePosition !== undefined ? item.imagePosition === 'left' : idx % 2 === 1

          return (
            <div
              key={item.id}
              className="grid grid-cols-1 lg:grid-cols-10 gap-8 lg:gap-12 items-center"
            >
              {/* Text Column (40% on desktop) */}
              <div
                className={`lg:col-span-4 ${
                  isImageLeft ? 'lg:order-2' : 'lg:order-1'
                }`}
              >
                <h2 className="text-[28px] md:text-[34px] lg:text-[40px] font-normal text-black leading-[1.15] mb-5">
                  {item.title}
                </h2>
                <p className="txt text-black/75 leading-relaxed">{item.description}</p>
              </div>

              {/* Image Column (60% on desktop) */}
              <div
                className={`lg:col-span-6 ${
                  isImageLeft ? 'lg:order-1' : 'lg:order-2'
                }`}
              >
                <div className="relative w-full aspect-[16/10] min-h-[260px] overflow-hidden bg-surface rounded-sm">
                  <Image
                    src={cdnAsset(item.image)}
                    alt={item.imageAlt}
                    fill
                    unoptimized
                    sizes="(max-width: 1023px) 100vw, 60vw"
                    className="object-cover object-center"
                  />
                </div>
              </div>
            </div>
          )
        })}

       
      </div>
    </section>
  )
}

export default AiNativeAlternatingSplitSection
