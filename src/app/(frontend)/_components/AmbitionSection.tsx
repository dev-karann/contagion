import React from 'react'

export interface AmbitionRow {
  id: string
  word: string
  caption: string
  side: 'left' | 'right'
  highlight?: boolean
  desktopOffsetClass?: string
}

const DEFAULT_ROWS: AmbitionRow[] = [
  {
    id: 'start',
    word: 'START',
    caption: 'A strong beginning starts with a clear choice.',
    side: 'left',
    desktopOffsetClass: 'lg:-translate-x-12',
  },
  {
    id: 'reinvent',
    word: 'REINVENT',
    caption: 'Change what needs changing. Keep what people love.',
    side: 'right',
    highlight: true,
    desktopOffsetClass: 'lg:translate-x-4',
  },
  {
    id: 'launch',
    word: 'LAUNCH',
    caption: 'Make a product worth choosing.',
    side: 'left',
    desktopOffsetClass: 'lg:-translate-x-4',
  },
  {
    id: 'expand',
    word: 'EXPAND',
    caption: 'More products. One recognizable brand.',
    side: 'right',
    desktopOffsetClass: 'lg:translate-x-8',
  },
  {
    id: 'grow',
    word: 'GROW',
    caption: 'Make every expression add up.',
    side: 'left',
    desktopOffsetClass: 'lg:translate-x-12',
  },
]

export interface AmbitionSectionProps {
  rows?: AmbitionRow[]
}

export const AmbitionSection: React.FC<AmbitionSectionProps> = ({
  rows = DEFAULT_ROWS,
}) => {
  return (
    <section
      data-nav-theme="dark"
      className="w-full bg-black text-white pt-[100px] pb-[100px] overflow-hidden"
      aria-label="Your ambition"
    >
      <div className="wrap space-y-14 md:space-y-20">
        {/* Centered Header */}
        <div className="text-center space-y-5 max-w-2xl mx-auto">
          <h2 className="d1 text-white">Your ambition</h2>
          <p className="txt !text-white">
            A new business needs clarity and distinction. A growing company may need architecture across markets and products. An established brand may need to reconnect with changing audiences. We shape the engagement around the decision the business is facing, not an arbitrary list of services.
          </p>
        </div>

        {/* Stacked Lemon Words with Alternating Captions */}
        <div className="flex flex-col items-center gap-5 lg:gap-0 mx-auto">
          {rows.map((row) => {
            const isLeftCaption = row.side === 'left'

            return (
              <div
                key={row.id}
                className={`flex flex-col items-start gap-1.5 lg:gap-8 lg:items-center ${
                  isLeftCaption
                    ? 'pl-6 sm:pl-10 lg:pl-0 lg:flex-row lg:text-right'
                    : 'pr-6 sm:pr-10 lg:pr-0 lg:flex-row-reverse lg:text-left'
                } ${row.desktopOffsetClass || ''}`}
              >
                {/* Caption: below word on mobile/tablet, alternating side on desktop */}
                <p
                  className={`order-2 lg:order-1 txt !text-white max-w-[260px] ${
                    isLeftCaption ? 'lg:text-right' : 'lg:text-left'
                  }`}
                >
                  {row.caption}
                </p>

                {/* Lemon Display Word */}
                <span
                  className={`order-1 lg:order-2 heading-lemon !font-extrabold !text-[clamp(64px,18vw,190px)] !leading-[0.75] select-none ${
                    row.highlight ? 'text-primary' : 'text-white'
                  }`}
                >
                  {row.word}
                </span>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

export default AmbitionSection
