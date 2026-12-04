import React from 'react'
import styles from './PassItOnSection.module.css'

const ROWS = 7
const COLS = 16
const ORIGIN_ROW = 2
const ORIGIN_COL = 7

export const PassItOnGrid: React.FC = () => {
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
        isMobileVisible: c >= 1 && c <= 13, // 13 centered columns on mobile
        isOrigin: r === ORIGIN_ROW && c === ORIGIN_COL,
        isCenterSlot: r === 3 && c >= 6 && c <= 9,
        isMobileCenterSlot: r === 3 && c >= 6 && c <= 8,
      })
    }
  }

  return (
    <div className="relative w-full max-w-[1600px] px-4 sm:px-6 mx-auto my-2">
      <div className="grid grid-cols-[repeat(13,30px)] md:grid-cols-[repeat(16,44px)] justify-center gap-[30px] md:gap-[40px] place-items-center">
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
        <span className="heading-lemon !text-[48px] md:!text-[96px] !leading-none text-black">
          PASS IT ON
        </span>
      </div>
    </div>
  )
}

export default PassItOnGrid
