import React from 'react'
import Image from 'next/image'
import Label from '@/components/ui/Label'
import { cdnAsset } from '@/lib/cdn'
import styles from './BeforeYouBegin.module.css'

export const BeforeYouBeginHeroSection: React.FC = () => {
  return (
    <section className={styles.ahero}>
      {/* Left Column: Heading & Context */}
      <div className="flex min-w-0 flex-col gap-5">
        <Label dot>Application assessment</Label>

        <h1 className="d2">
          Before <span className="grey">you begin.</span>
        </h1>

        <p className="lead max-w-[56ch]">
          This assessment is for the{' '}
          <strong>
            Professional Certificate Programme in AI Product Design and Agentic AI
          </strong>
          . Students and professionals from any background can apply. It&apos;s
          how we understand how you think, and it adds ₹4,000 to your credits
          when you submit.
        </p>
      </div>

      {/* Right Column: Student Collage with Floating Credits Badge */}
      <div className={styles.acollage} aria-hidden="true">
        <Image
          src={cdnAsset('/images/si-learner-2-ai-course-pune.jpg')}
          alt="Studio Incubator applicant taking the assessment in Pune"
          width={280}
          height={320}
          priority
          className={styles.p1}
        />
        <Image
          src={cdnAsset('/images/si-learner-4-ai-course-pune.jpg')}
          alt="Studio Incubator student learning in studio"
          width={200}
          height={200}
          className={styles.p2}
        />
        <Image
          src={cdnAsset('/images/si-learner-3-ai-course-pune.jpg')}
          alt="Studio Incubator team collaborating"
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
          <span>+₹4,000 on submit</span>
        </span>
      </div>
    </section>
  )
}

export default BeforeYouBeginHeroSection

