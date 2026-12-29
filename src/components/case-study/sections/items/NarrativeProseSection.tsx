import React from 'react'

interface NarrativeProseSectionProps {
  data: Record<string, unknown>
}

export const NarrativeProseSection: React.FC<NarrativeProseSectionProps> = ({ data }) => {
  const eyebrow = typeof data.eyebrow === 'string' ? data.eyebrow.trim() : ''
  const heading = typeof data.heading === 'string' ? data.heading.trim() : ''
  const layout = data.layout === 'single-col' ? 'single-col' : 'two-col'
  const body = typeof data.body === 'string' ? data.body.trim() : ''
  const secondaryHeading =
    typeof data.secondaryHeading === 'string' ? data.secondaryHeading.trim() : ''
  const secondaryBody =
    typeof data.secondaryBody === 'string' ? data.secondaryBody.trim() : ''

  return (
    <section
      data-nav-theme="light"
      className="w-full bg-white py-16 md:py-24"
      aria-label={heading || eyebrow || 'Narrative'}
    >
      <div className="wrap">
        {layout === 'two-col' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-5 space-y-4">
              {eyebrow && (
                <p className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[var(--fg-3)]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--ink)]" aria-hidden="true" />
                  <span>{eyebrow}</span>
                </p>
              )}
              {heading && (
                <h2 className="text-[28px] md:text-[38px] font-medium text-black leading-[1.15]">
                  {heading}
                </h2>
              )}
            </div>

            <div className="lg:col-span-7 space-y-6">
              {body && (
                <div className="text-[16px] md:text-[17px] text-[var(--fg-2)] leading-relaxed whitespace-pre-line">
                  {body}
                </div>
              )}

              {(secondaryHeading || secondaryBody) && (
                <div className="pt-6 border-t border-[var(--line-2)] space-y-3">
                  {secondaryHeading && (
                    <h3 className="text-xl font-semibold text-[var(--ink)]">
                      {secondaryHeading}
                    </h3>
                  )}
                  {secondaryBody && (
                    <div className="text-[16px] text-[var(--fg-2)] leading-relaxed whitespace-pre-line">
                      {secondaryBody}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="max-w-3xl mx-auto space-y-5">
            {eyebrow && (
              <p className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[var(--fg-3)]">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--ink)]" aria-hidden="true" />
                <span>{eyebrow}</span>
              </p>
            )}
            {heading && (
              <h2 className="text-[28px] md:text-[38px] font-medium text-black leading-[1.15]">
                {heading}
              </h2>
            )}
            {body && (
              <div className="text-[16px] md:text-[17px] text-[var(--fg-2)] leading-relaxed whitespace-pre-line">
                {body}
              </div>
            )}
            {(secondaryHeading || secondaryBody) && (
              <div className="pt-6 border-t border-[var(--line-2)] space-y-3">
                {secondaryHeading && (
                  <h3 className="text-xl font-semibold text-[var(--ink)]">{secondaryHeading}</h3>
                )}
                {secondaryBody && (
                  <div className="text-[16px] text-[var(--fg-2)] leading-relaxed whitespace-pre-line">
                    {secondaryBody}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  )
}

export default NarrativeProseSection
