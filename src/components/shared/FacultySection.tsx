'use client'

import React from 'react'
import { Button } from '@/components/ui/Button'
import Label from '@/components/ui/Label'
import StatCard, { StatCardVariant } from '@/components/ui/StatCard'
import VideoCard, { VideoThumbFit } from '@/components/ui/VideoCard'

export interface FacultySectionProps {
  id?: string
  className?: string
  /**
   * Style variant for the 3x ISO card:
   * - 'highlight' (default): Dark navy card with yellow accent border, blending into bento
   * - 'default': Standard dark navy card
   * - 'lemon': Solid yellow fill card
   */
  isoVariant?: StatCardVariant
  /**
   * Video source URL for the Meet Juily and JB card
   * @default '/videos/Studio Ad Founder Intro.mp4'
   */
  videoUrl?: string
  /**
   * Optional custom poster URL override (defaults to auto-derived from videoUrl)
   */
  posterUrl?: string
  /**
   * Poster image sizing behavior ('fill' default or 'fit')
   */
  thumbFit?: VideoThumbFit
  /**
   * Card border control. Defaults to false in dark band-deep sections to prevent stark white border outline.
   */
  border?: boolean | string
}

export const FacultySection: React.FC<FacultySectionProps> = ({
  id = 'who-teaches',
  className = '',
  isoVariant = 'highlight',
  videoUrl = '/videos/Studio Ad Founder Intro.mp4',
  posterUrl,
  thumbFit = 'fill',
  border = false,
}) => {
  return (
    <section
      className={`wrap mb-[clamp(90px,10vw,140px)] ${className}`.trim()}
      id={id}
      aria-labelledby="faculty-heading"
    >
      <div className="band-deep">
        {/* Section Header */}
        <div className="sh">
          <div>
            <Label dot className="!text-[#9fb0cc]">
              Proof of impact
            </Label>
            <h2 id="faculty-heading" className="d2 !text-white max-w-[300px]">
              Proof, <span className="grey !text-[rgba(201,210,227,0.55)]">not promises.</span>
            </h2>
          </div>
          <p className="txt self-end !pt-0 !text-[#c9d2e3]">
            Studio Incubator is the learning studio of Qquench, which designs learning, UX and AI
            automation for organisations worldwide. Juily, JB and other working professionals teach
            in the studio.
          </p>
        </div>

        {/* Bento Grid: 7 Statistics with Circle Icon Badges & Animated Counters */}
        <div className="mt-14 grid grid-cols-1 gap-[18px] sm:grid-cols-2 lg:grid-cols-4">
          {/* STAT 1: 25+ YRS (WIDE: 2 COLS) */}
          <StatCard
            wide
            label="Qquench"
            value={25}
            suffix="+ yrs"
            description="Of design, learning and digital work for organisations worldwide."
            iconClassName="rounded-xl bg-[#3D4C70] text-[#FFFC6A]"
            icon={
              <svg
                viewBox="0 0 24 24"
                width="24"
                height="24"
                focusable="false"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M5 15c-1.5 1.3-2 5-2 5s3.7-.5 5-2c.7-.8.7-2.1-.1-2.9a2.1 2.1 0 0 0-2.9-.1zM12 15l-3-3a22 22 0 0 1 2-3.9A12.9 12.9 0 0 1 22 2c0 2.7-.8 7.5-6 11a22.4 22.4 0 0 1-4 2zM9 12H4s.6-3 2-4c1.6-1.1 5 0 5 0M12 15v5s3-.6 4-2c1.1-1.6 0-5 0-5" />
              </svg>
            }
          />

          {/* STAT 2: 432+ */}
          <StatCard
            label="Qquench · projects"
            value={432}
            suffix="+"
            description="Enterprise learning, UX architecture and AI automation."
            iconClassName="rounded-xl bg-[#3D4C70] text-[#FFFC6A]"
            icon={
              <svg
                viewBox="0 0 24 24"
                width="24"
                height="24"
                focusable="false"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M4 20V12h4v8M10 20V8h4v12M16 20V4h4v16M3 20h18" />
              </svg>
            }
          />

          {/* STAT 3: 3× ISO (Dark navy card with yellow accent border) */}
          <StatCard
            variant={isoVariant}
            label="Qquench · certified"
            value={3}
            suffix="× ISO"
            description="ISO 9001 · ISO 27001 · ISO 14001"
            iconClassName="rounded-xl bg-[#3D4C70] text-[#FFFC6A]"
            icon={
              <svg
                viewBox="0 0 24 24"
                width="24"
                height="24"
                focusable="false"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 3a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM8.5 14L7 22l5-3 5 3-1.5-8" />
              </svg>
            }
          />

          {/* STAT 4: 11 YRS */}
          <StatCard
            label="Teaching in Pune"
            value={11}
            suffix=" yrs"
            description="Training designers at the studio since 2015."
            iconClassName="rounded-xl bg-[#3D4C70] text-[#FFFC6A]"
            icon={
              <svg
                viewBox="0 0 24 24"
                width="24"
                height="24"
                focusable="false"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2" />
              </svg>
            }
          />

          {/* STAT 5: 40+ */}
          <StatCard
            label="Public reviews"
            value={40}
            suffix="+"
            description="From UI/UX and design alumni, quoted word for word."
            iconClassName="rounded-xl bg-[#3D4C70] text-[#FFFC6A]"
            icon={
              <svg
                viewBox="0 0 24 24"
                width="24"
                height="24"
                focusable="false"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM12 11a1 1 0 1 0 0 2 1 1 0 0 0 0-2z" />
              </svg>
            }
          />

          {/* STAT 6: 2022 */}
          <StatCard
            label="Qquench · agentic AI"
            value={2022}
            locale={false}
            description="The year Qquench delivered an agentic AI solution for a luxury hospitality client."
            iconClassName="rounded-xl bg-[#3D4C70] text-[#FFFC6A]"
            icon={
              <svg
                viewBox="0 0 24 24"
                width="24"
                height="24"
                focusable="false"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" />
              </svg>
            }
          />

          {/* STAT 7: UN */}
          <StatCard
            label="Qquench · recognition"
            value="UN"
            description="Preferred vendor through WMU."
            iconClassName="rounded-xl bg-[#3D4C70] text-[#FFFC6A]"
            icon={
              <svg
                viewBox="0 0 24 24"
                width="24"
                height="24"
                focusable="false"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9S14.5 18.4 12 21c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z" />
              </svg>
            }
          />
        </div>

        {/* Video Card (Meet Juily & JB) & Solid White Faculty Callout */}
        <div className="mt-[18px] grid gap-[18px] lg:grid-cols-[1.2fr_.8fr]">
          <VideoCard
            tag="Faculty"
            tagVariant="soft-yellow"
            title="Meet Juily and JB"
            description={<>Who teaches, and how the studio works.</>}
            videoUrl={videoUrl}
            poster={posterUrl}
            thumbFit={thumbFit}
            border={border}
            status=""
            duration="[1:23]"
            ariaLabel="Video: Meet Juily and JB"
          />

          {/* Solid White Card */}
          <div
            className="card white flex flex-col justify-between gap-5 rounded-[28px] !border-white !bg-cover !bg-center !backdrop-filter-none p-7 shadow-card"
            style={{
              backgroundImage: "url('/images/home-card-bg.webp')",
            }}
          >
            <Label variant="light-yellow" className="self-start">
              Who teaches
            </Label>
            <p className="text-[20px] leading-relaxed text-ink">
              Juily and Jitendra (JB) lead the studio, with other working professionals who build
              and ship AI products.
            </p>
            <Button href="/about" variant="ghost" size="sm" className="self-start">
              About the studio
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}

export default FacultySection
