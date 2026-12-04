'use client'

import React from 'react'
import DownIndicator from '@/components/ui/DownIndicator'

export interface PrincipleItem {
  number: string
  title: string
  description: string
}

export interface PrinciplesStackSectionProps {
  headerTitle?: React.ReactNode
  headerDescription?: string
  items: PrincipleItem[]
  showDownIndicator?: boolean
  className?: string
  ariaLabel?: string
}

export const PrinciplesStackSection: React.FC<PrinciplesStackSectionProps> = ({
  headerTitle,
  headerDescription,
  items,
  showDownIndicator = false,
  className = '',
  ariaLabel = 'Principles',
}) => {
  return (
    <section
      className={`w-full bg-white pt-[100px] pb-[100px] ${className}`.trim()}
      aria-label={ariaLabel}
    >
      <div className="wrap">
        {(headerTitle || headerDescription) && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-start mb-12 md:mb-16">
            {headerTitle && (
              <div className="lg:col-span-5">
                <h2 className="d1 !font-medium text-black">{headerTitle}</h2>
              </div>
            )}
            {headerDescription && (
              <div className="lg:col-span-7">
                <p className="text-[18px] font-light text-black/80 leading-relaxed">
                  {headerDescription}
                </p>
              </div>
            )}
          </div>
        )}

        <div className="flex flex-col gap-6">
          {items.map((item, idx) => (
            <article
              key={item.number}
              className="sticky top-20 bg-white min-h-[340px] md:min-h-[260px] py-10 md:py-14 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-start"
              style={{ zIndex: idx + 1 }}
            >
              <div className="lg:col-span-5">
                <p className="spread text-[#636363] mb-4">{item.number} —</p>
                <h2 className="text-[28px] md:text-[36px] font-medium text-black leading-[1.15]">
                  {item.title}
                </h2>
              </div>

              <div className="lg:col-span-7 lg:pt-8">
                <p className="text-[18px] font-light text-black/80 leading-relaxed">
                  {item.description}
                </p>
              </div>
            </article>
          ))}
        </div>

        {showDownIndicator && (
          <div className="flex justify-center">
            <DownIndicator />
          </div>
        )}
      </div>
    </section>
  )
}

export default PrinciplesStackSection
