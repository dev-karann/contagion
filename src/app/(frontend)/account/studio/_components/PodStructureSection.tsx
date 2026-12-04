import React from 'react'
import Image from 'next/image'
import Label from '@/components/ui/Label'
import { cdnAsset } from '@/lib/cdn'
import styles from './AccountStudio.module.css'

export const PodStructureSection: React.FC = () => {
  return (
    <section className="mt-14 grid items-center gap-8 rounded-[32px] bg-[#ECEEF3] p-[clamp(22px,3vw,30px)] lg:grid-cols-[auto_1fr]">
      {/* 4 Overlapping Learner Avatars */}
      <div className={styles.pod} aria-hidden="true">
        <Image
          src={cdnAsset('/images/si-learner-1-ai-course-pune.jpg')}
          alt="Studio learner 1"
          width={74}
          height={74}
          className="rounded-full"
        />
        <Image
          src={cdnAsset('/images/si-learner-2-ai-course-pune.jpg')}
          alt="Studio learner 2"
          width={74}
          height={74}
          className="rounded-full"
        />
        <Image
          src={cdnAsset('/images/si-learner-3-ai-course-pune.jpg')}
          alt="Studio learner 3"
          width={74}
          height={74}
          className="rounded-full"
        />
        <Image
          src={cdnAsset('/images/si-learner-4-ai-course-pune.jpg')}
          alt="Studio learner 4"
          width={74}
          height={74}
          className="rounded-full"
        />
      </div>

      {/* Description */}
      <div className="flex flex-col gap-2">
        <div>
          <Label variant="ink">Your pod</Label>
        </div>
        <h2 className="text-[clamp(24px,2.4vw,32px)] font-semibold tracking-[-0.035em] text-ink">
          Two people, mixed on purpose.
        </h2>
        <p className="text-[15.5px] text-fg-2">
          A designer, a builder, an analyst and someone from product or business, working like a
          small AI product team for twelve weeks.
        </p>
      </div>
    </section>
  )
}

export default PodStructureSection
