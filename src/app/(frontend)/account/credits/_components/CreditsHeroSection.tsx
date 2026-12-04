import React from 'react'
import Image from 'next/image'
import CardNavHeader from '@/components/account/CardNavHeader'
import { cdnAsset } from '@/lib/cdn'
import styles from './AccountCredits.module.css'

export interface CreditsHeroSectionProps {
  currentCredits?: number
  maxCredits?: number
}

export const CreditsHeroSection: React.FC<CreditsHeroSectionProps> = ({
  currentCredits = 2000,
  maxCredits = 10000,
}) => {
  return (
    <section className={styles.ahero}>
      {/* Left Column: Nav Header, Heading & Lead */}
      <div className="flex min-w-0 flex-col gap-5">
        <CardNavHeader currentCard={5} label="Card 05 · Earn credits" />

        <h1 className="d2">
          You have ₹{currentCredits.toLocaleString('en-IN')}.{' '}
          <span className="grey">Here&apos;s how to add more.</span>
        </h1>

        <p className="lead max-w-[56ch]">
          Credits come straight off a one-time fee. Credits never expire and
          carry forward if you join a later batch.
        </p>
      </div>

      {/* Right Column: Collage with Up to ₹8,000 Badge */}
      <div className={styles.acollage} aria-hidden="true">
        <Image
          src={cdnAsset('/images/si-learner-4-ai-course-pune.jpg')}
          alt="Studio Incubator student earning credits"
          width={280}
          height={320}
          priority
          className={styles.p1}
        />
        <Image
          src={cdnAsset('/images/si-learner-2-ai-course-pune.jpg')}
          alt="Studio Incubator student learning in studio"
          width={200}
          height={200}
          className={styles.p2}
        />
        <Image
          src={cdnAsset('/images/si-learner-1-ai-course-pune.jpg')}
          alt="Studio Incubator cohort member"
          width={180}
          height={180}
          className={styles.p3}
        />

        <span className={styles.abadge}>
          <span className="ico sm !h-7 !w-7" aria-hidden="true">
            <svg viewBox="0 0 24 24" focusable="false" className="!h-4 !w-4">
              <path
                d="M3 9h18v4H3zM5 13h14v8H5zM12 9v12M12 9c-2-4-6-4-6-1.5S10 9 12 9zM12 9c2-4 6-4 6-1.5S14 9 12 9z"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <span>Up to ₹{maxCredits.toLocaleString('en-IN')}</span>
        </span>
      </div>
    </section>
  )
}

export default CreditsHeroSection

