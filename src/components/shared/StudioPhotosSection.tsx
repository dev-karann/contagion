import React from 'react'
import Link from 'next/link'
import Label from '@/components/ui/Label'
import { cn } from '@/lib/utils'
import { cdnAsset } from '@/lib/cdn'
import styles from './StudioPhotosSection.module.css'

export interface StudioPhotoItem {
  title: string
  alt: string
  src: string
}

export const DEFAULT_ROW_1_PICS: StudioPhotoItem[] = [
  {
    title: 'Hands-on studio session',
    alt: 'Learners working together at a long studio table',
    src: '/images/studio/hands-on-studio-session.webp',
  },
  {
    title: 'Empathy mapping',
    alt: 'An empathy map on the wall, covered in sticky notes',
    src: '/images/studio/empathy-mapping.webp',
  },
  {
    title: 'Our studio, Shivajinagar',
    alt: 'The Studio Incubator studio with plants and pendant lights',
    src: '/images/studio/our-studio-shivajinagar.webp',
  },
  {
    title: 'Low-fi wireframes',
    alt: 'Paper wireframes being sketched',
    src: '/images/studio/low-fi-wireframes.webp',
  },
  {
    title: 'A batch at the studio',
    alt: 'A batch of learners standing together in the studio',
    src: '/images/studio/batch-at-the-studio.webp',
  },
  {
    title: 'Ideation wall',
    alt: 'A glass wall of ideas on sticky notes',
    src: '/images/studio/ideation-wall.webp',
  },
  {
    title: 'Information architecture',
    alt: 'Sticky notes arranged into a site map',
    src: '/images/studio/information-architecture.webp',
  },
  {
    title: 'Group discussion',
    alt: 'Learners discussing a sketch around a table',
    src: '/images/studio/group-discussion.webp',
  },
  {
    title: 'User personas wall',
    alt: 'A wall of hand-drawn user personas',
    src: '/images/studio/user-personas-wall.webp',
  },
  {
    title: 'Studio celebrations',
    alt: 'The team celebrating a festival in the studio',
    src: '/images/studio/studio-celebrations.webp',
  },
]

export const DEFAULT_ROW_2_PICS: StudioPhotoItem[] = [
  {
    title: 'Card sorting',
    alt: 'A learner sorting cards on a table',
    src: '/images/studio/card-sorting.webp',
  },
  {
    title: 'Making and prototyping',
    alt: 'Learners making prototypes with craft materials',
    src: '/images/studio/making-and-prototyping.webp',
  },
  {
    title: 'Competitive analysis',
    alt: 'Competitive analysis charts on paper',
    src: '/images/studio/competitive-analysis.webp',
  },
  {
    title: 'Sorting the findings',
    alt: 'A learner arranging findings on a wall',
    src: '/images/studio/sorting-the-findings.webp',
  },
  {
    title: 'A powerhouse of imagination',
    alt: 'The studio lounge with a mural',
    src: '/images/studio/powerhouse-of-imagination.webp',
  },
  {
    title: 'Paper wireframes',
    alt: 'A paper phone wireframe with sticky notes',
    src: '/images/studio/paper-wireframes.webp',
  },
  {
    title: 'Affinity sorting',
    alt: 'A learner placing notes on a glass wall',
    src: '/images/studio/affinity-sorting.webp',
  },
  {
    title: 'Deep work',
    alt: 'A learner concentrating on a sketch',
    src: '/images/studio/deep-work.webp',
  },
  {
    title: 'Site maps by hand',
    alt: 'A hand drawing a site map',
    src: '/images/studio/site-maps-by-hand.webp',
  },
  {
    title: 'Batch day',
    alt: 'A batch of learners at the studio',
    src: '/images/studio/batch-day.webp',
  },
  {
    title: 'Team dinner',
    alt: 'Learners and faculty at a team dinner',
    src: '/images/studio/team-dinner.webp',
  },
]

export interface StudioPhotosSectionProps {
  id?: string
  className?: string
  label?: string
  title?: React.ReactNode
  subtitle?: React.ReactNode
  items?: {
    id?: string
    title: string
    alt?: string
    src: string
    row?: 1 | 2
    order?: number
    isActive?: boolean
  }[]
  config?: {
    ctaText?: string
    ctaUrl?: string
    [key: string]: any
  }
  row1Pics?: StudioPhotoItem[]
  row2Pics?: StudioPhotoItem[]
}

