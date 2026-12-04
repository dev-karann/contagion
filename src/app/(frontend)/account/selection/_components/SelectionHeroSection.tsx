import React from 'react'
import Image from 'next/image'
import CardNavHeader from '@/components/account/CardNavHeader'
import { cdnAsset } from '@/lib/cdn'
import styles from './Selection.module.css'

export const SelectionHeroSection: React.FC = () => {
  return (
    <section className={styles.ahero}>
      {/* Left Column: Nav Header, Heading & Lead */}
      <div className="flex min-w-0 flex-col gap-5">
        <CardNavHeader currentCard={3} label="Card 03 · How selection works" />

        <h1 className="d2">
          We select for fit, <span className="grey">not your degree.</span>
        </h1>

        <p className="lead max-w-[56ch]">
          12 seats per cohort. Selection looks at how you think, not your degree
          or your English. It takes five stages.
        </p>
      </div>

      {/* Right Column: Collage with 12 seats Badge */}
      <div className={styles.acollage} aria-hidden="true">
        <Image
          src={cdnAsset('/images/si-learner-4-ai-course-pune.jpg')}
          alt="Studio Incubator applicant collaborating"
          width={280}
          height={320}
          priority
          className={styles.p1}
        />
        <Image
          src={cdnAsset('/images/si-learner-1-ai-course-pune.jpg')}
          alt="Studio Incubator student learning in Pune"
          width={200}
          height={200}
          className={styles.p2}
        />
        <Image
          src={cdnAsset('/images/si-learner-2-ai-course-pune.jpg')}
          alt="Studio Incubator student project work"
          width={180}
          height={180}
          className={styles.p3}
        />

        <span className={styles.abadge}>
          <span className="ico sm !h-7 !w-7" aria-hidden="true">
            <svg
              viewBox="0 0 24 24"
              focusable="false"
              className="!h-4 !w-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21v-1a6 6 0 0 1 6-6h2a6 6 0 0 1 6 6v1M16 3.5a4 4 0 0 1 0 7.5M22 21v-1a6 6 0 0 0-4-5.6" />
            </svg>
          </span>
          <span>12 seats</span>
        </span>
      </div>
    </section>
  )
}

export default SelectionHeroSection
