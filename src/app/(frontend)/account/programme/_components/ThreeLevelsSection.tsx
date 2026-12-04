import React from 'react'
import Label from '@/components/ui/Label'
import styles from './AccountProgramme.module.css'

export const ThreeLevelsSection: React.FC = () => {
  return (
    <section className="mt-16">
      <div className="flex flex-col gap-2">
        <Label dot>The order you learn in</Label>
        <h2 className="d3">
          Three levels <span className="grey">over twelve weeks</span>
        </h2>
      </div>

      {/* Hours Ratio Bar */}
      <div
        className="mt-8 flex h-12 overflow-hidden rounded-[16px] text-[13px] font-semibold"
        aria-label="Hours per level"
      >
        <span
          className="flex items-center justify-center bg-[#e7f0fb] text-ink"
          style={{ width: '25%' }}
        >
          L1 · 80 h
        </span>
        <span
          className="flex items-center justify-center bg-[#c9d8f3] text-ink"
          style={{ width: '40.625%' }}
        >
          L2 · 130 h
        </span>
        <span
          className="flex items-center justify-center bg-ink text-white"
          style={{ width: '34.375%' }}
        >
          L3 · 110 h
        </span>
      </div>

      {/* Grid of 3 Level Overview Cards */}
      <div className="mt-6 grid gap-[18px] lg:grid-cols-3">
        {/* LEVEL 1 CARD */}
        <article className="card flex flex-col gap-4 p-7 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] font-medium tracking-[0.12em] text-ink">
              LEVEL 1 · WEEKS 1–3
            </span>
            <Label>80 h</Label>
          </div>

          <div className={styles.dg}>
            <svg
              viewBox="0 0 300 100"
              role="img"
              aria-label="Level 1 loop: prompt, model, check, use, then improve and repeat"
            >
              <g fill="none" stroke="#132855" strokeOpacity=".35" strokeWidth="1.2">
                <path d="M70 50h23M145 50h24M221 50h23" />
                <path d="M266 64 C266 84 41 84 41 64" strokeDasharray="3 4" />
              </g>
              <rect
                x="12"
                y="36"
                width="58"
                height="28"
                rx="14"
                fill="#fff"
                stroke="#132855"
                strokeOpacity=".25"
              />
              <rect x="93" y="36" width="52" height="28" rx="14" fill="#FFFC6A" />
              <rect
                x="169"
                y="36"
                width="52"
                height="28"
                rx="14"
                fill="#fff"
                stroke="#132855"
                strokeOpacity=".25"
              />
              <rect
                x="244"
                y="36"
                width="44"
                height="28"
                rx="14"
                fill="#fff"
                stroke="#132855"
                strokeOpacity=".25"
              />
              <text x="41" y="50" textAnchor="middle" dominantBaseline="central">
                prompt
              </text>
              <text x="119" y="50" textAnchor="middle" dominantBaseline="central" style={{ fill: '#132855' }}>
                model
              </text>
              <text x="195" y="50" textAnchor="middle" dominantBaseline="central">
                check
              </text>
              <text x="266" y="50" textAnchor="middle" dominantBaseline="central">
                use
              </text>
              <text x="153" y="96" textAnchor="middle" dominantBaseline="central" style={{ fontSize: '8.5px' }}>
                improve and repeat
              </text>
            </svg>
          </div>

          <h3 className="max-w-[300px] text-[clamp(24px,2.2vw,30px)] leading-[1.05] tracking-[-0.045em] text-ink font-semibold">
            Use AI like a professional
          </h3>

          <ul className="flex flex-col gap-2.5 text-[15px] text-fg">
            <li className="flex gap-2.5 items-start">
              <svg
                className="inline-block flex-none mt-[4px]"
                width="14"
                height="14"
                viewBox="0 0 14 14"
                aria-hidden="true"
                focusable="false"
              >
                <path
                  d="M2.5 7.4l2.9 2.9 6.1-6.6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              Explain how today&apos;s AI models work and where they fail
            </li>
            <li className="flex gap-2.5 items-start">
              <svg
                className="inline-block flex-none mt-[4px]"
                width="14"
                height="14"
                viewBox="0 0 14 14"
                aria-hidden="true"
                focusable="false"
              >
                <path
                  d="M2.5 7.4l2.9 2.9 6.1-6.6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              Write prompts with the right context, and check outputs against evidence
            </li>
            <li className="flex gap-2.5 items-start">
              <svg
                className="inline-block flex-none mt-[4px]"
                width="14"
                height="14"
                viewBox="0 0 14 14"
                aria-hidden="true"
                focusable="false"
              >
                <path
                  d="M2.5 7.4l2.9 2.9 6.1-6.6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              Research faster without trusting the first answer
            </li>
            <li className="flex gap-2.5 items-start">
              <svg
                className="inline-block flex-none mt-[4px]"
                width="14"
                height="14"
                viewBox="0 0 14 14"
                aria-hidden="true"
                focusable="false"
              >
                <path
                  d="M2.5 7.4l2.9 2.9 6.1-6.6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              Build your first working automations
            </li>
          </ul>

          <div className="rounded-[16px] p-4 text-[14px] bg-[#f1f3f8] text-fg-2">
            <span className="lbl block">How it&apos;s taught</span>
            <p className="mt-1">
              Short demos, then hands-on labs and roleplays; you leave each session with a template
              you&apos;ll reuse.
            </p>
          </div>

          <div className="mt-auto flex items-start gap-3 rounded-[16px] p-4 bg-[#FFFED8] text-ink">
            <span className="ico sm !h-8 !w-8 !bg-[#132855] !text-[var(--yellow)] shadow-sm" aria-hidden="true">
              <svg viewBox="0 0 24 24" focusable="false" className="!h-4 !w-4">
                <path
                  d="M12 3a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM8.5 14L7 22l5-3 5 3-1.5-8"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            <div className="text-[14.5px] font-medium">
              <span className="lbl block !text-ink">You leave with</span>
              <p className="mt-1">
                Working automations of your own and your Level 1 gate review.
              </p>
            </div>
          </div>
        </article>

        {/* LEVEL 2 CARD */}
        <article className="card flex flex-col gap-4 p-7 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] font-medium tracking-[0.12em] text-ink">
              LEVEL 2 · WEEKS 4–8
            </span>
            <Label>130 h</Label>
          </div>

          <div className={styles.dg}>
            <svg
              viewBox="0 0 300 100"
              role="img"
              aria-label="Level 2: user, agent with tools and data, evaluate, then respond or hand off to a person"
            >
              <g fill="none" stroke="#132855" strokeOpacity=".35" strokeWidth="1.2">
                <path d="M52 50h22M101 30v6M128 50h24M220 50l16-24M220 50l16 24" />
              </g>
              <rect
                x="6"
                y="36"
                width="46"
                height="28"
                rx="14"
                fill="#fff"
                stroke="#132855"
                strokeOpacity=".25"
              />
              <rect x="74" y="36" width="54" height="28" rx="14" fill="#FFFC6A" />
              <rect
                x="57"
                y="2"
                width="88"
                height="28"
                rx="14"
                fill="#fff"
                stroke="#132855"
                strokeOpacity=".25"
              />
              <rect
                x="152"
                y="36"
                width="68"
                height="28"
                rx="14"
                fill="#fff"
                stroke="#132855"
                strokeOpacity=".25"
              />
              <rect
                x="236"
                y="12"
                width="60"
                height="28"
                rx="14"
                fill="#fff"
                stroke="#132855"
                strokeOpacity=".25"
              />
              <rect
                x="236"
                y="60"
                width="60"
                height="28"
                rx="14"
                fill="none"
                stroke="#132855"
                strokeOpacity=".45"
                strokeDasharray="3 3"
              />
              <text x="29" y="50" textAnchor="middle" dominantBaseline="central">
                user
              </text>
              <text x="101" y="50" textAnchor="middle" dominantBaseline="central" style={{ fill: '#132855' }}>
                agent
              </text>
              <text x="101" y="16" textAnchor="middle" dominantBaseline="central">
                tools + data
              </text>
              <text x="186" y="50" textAnchor="middle" dominantBaseline="central">
                evaluate
              </text>
              <text x="266" y="26" textAnchor="middle" dominantBaseline="central">
                respond
              </text>
              <text x="266" y="74" textAnchor="middle" dominantBaseline="central">
                hand off
              </text>
            </svg>
          </div>

          <h3 className="max-w-[300px] text-[clamp(24px,2.2vw,30px)] leading-[1.05] tracking-[-0.045em] text-ink font-semibold">
            Build AI products and agents
          </h3>

          <ul className="flex flex-col gap-2.5 text-[15px] text-fg">
            <li className="flex gap-2.5 items-start">
              <svg
                className="inline-block flex-none mt-[4px]"
                width="14"
                height="14"
                viewBox="0 0 14 14"
                aria-hidden="true"
                focusable="false"
              >
                <path
                  d="M2.5 7.4l2.9 2.9 6.1-6.6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              Design what an AI feature asks, does alone, explains and hands off
            </li>
            <li className="flex gap-2.5 items-start">
              <svg
                className="inline-block flex-none mt-[4px]"
                width="14"
                height="14"
                viewBox="0 0 14 14"
                aria-hidden="true"
                focusable="false"
              >
                <path
                  d="M2.5 7.4l2.9 2.9 6.1-6.6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              Connect AI to real data with retrieval (RAG)
            </li>
            <li className="flex gap-2.5 items-start">
              <svg
                className="inline-block flex-none mt-[4px]"
                width="14"
                height="14"
                viewBox="0 0 14 14"
                aria-hidden="true"
                focusable="false"
              >
                <path
                  d="M2.5 7.4l2.9 2.9 6.1-6.6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              Build agents and workflows in n8n with APIs
            </li>
            <li className="flex gap-2.5 items-start">
              <svg
                className="inline-block flex-none mt-[4px]"
                width="14"
                height="14"
                viewBox="0 0 14 14"
                aria-hidden="true"
                focusable="false"
              >
                <path
                  d="M2.5 7.4l2.9 2.9 6.1-6.6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              Write evaluations and guardrails, and red-team your own work
            </li>
          </ul>

          <div className="rounded-[16px] p-4 text-[14px] bg-[#f1f3f8] text-fg-2">
            <span className="lbl block">How it&apos;s taught</span>
            <p className="mt-1">
              Build sprints in pods, design critiques, and a working product that grows week by week.
            </p>
          </div>

          <div className="mt-auto flex items-start gap-3 rounded-[16px] p-4 bg-[#FFFED8] text-ink">
            <span className="ico sm !h-8 !w-8 !bg-[#132855] !text-[var(--yellow)] shadow-sm" aria-hidden="true">
              <svg viewBox="0 0 24 24" focusable="false" className="!h-4 !w-4">
                <path
                  d="M12 3a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM8.5 14L7 22l5-3 5 3-1.5-8"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            <div className="text-[14.5px] font-medium">
              <span className="lbl block !text-ink">You leave with</span>
              <p className="mt-1">
                A working AI-native product, evaluated and checked for risk.
              </p>
            </div>
          </div>
        </article>

        {/* LEVEL 3 CARD (NAVY) */}
        <article className="card navy flex flex-col gap-4 p-7 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] font-medium tracking-[0.12em] text-si-yellow">
              LEVEL 3 · WEEKS 9–12
            </span>
            <Label className="!text-[#c9d2e3]">110 h</Label>
          </div>

          <div className={styles.dg}>
            <svg
              viewBox="0 0 300 100"
              role="img"
              aria-label="Level 3 cycle: diagnose, decide, govern, build, review"
            >
              <ellipse
                cx="150"
                cy="50"
                rx="118"
                ry="36"
                fill="none"
                stroke="#fff"
                strokeOpacity=".3"
                strokeDasharray="3 4"
              />
              <rect
                x="6"
                y="36"
                width="64"
                height="28"
                rx="14"
                fill="#132855"
                stroke="#fff"
                strokeOpacity=".35"
              />
              <rect
                x="94"
                y="2"
                width="56"
                height="28"
                rx="14"
                fill="#132855"
                stroke="#fff"
                strokeOpacity=".35"
              />
              <rect
                x="238"
                y="36"
                width="54"
                height="28"
                rx="14"
                fill="#132855"
                stroke="#fff"
                strokeOpacity=".35"
              />
              <rect
                x="121"
                y="70"
                width="58"
                height="28"
                rx="14"
                fill="#132855"
                stroke="#fff"
                strokeOpacity=".35"
              />
              <rect x="164" y="8" width="58" height="28" rx="14" fill="#FFFC6A" />
              <text x="38" y="50" textAnchor="middle" dominantBaseline="central">
                diagnose
              </text>
              <text x="122" y="16" textAnchor="middle" dominantBaseline="central">
                decide
              </text>
              <text x="193" y="22" textAnchor="middle" dominantBaseline="central" style={{ fill: '#132855' }}>
                govern
              </text>
              <text x="265" y="50" textAnchor="middle" dominantBaseline="central">
                build
              </text>
              <text x="150" y="84" textAnchor="middle" dominantBaseline="central">
                review
              </text>
            </svg>
          </div>

          <h3 className="max-w-[300px] text-[clamp(24px,2.2vw,30px)] leading-[1.05] tracking-[-0.045em] text-white font-semibold">
            Lead and govern AI work
          </h3>

          <ul className="flex flex-col gap-2.5 text-[15px] text-[#E6ECF5]">
            <li className="flex gap-2.5 items-start">
              <svg
                className="inline-block flex-none mt-[4px]"
                width="14"
                height="14"
                viewBox="0 0 14 14"
                aria-hidden="true"
                focusable="false"
              >
                <path
                  d="M2.5 7.4l2.9 2.9 6.1-6.6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              Diagnose where AI fits in an organisation, and where it doesn&apos;t
            </li>
            <li className="flex gap-2.5 items-start">
              <svg
                className="inline-block flex-none mt-[4px]"
                width="14"
                height="14"
                viewBox="0 0 14 14"
                aria-hidden="true"
                focusable="false"
              >
                <path
                  d="M2.5 7.4l2.9 2.9 6.1-6.6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              Plan security, privacy, monitoring and incident response
            </li>
            <li className="flex gap-2.5 items-start">
              <svg
                className="inline-block flex-none mt-[4px]"
                width="14"
                height="14"
                viewBox="0 0 14 14"
                aria-hidden="true"
                focusable="false"
              >
                <path
                  d="M2.5 7.4l2.9 2.9 6.1-6.6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              Build a business case and cost model for AI
            </li>
            <li className="flex gap-2.5 items-start">
              <svg
                className="inline-block flex-none mt-[4px]"
                width="14"
                height="14"
                viewBox="0 0 14 14"
                aria-hidden="true"
                focusable="false"
              >
                <path
                  d="M2.5 7.4l2.9 2.9 6.1-6.6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              Present and defend your product to a board
            </li>
          </ul>

          <div className="rounded-[16px] p-4 text-[14px] bg-white/10 text-[#C9D2E3]">
            <span className="lbl block !text-[#c9d2e3]">How it&apos;s taught</span>
            <p className="mt-1">
              Case work, governance simulations and rehearsals for your board defence.
            </p>
          </div>

          <div className="mt-auto flex items-start gap-3 rounded-[16px] p-4 bg-[#FFFC6A] text-ink">
            <span className="ico sm !h-8 !w-8 !bg-[#132855] !text-[var(--yellow)] shadow-sm" aria-hidden="true">
              <svg viewBox="0 0 24 24" focusable="false" className="!h-4 !w-4">
                <path
                  d="M12 3a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM8.5 14L7 22l5-3 5 3-1.5-8"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            <div className="text-[14.5px] font-medium">
              <span className="lbl block !text-ink">You leave with</span>
              <p className="mt-1">
                A governed AI lifecycle, a business case and your board defence.
              </p>
            </div>
          </div>
        </article>
      </div>
    </section>
  )
}

export default ThreeLevelsSection
