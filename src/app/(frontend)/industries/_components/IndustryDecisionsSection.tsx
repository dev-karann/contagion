import React from 'react'

export interface BrandDecisionItem {
  title: string
  description: string
}

export interface IndustryDecisionsSectionProps {
  heading?: React.ReactNode
  items: BrandDecisionItem[]
}

export const IndustryDecisionsSection: React.FC<IndustryDecisionsSectionProps> = ({
  heading = (
    <>
      Typical brand
      <br />
      decisions
    </>
  ),
  items,
}) => {
  return (
    <section
      className="w-full bg-white py-[80px] md:py-[110px]"
      aria-label="Typical brand decisions"
    >
      <div className="wrap">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Column */}
          <div className="lg:col-span-6">
            <h2 className="d1 !font-medium text-black">{heading}</h2>
          </div>

          {/* Right Column */}
          <div className="lg:col-span-6 border-l border-[var(--mint-bright)] pl-6 md:pl-8">
            <div className="divide-y divide-black/10">
              {items.map((item, idx) => (
                <div
                  key={item.title}
                  className={idx === 0 ? 'pb-5' : 'py-5'}
                >
                  <h3 className="text-[16px] md:text-[16px] font-medium text-black mb-1">
                    {item.title}
                  </h3>
                  <p className="text-[16px] md:text-[16px] font-light text-black leading-relaxed">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default IndustryDecisionsSection
