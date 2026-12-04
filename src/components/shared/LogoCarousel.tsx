import React from 'react'
import { cdnAsset } from '@/lib/cdn'
import styles from './LogoCarousel.module.css'

export interface LogoCarouselItem {
  id?: string
  name: string
  src: string
  row?: 1 | 2
  order?: number
  isActive?: boolean
}

export interface LogoCarouselProps {
  items?: LogoCarouselItem[]
  className?: string
  ariaLabel?: string
}

export const LogoCarousel: React.FC<LogoCarouselProps> = ({
  items = [],
  className = '',
  ariaLabel = 'Partner and client company logos',
}) => {
  const activeLogos = items.filter((item) => item.isActive !== false && item.src)

  if (activeLogos.length === 0) {
    return null
  }

  return (
    <section
      className={`w-full bg-white py-8 md:py-10 ${className}`.trim()}
      aria-label={ariaLabel}
    >
      <div className="wrap">
        <div className={styles.marqueeMask}>
          <div className={styles.track}>
            {activeLogos.map((logo, idx) => (
              <span key={`logo-a-${logo.id || logo.name}-${idx}`} className={styles.logoItem}>
                <img src={cdnAsset(logo.src)} alt={logo.name} loading="lazy" />
              </span>
            ))}
            {activeLogos.map((logo, idx) => (
              <span
                key={`logo-b-${logo.id || logo.name}-${idx}`}
                className={styles.logoItem}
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

export default LogoCarousel
