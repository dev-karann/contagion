'use client'

import React, { useMemo } from 'react'
import { Clock, AlertCircle } from 'lucide-react'
import { formatCronToHuman, COMMON_CRON_PRESETS } from '@/lib/cronHumanizer'
import { CustomSelect } from '@/components/ui/form/CustomSelect'

export interface CronScheduleEditorProps {
  delayHours: number
  cronExpression: string
  onDelayHoursChange: (hours: number) => void
  onCronChange: (cron: string) => void
  showDelay?: boolean
}

export function CronScheduleEditor({
  delayHours,
  cronExpression,
  onDelayHoursChange,
  onCronChange,
  showDelay = true,
}: CronScheduleEditorProps) {
  const humanized = useMemo(() => formatCronToHuman(cronExpression), [cronExpression])

  // Check if current expression matches a preset
  const matchedPreset = COMMON_CRON_PRESETS.find((p) => p.cron === cronExpression?.trim())

  const presetOptions = useMemo(
    () => [
      {
        value: 'custom',
        label: '⚙️ Custom Expression',
        description: 'Specify custom 5-field cron timing',
      },
      ...COMMON_CRON_PRESETS.map((preset) => ({
        value: preset.cron,
        label: preset.label,
        description: preset.description,
        badge: preset.cron,
      })),
    ],
    []
  )

  const handleSelectPreset = (val: string | number) => {
    const strVal = String(val)
    if (strVal && strVal !== 'custom') {
      onCronChange(strVal)
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
        {/* Optional Delay Hours Field */}
        {showDelay && (
          <div className="w-full sm:w-40 shrink-0">
            <div className="relative">
              <input
                type="number"
                min={0}
                value={delayHours ?? 0}
                onChange={(e) => onDelayHoursChange(Math.max(0, parseInt(e.target.value, 10) || 0))}
                className="w-full text-xs bg-white border border-[var(--line-2)] rounded-xl px-3 py-2 text-[var(--ink)] font-mono outline-none focus:border-[var(--yellow)] shadow-3xs"
              />
              <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-3xs font-mono text-[var(--dim)] pointer-events-none">
                hrs
              </span>
            </div>
            <span className="text-3xs font-mono uppercase text-[var(--dim)] mt-1 block font-medium">
              Delay Hours
            </span>
          </div>
        )}

        {/* Cron Input Field */}
        <div className="flex-1">
          <input
            type="text"
            value={cronExpression || '0 10 * * *'}
            onChange={(e) => onCronChange(e.target.value)}
            placeholder="0 10 * * *"
            className={`w-full text-xs bg-white border rounded-xl px-3 py-2 text-[var(--ink)] font-mono outline-none shadow-3xs transition-colors ${
              humanized.isValid
                ? 'border-[var(--line-2)] focus:border-[var(--yellow)]'
                : 'border-amber-400 focus:border-amber-500'
            }`}
          />
          <span className="text-3xs font-mono uppercase text-[var(--dim)] mt-1 block font-medium">
            Cron Expression (min hr dom mon dow)
          </span>
        </div>

        {/* Presets Dropdown */}
        <div className="w-full sm:w-56 shrink-0">
          <CustomSelect
            value={matchedPreset ? matchedPreset.cron : 'custom'}
            onChange={handleSelectPreset}
            options={presetOptions}
            sizeVariant="sm"
            align="right"
            dropdownClassName="sm:w-80"
          />
          <span className="text-3xs font-mono uppercase text-[var(--dim)] mt-1 block font-medium">
            Quick Schedule Presets
          </span>
        </div>
      </div>

      {/* Human-Readable Live Translation Banner */}
      <div
        className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs transition-all ${
          humanized.isValid
            ? 'bg-blue-50/70 border-blue-200 text-blue-900'
            : 'bg-amber-50/80 border-amber-200 text-amber-900'
        }`}
      >
        {humanized.isValid ? (
          <Clock className="w-3.5 h-3.5 text-blue-600 shrink-0" />
        ) : (
          <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
        )}

        <div className="flex-1 flex flex-wrap items-center gap-x-2 gap-y-0.5">
          <span className="font-semibold text-2xs uppercase tracking-wider font-mono opacity-75">
            Readable Schedule:
          </span>
          <span className="font-bold text-xs">
            {humanized.text}
          </span>
          {humanized.hint && (
            <span className="text-2xs text-[var(--fg-2)] opacity-80">
              ({humanized.hint})
            </span>
          )}
        </div>
      </div>
    </div>
  )
}
