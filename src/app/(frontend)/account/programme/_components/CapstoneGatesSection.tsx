import React from 'react'
import Label from '@/components/ui/Label'

interface GateItem {
  number: string
  title: string
}

const GATES: GateItem[] = [
  { number: '01', title: 'Problem and evidence' },
  { number: '02', title: 'AI suitability and concept' },
  { number: '03', title: 'Process, UX and architecture' },
  { number: '04', title: 'Working MVP' },
  { number: '05', title: 'Evaluation and guardrails' },
  { number: '06', title: 'Cost, privacy and compliance' },
  { number: '07', title: 'Cleared public case study' },
  { number: '08', title: 'Final board defence' },
]

export const CapstoneGatesSection: React.FC = () => {
  return (
    <section className="mt-16">
      <div className="flex flex-col gap-2">
        <Label dot>Alongside the levels</Label>
        <h2 className="d3">
          Your capstone: <span className="grey">eight gates</span>
        </h2>
      </div>

      <p className="txt mt-3 max-w-[64ch]">
        One real problem, often a brief shaped by Qquench&apos;s practice. Route A
        builds a working product; Route B diagnoses and designs change for an
        organisation. Your full work stays private; you get a cleared public case
        study.
      </p>

      <div className="glass mt-6 rounded-[28px] p-7 shadow-sm">
        <ol className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4">
          {GATES.map((gate) => (
            <li
              key={gate.number}
              className="relative border-t border-[var(--line-2)] py-4 pr-3"
            >
              <span className="absolute -top-[6px] left-0 h-[11px] w-[11px] rounded-full bg-ink" />
              <Label>Gate {gate.number}</Label>
              <p className="mt-1 text-[15px] font-medium leading-snug text-ink">
                {gate.title}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

export default CapstoneGatesSection

