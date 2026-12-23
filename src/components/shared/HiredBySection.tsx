import React from 'react'
import Label from '@/components/ui/Label'
import { cdnAsset } from '@/lib/cdn'
import styles from './HiredBySection.module.css'

export interface LogoItem {
  name: string
  src: string
}

export const DEFAULT_ROW_1_LOGOS: LogoItem[] = [
  { name: 'Amazon', src: '/images/logos/Amazon.png' },
  { name: 'Walmart', src: '/images/logos/walmart.png' },
  { name: 'Deloitte', src: '/images/logos/deloitte.png' },
  { name: 'KPMG', src: '/images/logos/KPMG.png' },
  { name: 'Cigna', src: '/images/logos/Cigna.png' },
  { name: 'BlueCross', src: '/images/logos/BlueCross.png' },
]

export const DEFAULT_ROW_2_LOGOS: LogoItem[] = [
  { name: 'WHO', src: '/images/logos/WHO.png' },
  { name: 'Xerox', src: '/images/logos/xerox.png' },
  { name: 'Staples', src: '/images/logos/Staples.png' },
  { name: 'Vistaprint', src: '/images/logos/vistaprint.png' },
  { name: 'Godrej', src: '/images/logos/godrej.png' },
  { name: 'Prione', src: '/images/logos/prione.png' },
]

export interface HiredBySectionProps {
  id?: string
  className?: string
  label?: string
  title?: React.ReactNode
  subtitle?: React.ReactNode
  items?: {
    id?: string
    name: string
    src: string
    row?: 1 | 2
    order?: number
    isActive?: boolean
  }[]
  row1Logos?: LogoItem[]
  row2Logos?: LogoItem[]
}

export const HiredBySection: React.FC<HiredBySectionProps> = ({
  id = 'hired-by',
  className = '',
  label = 'Where our students work',
  title = (
    <>
      Our students have been hired by <span className="grey">teams like these.</span>
    </>
  ),
  subtitle = 'Studio Incubator UI/UX alumni, since 2015. Past record is no guarantee of future prospects.',
  items,
  row1Logos = DEFAULT_ROW_1_LOGOS,
  row2Logos = DEFAULT_ROW_2_LOGOS,
}) => {
  const activeItems = items ? items.filter((i) => i.isActive !== false) : null
  const effectiveRow1 = activeItems
    ? activeItems.filter((i) => (i.row ?? 1) === 1).map((i) => ({ name: i.name, src: i.src }))
    : row1Logos
  const effectiveRow2 = activeItems
    ? activeItems.filter((i) => i.row === 2).map((i) => ({ name: i.name, src: i.src }))
    : row2Logos

  return (
    <section
      className={`pt-[clamp(60px,7vw,96px)] pb-0 ${className}`.trim()}
      id={id}
      aria-labelledby={`${id}-heading`}
    >
      {/* Section Header */}
      <div className="wrap mb-6 flex flex-wrap items-end justify-between gap-5">
        <div className="flex flex-col gap-3.5">
          {label && <Label dot>{label}</Label>}
          <h2
            id={`${id}-heading`}
            className="text-[clamp(26px,2.8vw,38px)] font-bold leading-[1.15] tracking-[-0.03em] text-ink"
          >
            {title}
          </h2>
        </div>
        {subtitle && <p className="m-0 text-[13.5px] text-fg-3">{subtitle}</p>}
      </div>

      {/* Logos Tickers Container */}
      <div role="region" aria-label="Companies that have hired Studio Incubator alumni">
        {/* Row 1: Forward Marquee */}
        <div className={styles.lgRow}>
          <div className={styles.logosTrack}>
            {effectiveRow1.map((logo, idx) => (
              <span key={`r1-${logo.name}-${idx}`} className={styles.logoCard}>
                <img src={cdnAsset(logo.src)} alt={logo.name} loading="lazy" />
              </span>
            ))}
            {/* Duplicated set for seamless infinite loop */}
            {effectiveRow1.map((logo, idx) => (
              <span
                key={`r1-dup-${logo.name}-${idx}`}
                className={styles.logoCard}
                aria-hidden="true"
              >
                <img src={cdnAsset(logo.src)} alt="" loading="lazy" />
              </span>
            ))}
          </div>
        </div>

        {/* Row 2: Reverse Marquee */}
        <div className={styles.lgRow}>
          <div className={styles.logosTrackRev}>
            {effectiveRow2.map((logo, idx) => (
              <span key={`r2-${logo.name}-${idx}`} className={styles.logoCard}>
                <img src={cdnAsset(logo.src)} alt={logo.name} loading="lazy" />
              </span>
            ))}
            {/* Duplicated set for seamless infinite loop */}
            {effectiveRow2.map((logo, idx) => (
              <span
                key={`r2-dup-${logo.name}-${idx}`}
                className={styles.logoCard}
                aria-hidden="true"
              >
                <img src={cdnAsset(logo.src)} alt="" loading="lazy" />
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

export default HiredBySection

