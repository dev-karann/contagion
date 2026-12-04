'use client'

import React, { useState } from 'react'
import { cdnAsset } from '@/lib/cdn'
import styles from './FooterTestimonials.module.css'

export interface TestimonialItem {
  id: string
  rating?: number
  paragraphs: string[]
  author: string
  role: string
  company: string
}

const DEFAULT_TESTIMONIALS: TestimonialItem[] = [
  {
    id: 'clinton',
    rating: 5,
    paragraphs: [
      '“Qquench Media partnered with us to create Instagram story videos and EDMs, significantly enhancing our social media presence.',
      'Their innovative approach and meticulous attention to detail were evident in every phase of the project. The visual impact and effectiveness of their designs have been instrumental in boosting our marketing efforts.”',
    ],
    author: 'Clinton',
    role: 'VP Global Branding',
    company: 'Karma Group',
  },
  {
    id: 'ananya',
    rating: 5,
    paragraphs: [
      '“Contagion helped us sharpen our brand positioning and launch a campaign that our customers genuinely wanted to share.',
      'From strategy through production, every decision felt intentional, fast, and rooted in real human insight.”',
    ],
    author: 'Ananya',
    role: 'Head of Brand',
    company: 'Verve Studios',
  },
  {
    id: 'rohan',
    rating: 5,
    paragraphs: [
      '“Working with the team transformed how we communicate our product story across markets.',
      'Their blend of creative taste and AI-assisted workflows gave us flagship-level craft at remarkable speed.”',
    ],
    author: 'Rohan',
    role: 'Director of Growth',
    company: 'Northstar Labs',
  },
]

const AVATAR_COLUMNS: string[][] = [
  [
    '/images/Home_Banner.webp',
    '/images/homepage-cards-stack-1.webp',
    '/images/homepage-cards-stack-2.webp',
    '/images/The lady.webp',
  ],
  [
    '/images/homepage-cards-stack-1.webp',
    '/images/homepage-cards-stack-3.webp',
    '/images/Home_Banner.webp',
    '/images/homepage-cards-stack-4.webp',
  ],
  [
    '/images/homepage-cards-stack-2.webp',
    '/images/The lady.webp',
    '/images/homepage-cards-stack-4.webp',
    '/images/homepage-cards-stack-1.webp',
  ],
  [
    '/images/homepage-cards-stack-3.webp',
    '/images/homepage-cards-stack-4.webp',
    '/images/homepage-cards-stack-2.webp',
    '/images/Home_Banner.webp',
  ],
]

export interface FooterTestimonialsProps {
  items?: TestimonialItem[]
}

export const FooterTestimonials: React.FC<FooterTestimonialsProps> = ({
  items = DEFAULT_TESTIMONIALS,
}) => {
  const [activeIndex, setActiveIndex] = useState(0)
  const current = items[activeIndex] || items[0]

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + items.length) % items.length)
  }

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % items.length)
  }

  return (
    <section
      data-nav-theme="light"
      className="w-full bg-white text-black py-16 md:py-24"
      aria-label="Testimonials"
    >
      <div className="w-full max-w-[1600px] mx-auto px-5 md:px-10">
        <p className="spread flex items-center justify-center gap-3 text-black mb-12 md:mb-16">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-black shrink-0" aria-hidden="true" />
          <span>TESTIMONIALS</span>
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-[auto_1fr] gap-10 lg:gap-[120px] items-center">
          {/* Left Column: 4x4 Animated Avatar Grid */}
          <div className="flex justify-center lg:justify-start">
            <div className={`${styles.marqueeMask} grid grid-cols-4 gap-3 sm:gap-4 w-fit`}>
              {AVATAR_COLUMNS.map((colImages, colIdx) => {
                const isDown = colIdx === 0 || colIdx === 2
                return (
                  <div
                    key={`avatar-col-${colIdx}`}
                    className={isDown ? styles.trackDown : styles.trackUp}
                  >
                    {[...colImages, ...colImages].map((src, rowIdx) => (
                      <div
                        key={`avatar-${colIdx}-${rowIdx}`}
                        className="w-[72px] h-[72px] sm:w-[90px] sm:h-[90px] shrink-0 bg-surface flex items-center justify-center"
                      >
                        <img
                          src={cdnAsset(src)}
                          alt=""
                          className="w-[44px] h-[44px] sm:w-[54px] sm:h-[54px] rounded-full object-cover object-center"
                          loading="lazy"
                        />
                      </div>
                    ))}
                  </div>
                )
              })}
            </div>
          </div>

          {/* Right Column: Testimonial Carousel */}
          <div className="flex flex-col justify-between min-h-[340px] min-w-0">
            <div className="flex-1 flex flex-col justify-center">
              {/* Sliding Track */}
              <div className="overflow-hidden w-full">
                <div
                  className="flex items-center transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  style={{ transform: `translateX(-${activeIndex * 100}%)` }}
                >
                  {items.map((item) => (
                    <div key={item.id} className="w-full shrink-0 space-y-6">
                      {/* 5 Stars */}
                      <div className="flex items-center gap-1.5 text-muted" aria-label={`${item.rating || 5} out of 5 stars`}>
                        {Array.from({ length: item.rating || 5 }).map((_, i) => (
                          <svg
                            key={i}
                            width="16"
                            height="16"
                            viewBox="2 2 20 19.02"
                            fill="currentColor"
                            aria-hidden="true"
                          >
                            <path d="M12 2l2.9 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l7.1-1.01L12 2z" />
                          </svg>
                        ))}
                      </div>

                      {/* Quote */}
                      <div className="space-y-4 max-w-2xl">
                        {item.paragraphs.map((p, idx) => (
                          <p key={idx} className="txt !text-[18px] !leading-[26px] text-black">
                            {p}
                          </p>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Divider + Author & Fixed Carousel Controls */}
            <div className="mt-10 pt-6 border-t border-black/10 flex items-end justify-between gap-4">
              <div className="overflow-hidden flex-1 min-w-0">
                <div
                  className="flex transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  style={{ transform: `translateX(-${activeIndex * 100}%)` }}
                >
                  {items.map((item) => (
                    <div key={`${item.id}-author`} className="w-full shrink-0">
                      <p className="text-[18px] font-normal text-black leading-snug">
                        {item.author}
                      </p>
                      <p className="text-[16px] font-medium text-black leading-snug mt-0.5">
                        {item.role}
                      </p>
                      <p className="text-[14px] font-normal text-muted leading-snug">
                        {item.company}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Previous testimonial"
                  className="w-10 h-10 rounded-full bg-black text-white flex items-center justify-center hover:bg-charcoal transition-colors cursor-pointer"
                >
                  <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <path
                      d="M10 3L5 8L10 13"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next testimonial"
                  className="w-10 h-10 rounded-full bg-black text-white flex items-center justify-center hover:bg-charcoal transition-colors cursor-pointer"
                >
                  <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <path
                      d="M6 3L11 8L6 13"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default FooterTestimonials
