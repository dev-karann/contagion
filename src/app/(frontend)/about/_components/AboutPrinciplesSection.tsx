'use client'

import React from 'react'

const PRINCIPLES = [
  {
    number: '01',
    title: 'What makes the work ours',
    description:
      'Research should produce a useful question. Strategy should make choices easier. Identity should make the brand recognizable. Campaigns should give people a reason to engage. Intelligent technology should serve the idea rather than distract from it. The brand is expressive, but the work still has to be practical.',
  },
  {
    number: '02',
    title: 'A contemporary company with experienced roots',
    description:
      'CONTAGION was established as a creative identity around 2022. It operates within the wider Qquench Media context, drawing on a team with more than two decades of experience in design, learning and digital experiences. We should distinguish the heritage of people and parent organization from the age of CONTAGION itself.',
  },
  {
    number: '03',
    title: 'For the companies we want to work with',
    description:
      'We are interested in ambitious founders, growing consumer and technology brands, marketing leaders and established companies ready for a distinctive new chapter. Our international focus includes the United States and UAE, with delivery models adapted to client and partner requirements.',
  },
  {
    number: '04',
    title: 'A note about the name',
    description:
      'CONTAGION is an expression of how ideas and connections can travel, not a promise that any campaign will become viral. The historic signature PASS IT ON is used in the creative history and needs appropriate legal review before broader commercial rollout.',
  },
]

export const AboutPrinciplesSection: React.FC = () => {
  return (
    <section
      className="w-full bg-white pt-[100px] pb-[100px]"
      aria-label="Our principles"
    >
      <div className="wrap">
        <div className="flex flex-col gap-6">
          {PRINCIPLES.map((item, idx) => (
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
      </div>
    </section>
  )
}

export default AboutPrinciplesSection
