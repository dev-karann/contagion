import React from 'react'
import Label from '@/components/ui/Label'
import styles from './AccountFees.module.css'

export interface FeeLadderSectionProps {
  fullFee?: number
  credits?: number
  currentFee?: number
  floorFee?: number
  hasUiuxAddon?: boolean
  uiuxAddonFee?: number
}

export const FeeLadderSection: React.FC<FeeLadderSectionProps> = ({
  fullFee = 150000,
  credits = 2000,
  currentFee = 128000,
  floorFee = 130000,
  hasUiuxAddon = false,
  uiuxAddonFee = 20000,
}) => {
  const currentRatio = (currentFee / fullFee) * 100
  const floorRatio = (floorFee / fullFee) * 100

  return (
    <section className="mt-14 rounded-[32px] border border-[var(--line)] bg-white p-[clamp(22px,3vw,36px)] shadow-sm">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-2">
          <Label dot>How your fee comes down</Label>
          <h2 className="d3">
            From ₹{fullFee.toLocaleString('en-IN')}{' '}
            <span className="grey">with Launch Offer of ₹{floorFee.toLocaleString('en-IN')}</span>
          </h2>
        </div>
      </div>

      <div className={styles.ladder}>
        {/* Row 1: Full Standard Fee */}
        <div className={styles.lrow}>
          <span className="flex flex-col">
            <span className="text-[14.5px] font-medium text-ink">Full standard fee</span>
          </span>
          <span className={`${styles.lbar} !h-[42px]`}>
            <i style={{ width: '100%', background: '#BFD3EE' }} />
          </span>
          <strong className="text-right text-[17px] text-ink">
            ₹{fullFee.toLocaleString('en-IN')}
          </strong>
        </div>

        {/* Row 2: Cohort Launch Offer Baseline */}
        <div className={styles.lrow}>
          <span className="flex flex-col">
            <span className="text-[14.5px] font-medium text-ink">Cohort launch offer</span>
            <Label className="self-start">Baseline advantage</Label>
          </span>
          <span className={`${styles.lbar} !h-[42px]`}>
            <i style={{ width: `${floorRatio}%`, background: '#BFD3EE' }} />
          </span>
          <strong className="text-right text-[17px] text-ink">
            ₹{floorFee.toLocaleString('en-IN')}
          </strong>
        </div>

        {/* Row 3: Less your credits */}
        <div className={styles.lrow}>
          <span className="flex flex-col">
            <span className="text-[14.5px] font-medium text-ink">
              Less milestone credits (₹{credits.toLocaleString('en-IN')})
            </span>
            <Label className="self-start">You, so far</Label>
          </span>
          <span className={`${styles.lbar} !h-[42px]`}>
            <i style={{ width: `${currentRatio}%`, background: '#fffc6a' }} />
          </span>
          <strong className="text-right text-[17px] text-ink">
            ₹{currentFee.toLocaleString('en-IN')}
          </strong>
        </div>

        {/* Row 4: Less scholarship */}
        <div className={styles.lrow}>
          <span className="flex flex-col">
            <span className="text-[14.5px] font-medium text-ink">Less merit scholarship</span>
            <Label className="self-start">After evaluation</Label>
          </span>
          <span className={`${styles.lbar} !h-[42px]`}>
            <i
              style={{
                width: '70%',
                background: 'repeating-linear-gradient(45deg, #132855 0 6px, #2b4277 6px 12px)',
              }}
            />
          </span>
          <strong className="text-right text-[17px] text-ink">Up to -₹20k</strong>
        </div>
      </div>

      {hasUiuxAddon && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-amber-50/80 border border-amber-200/80 p-4">
          <div className="flex items-center gap-2.5">
            <span className="w-2 h-2 rounded-full bg-amber-500 flex-shrink-0" />
            <span className="text-[14px] font-medium text-amber-950">
              Optional AI-first UI/UX Crash Course Add-on included
            </span>
          </div>
          <strong className="text-[15px] font-semibold text-amber-950 font-mono">
            +₹{uiuxAddonFee.toLocaleString('en-IN')}
          </strong>
        </div>
      )}

      <p className="mt-5 text-[13.5px] text-fg-3">
        Scholarship amounts per band are confirmed in your offer.{' '}
      </p>
    </section>
  )
}

export default FeeLadderSection
