import React from 'react'

const RHYTHM_STEPS = [
  'Discovery and scope',
  'Research and definition',
  'Creative territories',
  'Selection and refinement',
  'Production and quality review',
  'Handoff and optional ongoing support',
]

export const EngagementRhythmSection: React.FC = () => {
  return (
    <section
      className="w-full bg-white pt-[100px] pb-[60px] overflow-hidden"
      aria-label="A practical engagement rhythm"
    >
      <div className="wrap">
        <h2 className="d1 text-black text-center mb-16 lg:mb-24">
          A practical engagement rhythm
        </h2>

        {/* Desktop Staggered Wave + Connecting Arrows */}
        <div className="relative hidden lg:flex items-center justify-between min-h-[340px]">
          {/* Curved Gradient Arrow Path Behind Circles */}
          <svg
            viewBox="0 0 1200 340"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="absolute inset-0 w-full h-full pointer-events-none z-0 overflow-visible"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="rhythmLineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#F0CB00" />
                <stop offset="100%" stopColor="#32B1B4" />
              </linearGradient>
              <marker
                id="rhythmArrow"
                viewBox="0 0 14 14"
                refX="7"
                refY="7"
                markerWidth="14"
                markerHeight="14"
                markerUnits="userSpaceOnUse"
                orient="auto"
              >
                <path
                  d="M3 2.5L10.5 7L3 11.5"
                  fill="none"
                  stroke="#72BD44"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </marker>
            </defs>

            {/* Lead-in curve on left */}
            <path
              d="M -60 120 Q 15 95 70 110"
              stroke="url(#rhythmLineGrad)"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            {/* 1 -> 2 (smooth wave with arrowhead at gap midpoint) */}
            <path
              d="M 100 114 Q 160 114 200 170 T 300 226"
              stroke="url(#rhythmLineGrad)"
              strokeWidth="2.5"
              strokeLinecap="round"
              markerMid="url(#rhythmArrow)"
            />
            {/* 2 -> 3 (smooth wave with arrowhead at gap midpoint) */}
            <path
              d="M 300 226 Q 360 226 400 170 T 500 114"
              stroke="url(#rhythmLineGrad)"
              strokeWidth="2.5"
              strokeLinecap="round"
              markerMid="url(#rhythmArrow)"
            />
            {/* 3 -> 4 (smooth wave with arrowhead at gap midpoint) */}
            <path
              d="M 500 114 Q 560 114 600 170 T 700 226"
              stroke="url(#rhythmLineGrad)"
              strokeWidth="2.5"
              strokeLinecap="round"
              markerMid="url(#rhythmArrow)"
            />
            {/* 4 -> 5 (smooth wave with arrowhead at gap midpoint) */}
            <path
              d="M 700 226 Q 760 226 800 170 T 900 114"
              stroke="url(#rhythmLineGrad)"
              strokeWidth="2.5"
              strokeLinecap="round"
              markerMid="url(#rhythmArrow)"
            />
            {/* 5 -> 6 (smooth wave with arrowhead at gap midpoint) */}
            <path
              d="M 900 114 Q 960 114 1000 170 T 1100 226"
              stroke="url(#rhythmLineGrad)"
              strokeWidth="2.5"
              strokeLinecap="round"
              markerMid="url(#rhythmArrow)"
            />
            {/* Tail-out curve on right */}
            <path
              d="M 1140 235 Q 1200 225 1260 205"
              stroke="url(#rhythmLineGrad)"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </svg>

          {RHYTHM_STEPS.map((label, idx) => {
            const isTop = idx % 2 === 0
            return (
              <div
                key={label}
                className={`relative z-10 shrink-0 ${
                  isTop ? '-translate-y-14' : 'translate-y-14'
                }`}
              >
                <div className="w-[200px] h-[200px] rounded-full bg-[#F4D40F]/[0.22] flex items-center justify-center shadow-[0_12px_32px_rgba(0,0,0,0.06)]">
                  <div className="w-[182px] h-[182px] rounded-full bg-[#FEFCEF] flex items-center justify-center">
                    <div className="w-[164px] h-[164px] rounded-full bg-white border border-dashed border-[#CBCBCB] flex items-center justify-center p-4 text-center">
                      <span className="text-[18px] leading-snug text-black font-normal">
                        {label}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* Mobile & Tablet Vertical Flow */}
        <div className="flex flex-col items-center gap-3 lg:hidden">
          {RHYTHM_STEPS.map((label, idx) => (
            <React.Fragment key={label}>
              <div className="w-[200px] h-[200px] rounded-full bg-[#F4D40F]/[0.22] flex items-center justify-center shadow-[0_12px_32px_rgba(0,0,0,0.06)]">
                <div className="w-[182px] h-[182px] rounded-full bg-[#FEFCEF] flex items-center justify-center">
                  <div className="w-[164px] h-[164px] rounded-full bg-white border border-dashed border-[#CBCBCB] flex items-center justify-center p-4 text-center">
                    <span className="text-[18px] leading-snug text-black font-normal">
                      {label}
                    </span>
                  </div>
                </div>
              </div>

              {idx < RHYTHM_STEPS.length - 1 && (
                <svg
                  width="24"
                  height="32"
                  viewBox="0 0 24 32"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  <path
                    d="M12 2V28M12 28L6 22M12 28L18 22"
                    stroke="#72BD44"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>
    </section>
  )
}

export default EngagementRhythmSection
