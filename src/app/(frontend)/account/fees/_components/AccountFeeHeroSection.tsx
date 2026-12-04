import React from 'react'
import Image from 'next/image'
import CardNavHeader from '@/components/account/CardNavHeader'
import { cdnAsset } from '@/lib/cdn'
import styles from './AccountFees.module.css'

export interface AccountFeeHeroSectionProps {
  currentFee?: string
  standardFee?: number
  floorFee?: number
  cohortName?: string
}

export const AccountFeeHeroSection: React.FC<AccountFeeHeroSectionProps> = ({
  currentFee = '₹1,28,000',
  standardFee = 150000,
  floorFee = 130000,
  cohortName = 'Cohort 1',
}) => {
  const formattedStandard = `₹${standardFee.toLocaleString('en-IN')}`
  const formattedFloor = `₹${floorFee.toLocaleString('en-IN')}`

  return (
    <section className={styles.ahero}>
      {/* Left Column: Nav Header, Heading & Lead */}
      <div className="flex min-w-0 flex-col gap-5">
        <CardNavHeader currentCard={4} label="Card 04 · Your fee and scholarship" />

        <h1 className="d2">
          Your fee, <span className="grey">in plain numbers.</span>
        </h1>

        <p className="lead max-w-[56ch]">
          The standard tuition is {formattedStandard}, but with your {cohortName} Launch Offer of {formattedFloor}, your milestone credits and merit scholarship apply directly to reduce your payable fee. No GST on the programme fee.
        </p>
      </div>

      {/* Right Column: Collage with So Far ₹1,48,000 Badge */}
      <div className={styles.acollage} aria-hidden="true">
        <Image
          src={cdnAsset('/images/si-learner-1-ai-course-pune.jpg')}
          alt="Studio Incubator student learning in Pune"
          width={280}
          height={320}
          priority
          className={styles.p1}
        />
        <Image
          src={cdnAsset('/images/si-learner-3-ai-course-pune.jpg')}
          alt="Studio Incubator applicant collaborating"
          width={200}
          height={200}
          className={styles.p2}
        />
        <Image
          src={cdnAsset('/images/si-learner-4-ai-course-pune.jpg')}
          alt="Studio Incubator student project work"
          width={180}
          height={180}
          className={styles.p3}
        />

        <span className={styles.abadge}>
          <span className="ico sm !h-7 !w-7" aria-hidden="true">
            <svg viewBox="0 0 24 24" focusable="false" className="!h-4 !w-4">
              <path
                d="M6 4h12M6 9h12M9 4c6 0 6 10 0 10H6l9 7"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <span>So far {currentFee}</span>
        </span>
      </div>
    </section>
  )
}

export default AccountFeeHeroSection

