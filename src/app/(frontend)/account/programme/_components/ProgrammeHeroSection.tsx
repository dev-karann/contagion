import React from 'react'
import Image from 'next/image'
import CardNavHeader from '@/components/account/CardNavHeader'
import { cdnAsset } from '@/lib/cdn'
import styles from './AccountProgramme.module.css'

export const ProgrammeHeroSection: React.FC = () => {
  return (
    <section className={styles.ahero}>
      {/* Left Column: Nav Header, Heading & Lead */}
      <div className="flex min-w-0 flex-col gap-5">
        <CardNavHeader currentCard={1} label="Card 01 · What you'll learn and build" />

        <h1 className="d2">
          Three levels,{' '}
          <span className="grey">one product you can defend.</span>
        </h1>

        <p className="lead max-w-[56ch]">
          What you&apos;ll be able to do after each level, how it&apos;s taught,
          your full module plan with hours, and what goes in your portfolio.
        </p>
      </div>

      {/* Right Column: Collage with 33 modules · 320 h Badge */}
      <div className={styles.acollage} aria-hidden="true">
        <Image
          src={cdnAsset('/images/si-learner-2-ai-course-pune.jpg')}
          alt="Studio Incubator student learning in Pune"
          width={280}
          height={320}
          priority
          className={styles.p1}
        />
        <Image
          src={cdnAsset('/images/si-learner-1-ai-course-pune.jpg')}
          alt="Studio Incubator cohort member"
          width={200}
          height={200}
          className={styles.p2}
        />
        <Image
          src={cdnAsset('/images/si-learner-3-ai-course-pune.jpg')}
          alt="Studio Incubator student collaborating"
          width={180}
          height={180}
          className={styles.p3}
        />

        <span className={styles.abadge}>
          <span className="ico sm !h-7 !w-7" aria-hidden="true">
            <svg viewBox="0 0 24 24" focusable="false" className="!h-4 !w-4">
              <path
                d="M12 3l9 5-9 5-9-5 9-5zM3 13l9 5 9-5M3 17.5l9 5 9-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <span>33 modules · 320 h</span>
        </span>
      </div>
    </section>
  )
}

export default ProgrammeHeroSection

