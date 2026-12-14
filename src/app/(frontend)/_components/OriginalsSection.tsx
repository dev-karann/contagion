'use client'

import React, { useState } from 'react'
import PrimaryButton from '@/components/ui/PrimaryButton'
import DownIndicator from '@/components/ui/DownIndicator'
import VideoPlayer from '@/components/ui/video/VideoPlayer'
import { cdnAsset } from '@/lib/cdn'

export interface OriginalFilmItem {
  id: string
  status: string
  title: string
  description: string
  poster: string
  videoSrc?: string
  featured?: boolean
}

const DEFAULT_FILMS: OriginalFilmItem[] = [
  {
    id: 'the-slip',
    status: 'IN PRODUCTION',
    title: 'The slip',
    description: 'One dance step. One beat. A whole city catches it.',
    poster: '/images/Home_Banner.webp',
    featured: true,
  },
  {
    id: 'the-chai-pour',
    status: 'IN PRODUCTION',
    title: 'The chai pour',
    description: 'A tapri trick travels from hand to hand, faster than gossip.',
    poster: '/images/homepage-cards-stack-3.webp',
  },
  {
    id: 'the-sneeze',
    status: 'IN PRODUCTION',
    title: 'The sneeze',
    description: 'The most contagious thing in the room is not what you think.',
    poster: '/images/homepage-cards-stack-4.webp',
  },
]

export interface OriginalsSectionProps {
  films?: OriginalFilmItem[]
  title?: React.ReactNode
  subtitle?: string
  ctaLabel?: string
  ctaHref?: string
}

export const OriginalsSection: React.FC<OriginalsSectionProps> = ({
  films = DEFAULT_FILMS,
  title = (
    <>
      Films made
      <br />
      to be passed on
    </>
  ),
  subtitle = 'Our own studio films, written by people and produced with AI. Each one turns a single human habit into something you cannot help sharing.',
  ctaLabel = 'Explore Originals',
  ctaHref = '/work',
}) => {
  const [playingId, setPlayingId] = useState<string | null>(null)

  return (
    <section className="w-full bg-white pt-[100px] pb-[60px]" aria-label="Contagion Originals">
      <div className="wrap space-y-12 md:space-y-16">
        {/* Centered Header */}
        <div className="text-center flex flex-col items-center">
          <p className="spread flex items-center justify-center gap-3 text-black mb-5">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-black shrink-0" aria-hidden="true" />
            <span>CONTAGION ORIGINALS</span>
          </p>

          <h2 className="d1 text-black max-w-3xl">{title}</h2>

          <p className="mt-6 txt max-w-xl">{subtitle}</p>
        </div>

        {/* 3-Video Grid: 1 Full Width + 2 Half Width */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-0">
          {films.map((film) => {
            const isPlaying = playingId === film.id && Boolean(film.videoSrc)

            return (
              <div
                key={film.id}
                className={`group relative overflow-hidden bg-black ${
                  film.featured ? 'md:col-span-2 aspect-video' : 'aspect-square'
                }`}
              >
                {isPlaying && film.videoSrc ? (
                  <VideoPlayer
                    videoUrl={cdnAsset(film.videoSrc)}
                    poster={cdnAsset(film.poster)}
                    autoPlay
                    className="h-full w-full"
                  />
                ) : (
                  <>
                    <img
                      src={cdnAsset(film.poster)}
                      alt={film.title}
                      className="h-full w-full object-cover object-center"
                      loading="lazy"
                    />

                    {/* Bottom Black Gradient Patch */}
                    <div
                      className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/85 via-black/40 to-transparent pointer-events-none"
                      aria-hidden="true"
                    />

                    {/* Center Play Button */}
                    <button
                      type="button"
                      onClick={() => {
                        if (film.videoSrc) setPlayingId(film.id)
                      }}
                      aria-label={`Play ${film.title}`}
                      className="absolute inset-0 flex items-center justify-center cursor-pointer"
                    >
                      <span className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-white/85 backdrop-blur-sm flex items-center justify-center shadow-lg transition-transform duration-300 group-hover:scale-105">
                        <svg
                          width="20"
                          height="24"
                          viewBox="0 0 24 28"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                          className="ml-1 text-charcoal"
                          aria-hidden="true"
                        >
                          <path d="M22 14L2 26V2L22 14Z" fill="currentColor" />
                        </svg>
                      </span>
                    </button>

                    {/* Bottom Overlay Text */}
                    <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8 md:p-10 pointer-events-none">
                      <p className="video-card-status flex items-center gap-2 text-white/90 mb-2">
                        <span className="inline-block h-1.5 w-1.5 rounded-full bg-white shrink-0" aria-hidden="true" />
                        <span>{film.status}</span>
                      </p>
                      <h3 className="video-card-title text-white mb-2">
                        {film.title}
                      </h3>
                      <p className="txt !text-white/85 max-w-lg">
                        {film.description}
                      </p>
                    </div>
                  </>
                )}
              </div>
            )
          })}
        </div>

        {/* Bottom Centered CTA & Down Indicator */}
        <div className="pt-2 flex flex-col items-center gap-[100px]">
          <PrimaryButton href="/what-we-do/film-and-motion">See all work</PrimaryButton>
          <DownIndicator />
        </div>
      </div>
    </section>
  )
}

export default OriginalsSection
