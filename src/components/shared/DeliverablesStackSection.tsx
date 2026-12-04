'use client'

import React from 'react'

export interface DeliverableItem {
  id: string
  text: string
  icon: React.ReactNode
}

export interface DeliverablesStackSectionProps {
  title: React.ReactNode
  items: DeliverableItem[]
  className?: string
  ariaLabel?: string
}

export const DeliverablesStackSection: React.FC<DeliverablesStackSectionProps> = ({
  title,
  items,
  className = '',
  ariaLabel = 'What we deliver',
}) => {
  return (
    <section
      className={`w-full bg-white pt-[60px] pb-[100px] ${className}`.trim()}
      aria-label={ariaLabel}
    >
      <div className="wrap">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Sticky Heading */}
          <div className="lg:col-span-5 lg:sticky lg:top-32">
            <h2 className="d1 !font-medium text-black">{title}</h2>
          </div>

          {/* Right Stacking Cards */}
          <div className="lg:col-span-7 flex flex-col gap-4">
            {items.map((item, idx) => (
              <div
                key={item.id}
                className="sticky bg-white border border-[#CFCFCF] py-5 px-7 md:py-6 md:px-9 flex items-center gap-5 md:gap-6"
                style={{
                  top: `${112 + idx * 16}px`,
                  zIndex: idx + 1,
                }}
              >
                <div className="w-[70px] h-[70px] rounded-full border border-[#CFCFCF] flex items-center justify-center shrink-0 text-black">
                  <span className="w-[25px] h-[25px] flex items-center justify-center">
                    {item.icon}
                  </span>
                </div>

                <p className="text-[16px] text-black leading-snug">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

export default DeliverablesStackSection
