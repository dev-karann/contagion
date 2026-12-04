import React from 'react'
import Link from 'next/link'

export interface FeeSafetyCardsSectionProps {
  uiuxAddonFee?: number
}

export const FeeSafetyCardsSection: React.FC<FeeSafetyCardsSectionProps> = ({
  uiuxAddonFee = 20000,
}) => {
  const formattedUiux = `₹${uiuxAddonFee.toLocaleString('en-IN')}`

  return (
    <>
      <section className="mt-[18px] grid gap-[18px] md:grid-cols-3">
        {/* Card 1: Safe payments */}
        <div className="flex flex-col gap-3 rounded-[26px] border border-[var(--line)] bg-white p-6 shadow-sm">
          <span
            className="ico sm !h-9 !w-9 !bg-canvas-subtle !text-ink border border-[var(--line-2)] shadow-none"
            aria-hidden="true"
          >
            <svg viewBox="0 0 24 24" focusable="false" className="!h-5 !w-5">
              <path
                d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z M9 12l2 2 4-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <strong className="text-[17px] text-ink">Safe payments</strong>
          <p className="text-[14.5px] text-fg-2">
            Only after your offer, through the studio&apos;s official account. We never ask for card
            or bank details in chat, on WhatsApp or by phone.
          </p>
        </div>

        {/* Card 2: Optional UI/UX crash course */}
        <div className="flex flex-col gap-3 rounded-[26px] border border-[var(--line)] bg-white p-6 shadow-sm">
          <span
            className="ico sm !h-9 !w-9 !bg-canvas-subtle !text-ink border border-[var(--line-2)] shadow-none"
            aria-hidden="true"
          >
            <svg viewBox="0 0 24 24" focusable="false" className="!h-5 !w-5">
              <path
                d="M12 3l9 5-9 5-9-5 9-5zM3 13l9 5 9-5M3 17.5l9 5 9-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <strong className="text-[17px] text-ink">Optional UI/UX crash course</strong>
          <p className="text-[14.5px] text-fg-2">
            {formattedUiux}, plus GST if applicable. Separate from the programme fee.
          </p>
        </div>

        {/* Card 3: Your own AI tools */}
        <div className="flex flex-col gap-3 rounded-[26px] border border-[var(--line)] bg-white p-6 shadow-sm">
          <span
            className="ico sm !h-9 !w-9 !bg-canvas-subtle !text-ink border border-[var(--line-2)] shadow-none"
            aria-hidden="true"
          >
            <svg viewBox="0 0 24 24" focusable="false" className="!h-5 !w-5">
              <path
                d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <strong className="text-[17px] text-ink">Your own AI tools</strong>
          <p className="text-[14.5px] text-fg-2">
            ₹2,000–4,000 a month for subscriptions such as a ChatGPT or Claude plan. Not included.
          </p>
        </div>
      </section>

      {/* Payment methods note and refund policy link */}
      <p className="mt-6 text-[14px] text-fg-3">
        <Link
          className="text-ink underline underline-offset-[3px] hover:text-ink/80 transition-colors"
          href="/refund-policy"
        >
          Refunds and cancellations
        </Link>
      </p>
    </>
  )
}

export default FeeSafetyCardsSection
