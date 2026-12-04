import React from 'react'
import Label from '@/components/ui/Label'

interface PortfolioPiece {
  number: string
  title: string
  icon: React.ReactNode
}

const PIECES: PortfolioPiece[] = [
  {
    number: '01',
    title: 'Problem and evidence brief',
    icon: (
      <svg viewBox="0 0 24 24" focusable="false" aria-hidden="true">
        <path
          d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    number: '02',
    title: 'AI suitability assessment',
    icon: (
      <svg viewBox="0 0 24 24" focusable="false" aria-hidden="true">
        <path
          d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM8 12l3 3 5-6"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    number: '03',
    title: 'User journey with AI moments',
    icon: (
      <svg viewBox="0 0 24 24" focusable="false" aria-hidden="true">
        <path
          d="M4 4h7a3 3 0 0 1 3 3v14a2 2 0 0 0-2-2H4zM20 4h-6M20 4v15h-6"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    number: '04',
    title: 'Human–AI interaction spec',
    icon: (
      <svg viewBox="0 0 24 24" focusable="false" aria-hidden="true">
        <path
          d="M16 16v1a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v1M12 12h8m-3-3l3 3-3 3"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    number: '05',
    title: 'System and data map',
    icon: (
      <svg viewBox="0 0 24 24" focusable="false" aria-hidden="true">
        <path
          d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    number: '06',
    title: 'Prototype or working build',
    icon: (
      <svg viewBox="0 0 24 24" focusable="false" aria-hidden="true">
        <path
          d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    number: '07',
    title: 'Retrieval and data plan',
    icon: (
      <svg viewBox="0 0 24 24" focusable="false" aria-hidden="true">
        <path
          d="M4 7v10c0 2.2 3.6 4 8 4s8-1.8 8-4V7M4 7c0 2.2 3.6 4 8 4s8-1.8 8-4M4 7c0-2.2 3.6-4 8-4s8 1.8 8 4M4 12c0 2.2 3.6 4 8 4s8-1.8 8-4"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    number: '08',
    title: 'Agent or workflow design',
    icon: (
      <svg viewBox="0 0 24 24" focusable="false" aria-hidden="true">
        <path
          d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM15.5 8.5l-2 5-5 2 2-5z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    number: '09',
    title: 'Evaluation set and results',
    icon: (
      <svg viewBox="0 0 24 24" focusable="false" aria-hidden="true">
        <path
          d="M9 11l3 3L22 4M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    number: '10',
    title: 'Red-team log',
    icon: (
      <svg viewBox="0 0 24 24" focusable="false" aria-hidden="true">
        <path
          d="M12 9v4M12 17h.01M10.3 3.6L1.8 18.2C1.4 19 2 20 3 20h18c1 0 1.6-1 1.2-1.8L13.7 3.6c-.4-.8-1.6-.8-2 0z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    number: '11',
    title: 'Security and privacy review',
    icon: (
      <svg viewBox="0 0 24 24" focusable="false" aria-hidden="true">
        <path
          d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z M9 12l2 2 4-4"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    number: '12',
    title: 'Governance pack',
    icon: (
      <svg viewBox="0 0 24 24" focusable="false" aria-hidden="true">
        <path
          d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M16 13H8M16 17H8M10 9H8"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    number: '13',
    title: 'Business case and costs',
    icon: (
      <svg viewBox="0 0 24 24" focusable="false" aria-hidden="true">
        <path
          d="M12 1v22M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    number: '14',
    title: 'Roadmap',
    icon: (
      <svg viewBox="0 0 24 24" focusable="false" aria-hidden="true">
        <path
          d="M9 18l6-6-6-6"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    number: '15',
    title: 'Board deck',
    icon: (
      <svg viewBox="0 0 24 24" focusable="false" aria-hidden="true">
        <path
          d="M2 3h20v14H2zM8 21h8M12 17v4"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    number: '16',
    title: 'Project reflection and record',
    icon: (
      <svg viewBox="0 0 24 24" focusable="false" aria-hidden="true">
        <path
          d="M12 3a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM8.5 14L7 22l5-3 5 3-1.5-8"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
]

export const PortfolioPiecesSection: React.FC = () => {
  return (
    <section className="mt-16">
      <div className="flex flex-col gap-2">
        <Label dot>What you show employers</Label>
        <h2 className="d3">
          16 assessed <span className="grey">portfolio pieces</span>
        </h2>
      </div>

      <p className="txt mt-3 max-w-[64ch]">
        Most are views of the one system you build, so your portfolio tells one
        clear story.
      </p>

      <ol className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {PIECES.map((piece) => (
          <li
            key={piece.number}
            className="flex items-center gap-3.5 rounded-[20px] border border-[var(--line)] bg-white p-4 shadow-sm"
          >
            <span
              className="ico sm !h-9 !w-9 !bg-canvas-subtle !text-ink border border-[var(--line-2)] shadow-none"
              aria-hidden="true"
            >
              {piece.icon}
            </span>
            <span className="flex flex-col">
              <span className="font-mono text-[10.5px] text-fg-3">
                {piece.number}
              </span>
              <span className="text-[15px] font-medium leading-snug text-ink">
                {piece.title}
              </span>
            </span>
          </li>
        ))}
      </ol>
    </section>
  )
}

export default PortfolioPiecesSection

