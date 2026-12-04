import React from 'react'
import DownIndicator from '@/components/ui/DownIndicator'
import PrimaryButton from '@/components/ui/PrimaryButton'
import styles from './PassItOnSection.module.css'

const ROWS = 7
const COLS = 16
const ORIGIN_ROW = 2
const ORIGIN_COL = 7

export const PassItOnSection: React.FC = () => {
  const cells: {
    row: number
    col: number
    dist: number
    isMobileVisible: boolean
    isOrigin: boolean
    isCenterSlot: boolean
    isMobileCenterSlot: boolean
  }[] = []

  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const dist = Math.hypot(r - ORIGIN_ROW, c - ORIGIN_COL)
      cells.push({
        row: r,
        col: c,
        dist,
        isMobileVisible: c >= 3 && c <= 11, // 9 centered columns on mobile
        isOrigin: r === ORIGIN_ROW && c === ORIGIN_COL,
        isCenterSlot: r === 3 && c >= 6 && c <= 9,
        isMobileCenterSlot: r === 3 && c >= 6 && c <= 8,
      })
    }
  }

  return (
    <section className="w-full bg-white pt-[60px] pb-[100px] overflow-hidden" aria-label="Pass it on">
      <div className="wrap flex flex-col items-center text-center">
        {/* Top Down Indicator + Intro */}
        <div className="mb-10 md:mb-12">
          <DownIndicator />
        </div>

        <p className="txt max-w-xl mb-12 md:mb-16">
          The best stories do not end when a campaign stops. People choose to carry them forward. That is the kind of connection we want to help brands create.
        </p>
      </div>

      {/* Radial Yellow Spread Dot Grid + PASS IT ON (1600px max width) */}
      <div className="relative w-full max-w-[1600px] px-4 sm:px-6 mx-auto my-2">
          <div className="grid grid-cols-[repeat(9,20px)] md:grid-cols-[repeat(16,44px)] justify-center gap-[20px] md:gap-[40px] place-items-center">
            {cells.map((cell) => {
              const hiddenOnMobile = cell.isMobileCenterSlot
              const hiddenOnDesktop = cell.isCenterSlot

              return (
                <span
                  key={`${cell.row}-${cell.col}`}
                  className={`${styles.dot} ${cell.isOrigin ? styles.dotOrigin : ''} ${
                    cell.isMobileVisible ? 'block' : 'hidden md:block'
                  } ${hiddenOnMobile ? 'max-md:!opacity-0 max-md:!animate-none max-md:pointer-events-none' : ''} ${
                    hiddenOnDesktop ? 'md:!opacity-0 md:!animate-none md:pointer-events-none' : ''
                  }`}
                  style={
                    hiddenOnDesktop
                      ? undefined
                      : { animationDelay: `${(cell.dist * 0.24).toFixed(2)}s` }
                  }
                  aria-hidden="true"
                />
              )
            })}
          </div>

          {/* Centered PASS IT ON Typography */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <span className="heading-lemon !text-[28px] md:!text-[96px] !leading-none text-black">
              PASS IT ON
            </span>
          </div>
        </div>

      <div className="wrap flex flex-col items-center text-center">
        {/* Bottom CTA Block */}
        <div className="mt-14 md:mt-20 flex flex-col items-center space-y-5">
          <h2 className="d1 text-black">
            Make your
            <br />
            business contagious.
          </h2>

          <p className="txt max-w-lg">
            Start with a short conversation about what you are building, changing or trying to achieve.
          </p>

          <div className="pt-3">
            <PrimaryButton href="/work">See all work</PrimaryButton>
          </div>
        </div>
      </div>
    </section>
  )
}

export default PassItOnSection
