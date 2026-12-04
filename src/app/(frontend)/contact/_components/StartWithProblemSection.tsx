import React from 'react'
import Image from 'next/image'
import PrimaryButton from '@/components/ui/PrimaryButton'
import { cdnAsset } from '@/lib/cdn'

export const StartWithProblemSection: React.FC = () => {
  return (
    <section
      className="relative w-full pt-[100px] pb-[100px] px-4 sm:px-6 overflow-hidden"
      aria-label="Start with the problem, not a perfect brief"
    >
      {/* Full-width background image */}
      <Image
        src={cdnAsset('/images/Home_Banner.webp')}
        alt="Start with the problem"
        fill
        sizes="100vw"
        className="object-cover object-center"
      />

      {/* Frosted 1400px card */}
      <div className="relative z-10 w-full max-w-[1400px] mx-auto bg-white/80 backdrop-blur-md border border-teal/40 rounded-md px-6 py-10 sm:px-12 sm:py-14 lg:px-16 lg:py-20 shadow-[0_24px_60px_rgba(0,0,0,0.12)]">
        <h2 className="heading-lemon !font-extrabold text-black !text-[clamp(42px,9vw,150px)] !leading-[0.82] uppercase">
          <span className="block">START WITH THE</span>
          <span className="block lg:pl-[10%]">PROBLEM, NOT A</span>
          <span className="block lg:pl-[5%]">PERFECT BRIEF</span>
        </h2>

        <div className="mt-10 md:mt-14 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <p className="text-[16px] text-black/80 leading-relaxed max-w-md">
            You do not need a finished scope. Tell us what you are building, changing or trying to
            understand, who you need to reach and why the project matters now. We can help identify
            an appropriate first stage.
          </p>

          <div className="shrink-0 self-start lg:self-end">
            <PrimaryButton href="#brief" showLeftChevrons={false}>
              Lets connect
            </PrimaryButton>
          </div>
        </div>
      </div>
    </section>
  )
}

export default StartWithProblemSection