export const StudioPhotosSection: React.FC<StudioPhotosSectionProps> = ({
  id = 'inside-the-studio',
  className = '',
  label = 'Inside the studio',
  title = (
    <>
      See where the work happens. <span className="grey">Our studio in Pune.</span>
    </>
  ),
  subtitle = (
    <>
      Real desks, real walls, real critique. Come and see it for yourself at a{' '}
      <Link
        href="/book-a-session"
        className="text-ink underline hover:text-blue-link transition-colors"
      >
        free Saturday session
      </Link>
      .
    </>
  ),
  items,
  config,
  row1Pics = DEFAULT_ROW_1_PICS,
  row2Pics = DEFAULT_ROW_2_PICS,
}) => {
  const activeItems = items ? items.filter((i) => i.isActive !== false) : null
  const effectiveRow1 = activeItems
    ? activeItems.filter((i) => (i.row ?? 1) === 1).map((i) => ({ title: i.title, alt: i.alt || i.title, src: i.src }))
    : row1Pics
  const effectiveRow2 = activeItems
    ? activeItems.filter((i) => i.row === 2).map((i) => ({ title: i.title, alt: i.alt || i.title, src: i.src }))
    : row2Pics

  return (
    <section
      className={cn('py-[clamp(30px,3.5vw,48px)]', className)}
      id={id}
      aria-labelledby={`${id}-heading`}
    >
      {/* Section Header */}
      <div className="wrap mb-9 flex flex-wrap items-end justify-between gap-5">
        <div className="flex min-w-0 flex-col gap-3.5">
          {label && <Label dot>{label}</Label>}
          <h2
            id={`${id}-heading`}
            className="m-0 text-[clamp(32px,4.5vw,64px)] lg:text-[64px] font-bold leading-[1.08] tracking-[-0.035em] text-ink"
          >
            {title}
          </h2>
        </div>
        {subtitle && (
          <p className="m-0 text-[15.5px] leading-[1.7] text-fg-2">{subtitle}</p>
        )}
      </div>

      {/* Photos Tickers Container */}
      <div role="region" aria-label="Photos from the studio">
        {/* Row 1: Forward Marquee */}
        <div className={styles.picsRow}>
          <div className={styles.picsTrack}>
            {effectiveRow1.map((pic, idx) => (
              <figure key={`p1-${pic.title}-${idx}`} className={styles.picCard}>
                <img src={cdnAsset(pic.src)} alt={pic.alt} loading="lazy" />
                <figcaption className={styles.picCaption}>{pic.title}</figcaption>
              </figure>
            ))}
            {/* Duplicated set for seamless infinite loop */}
            {effectiveRow1.map((pic, idx) => (
              <figure
                key={`p1-dup-${pic.title}-${idx}`}
                className={styles.picCard}
                aria-hidden="true"
              >
                <img src={cdnAsset(pic.src)} alt="" loading="lazy" />
                <figcaption className={styles.picCaption}>{pic.title}</figcaption>
              </figure>
            ))}
          </div>
        </div>

        {/* Row 2: Reverse Marquee */}
        <div className={styles.picsRow}>
          <div className={styles.picsTrackRev}>
            {effectiveRow2.map((pic, idx) => (
              <figure key={`p2-${pic.title}-${idx}`} className={styles.picCard}>
                <img src={cdnAsset(pic.src)} alt={pic.alt} loading="lazy" />
                <figcaption className={styles.picCaption}>{pic.title}</figcaption>
              </figure>
            ))}
            {/* Duplicated set for seamless infinite loop */}
            {effectiveRow2.map((pic, idx) => (
              <figure
                key={`p2-dup-${pic.title}-${idx}`}
                className={styles.picCard}
                aria-hidden="true"
              >
                <img src={cdnAsset(pic.src)} alt="" loading="lazy" />
                <figcaption className={styles.picCaption}>{pic.title}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

export default StudioPhotosSection

