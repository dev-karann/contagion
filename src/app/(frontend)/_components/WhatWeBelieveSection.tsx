'use client'

import React, { useEffect, useRef, useState } from 'react'
import PrimaryButton from '@/components/ui/PrimaryButton'
import VideoPlayer from '@/components/ui/video/VideoPlayer'
import { cdnAsset } from '@/lib/cdn'

export interface StatItem {
  id: string
  valueText?: string
  targetNumber?: number
  suffix?: string
  title: string
  description: string
}

const DEFAULT_STATS: StatItem[] = [
  {
    id: 'global',
    valueText: 'Global',
    title: 'Delivery Footprint',
    description: 'Supporting clients across regions, industries, and time zones.',
  },
  {
    id: 'projects',
    targetNumber: 90,
    suffix: '+',
    title: 'Projects Delivered',
    description: 'Helping organisations solve challenges through learning, design, AI, and technology.',
  },
  {
    id: 'years',
    targetNumber: 25,
    suffix: '+',
    title: 'Years of Expertise',
    description: 'A multidisciplinary team combining strategy, creativity, and execution.',
  },
]

function AnimatedCount({
  target,
  suffix = '',
  start,
}: {
  target: number
  suffix?: string
  start: boolean
}) {
  const [count, setCount] = useState(0)
  const hasAnimated = useRef(false)

  useEffect(() => {
    if (!start || hasAnimated.current) return
    hasAnimated.current = true
    const duration = 1200
    const startTime = performance.now()

    const step = (now: number) => {
      const progress = Math.min((now - startTime) / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setCount(Math.round(eased * target))
      if (progress < 1) {
        requestAnimationFrame(step)
      }
    }

    requestAnimationFrame(step)
  }, [start, target])

  return (
    <span>
      {count}
      {suffix}
    </span>
  )
}

export interface WhatWeBelieveSectionProps {
  videoSrc?: string
  posterSrc?: string
  stats?: StatItem[]
}

export const WhatWeBelieveSection: React.FC<WhatWeBelieveSectionProps> = ({
  videoSrc,
  posterSrc = '/images/Home_Banner.webp',
  stats = DEFAULT_STATS,
}) => {
  const statsRowRef = useRef<HTMLDivElement>(null)
  const [statsVisible, setStatsVisible] = useState(false)

  useEffect(() => {
    const el = statsRowRef.current
    if (!el) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setStatsVisible(true)
          observer.disconnect()
        }
      },
      { threshold: 0.25 }
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <section className="w-full bg-white pt-[100px] pb-[60px]" aria-label="What we believe">
      <div className="wrap space-y-12 md:space-y-16">
        {/* Top Header Row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-end">
          <div className="lg:col-span-4 lg:self-start">
            <p className="spread flex items-center gap-3 text-black">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-black shrink-0" aria-hidden="true" />
              <span>WHAT WE BELIEVE</span>
            </p>
          </div>

          <div className="lg:col-span-4 space-y-5">
            <h2 className="text-[30px] sm:text-[36px] lg:text-[40px] font-medium leading-[1.12] tracking-[-0.02em] text-black">
              Virality isn&apos;t born.
              <br />
              It is made.
            </h2>

            <p className="txt max-w-md">
              We begin with the people a business wants to matter to: what they believe, how they behave, what they choose and what makes them belong. We turn that understanding into a strategic position, a distinctive identity and consistent experiences. Attention is useful. Connection is the ambition.
            </p>
          </div>

          <div className="lg:col-span-4 flex lg:justify-end">
            <PrimaryButton href="/work" showRightChevrons={false}>
              See all work
            </PrimaryButton>
          </div>
        </div>

        {/* Video Section (Placeholder until video is uploaded) */}
        <div className="relative w-full aspect-video rounded-[12px] overflow-hidden bg-surface">
          {videoSrc ? (
            <VideoPlayer
              videoUrl={cdnAsset(videoSrc)}
              poster={cdnAsset(posterSrc)}
              autoPlay={false}
              className="w-full h-full"
            />
          ) : (
            <>
              <img
                src={cdnAsset(posterSrc)}
                alt="Contagion showreel placeholder"
                className="w-full h-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                <div
                  className="w-20 h-20 md:w-24 md:h-24 rounded-full bg-white/85 backdrop-blur-sm flex items-center justify-center shadow-lg"
                  aria-label="Video placeholder"
                >
                  <svg
                    width="24"
                    height="28"
                    viewBox="0 0 24 28"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    className="ml-1 text-charcoal"
                    aria-hidden="true"
                  >
                    <path d="M22 14L2 26V2L22 14Z" fill="currentColor" />
                  </svg>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Bottom Stats Row */}
        <div
          ref={statsRowRef}
          className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-12 pt-2"
        >
          {stats.map((stat) => (
            <div key={stat.id} className="space-y-4">
              <div className="text-[36px] sm:text-[42px] font-medium leading-none tracking-[-0.02em] text-black">
                {stat.targetNumber !== undefined ? (
                  <AnimatedCount
                    target={stat.targetNumber}
                    suffix={stat.suffix}
                    start={statsVisible}
                  />
                ) : (
                  stat.valueText
                )}
              </div>

              <div className="border-t border-black/15 pt-4 space-y-1.5">
                <h3 className="text-[16px] font-semibold text-black">
                  {stat.title}
                </h3>
                <p className="txt">
                  {stat.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default WhatWeBelieveSection
