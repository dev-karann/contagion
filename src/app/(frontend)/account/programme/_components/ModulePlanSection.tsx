import React from 'react'
import Label from '@/components/ui/Label'
import modulesData from './modulesData.json'
import styles from './AccountProgramme.module.css'

interface ModuleItem {
  mn: string
  title: string
  mh: string
  mbStyle: string
  bars: Array<{ width: string; bg: string }>
}

export const ModulePlanSection: React.FC = () => {
  const [level1Mods, level2Mods, level3Mods] = modulesData as ModuleItem[][]

  return (
    <section className="mt-16" id="module-plan">
      {/* Header & Confidentiality Notice */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <Label dot>For signed-in applicants only</Label>
          <h2 className="d3">Your module plan</h2>
        </div>
        <p className="max-w-[46ch] text-[14px] text-fg-2">
          33 modules, 320 hours. Lesson content stays in the studio. Please keep
          this plan to yourself.
        </p>
      </div>

      {/* Legend */}
      <div className={`${styles.legend} mt-6`} aria-hidden="true">
        <span>
          <i style={{ background: '#132855' }} />
          Studio with faculty
        </span>
        <span>
          <i style={{ background: '#7fb0e8' }} />
          Practice day
        </span>
        <span>
          <i style={{ background: '#c9b8f2' }} />
          Self-paced
        </span>
        <span>
          <i style={{ background: '#fffc6a' }} />
          Capstone and project
        </span>
      </div>

      {/* 3-Column Level Module Cards */}
      <div className="mt-4 grid gap-[18px] lg:grid-cols-3">
        {/* LEVEL 1 MODULES */}
        <div className="card flex flex-col p-6 shadow-sm">
          <div className="mb-2 flex items-baseline justify-between">
            <span className="font-mono text-[11px] font-medium tracking-[0.12em] text-ink">
              LEVEL 1
            </span>
            <Label>10 modules · 80 h</Label>
          </div>

          <div className="flex flex-col">
            {level1Mods.map((mod) => (
              <div
                key={mod.mn}
                className={styles.mrow}
                style={{ gridTemplateColumns: '34px minmax(0, 1fr) 40px' }}
              >
                <span className={styles.mn}>{mod.mn}</span>
                <span>{mod.title}</span>
                <span className={styles.mh}>{mod.mh}</span>
                <span
                  className={styles.mb}
                  style={{
                    gridColumn: '2 / -1',
                    width: mod.mbStyle.replace('grid-column:2 / -1;width:', ''),
                  }}
                  aria-hidden="true"
                >
                  {mod.bars.map((bar, bIdx) => (
                    <i
                      key={bIdx}
                      style={{ width: bar.width, background: bar.bg }}
                    />
                  ))}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* LEVEL 2 MODULES */}
        <div className="card flex flex-col p-6 shadow-sm">
          <div className="mb-2 flex items-baseline justify-between">
            <span className="font-mono text-[11px] font-medium tracking-[0.12em] text-ink">
              LEVEL 2
            </span>
            <Label>11 modules · 130 h</Label>
          </div>

          <div className="flex flex-col">
            {level2Mods.map((mod) => (
              <div
                key={mod.mn}
                className={styles.mrow}
                style={{ gridTemplateColumns: '34px minmax(0, 1fr) 40px' }}
              >
                <span className={styles.mn}>{mod.mn}</span>
                <span>{mod.title}</span>
                <span className={styles.mh}>{mod.mh}</span>
                <span
                  className={styles.mb}
                  style={{
                    gridColumn: '2 / -1',
                    width: mod.mbStyle.replace('grid-column:2 / -1;width:', ''),
                  }}
                  aria-hidden="true"
                >
                  {mod.bars.map((bar, bIdx) => (
                    <i
                      key={bIdx}
                      style={{ width: bar.width, background: bar.bg }}
                    />
                  ))}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* LEVEL 3 MODULES (NAVY) */}
        <div className="card navy flex flex-col p-6 shadow-sm">
          <div className="mb-2 flex items-baseline justify-between">
            <span className="font-mono text-[11px] font-medium tracking-[0.12em] text-si-yellow">
              LEVEL 3
            </span>
            <Label className="!text-[#c9d2e3]">12 modules · 110 h</Label>
          </div>

          <div className="flex flex-col">
            {level3Mods.map((mod) => (
              <div
                key={mod.mn}
                className={styles.mrow}
                style={{ gridTemplateColumns: '34px minmax(0, 1fr) 40px' }}
              >
                <span className={styles.mn}>{mod.mn}</span>
                <span>{mod.title}</span>
                <span className={styles.mh}>{mod.mh}</span>
                <span
                  className={styles.mb}
                  style={{
                    gridColumn: '2 / -1',
                    width: mod.mbStyle.replace('grid-column:2 / -1;width:', ''),
                  }}
                  aria-hidden="true"
                >
                  {mod.bars.map((bar, bIdx) => (
                    <i
                      key={bIdx}
                      style={{ width: bar.width, background: bar.bg }}
                    />
                  ))}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* DONUT BREAKDOWN CARD */}
      <div className="mt-[18px] rounded-[28px] border border-[var(--line)] bg-white p-7 shadow-sm">
        <div className={styles.donut}>
          <svg viewBox="0 0 140 140" role="img" aria-label="How the 320 hours are spent">
            <circle
              cx="70"
              cy="70"
              r="52"
              fill="none"
              stroke="rgba(19,40,85,.08)"
              strokeWidth="18"
            />
            <circle
              cx="70"
              cy="70"
              r="52"
              fill="none"
              stroke="#132855"
              strokeWidth="18"
              strokeDasharray="135.83737767625217 190.88825829708634"
              strokeDashoffset="0"
              transform="rotate(-90 70 70)"
            />
            <circle
              cx="70"
              cy="70"
              r="52"
              fill="none"
              stroke="#7fb0e8"
              strokeWidth="18"
              strokeDasharray="43.945792558750725 282.7798434145878"
              strokeDashoffset="-137.83737767625217"
              transform="rotate(-90 70 70)"
            />
            <circle
              cx="70"
              cy="70"
              r="52"
              fill="none"
              stroke="#c9b8f2"
              strokeWidth="18"
              strokeDasharray="73.55530331883453 253.17033265450397"
              strokeDashoffset="-183.7831702350029"
              transform="rotate(-90 70 70)"
            />
            <circle
              cx="70"
              cy="70"
              r="52"
              fill="none"
              stroke="#fffc6a"
              strokeWidth="18"
              strokeDasharray="65.38716241950107 261.33847355383745"
              strokeDashoffset="-259.33847355383745"
              transform="rotate(-90 70 70)"
            />
            <text x="70" y="66" textAnchor="middle" className={styles.dnNum}>
              320
            </text>
            <text x="70" y="84" textAnchor="middle" className={styles.dnLbl}>
              HOURS
            </text>
          </svg>

          <ul>
            <li>
              <i style={{ background: '#132855' }} />
              <strong>135 h</strong>
              <span>Studio sessions with faculty</span>
            </li>
            <li>
              <i style={{ background: '#7fb0e8' }} />
              <strong>45 h</strong>
              <span>Practice day with support</span>
            </li>
            <li>
              <i style={{ background: '#c9b8f2' }} />
              <strong>74 h</strong>
              <span>Self-paced videos, quizzes and home practice</span>
            </li>
            <li>
              <i style={{ background: '#fffc6a' }} />
              <strong>66 h</strong>
              <span>Capstone and project work</span>
            </li>
          </ul>
        </div>
      </div>
    </section>
  )
}

export default ModulePlanSection

