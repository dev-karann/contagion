import React from 'react'

export type StatusVariant = 'submitted' | 'selected' | 'on-hold' | 'not-selected'

interface StatusBadgeProps {
  variant: StatusVariant
  className?: string
}

const STATUS_CONFIG: Record<
  StatusVariant,
  { label: string; dotClass: string; dotColor?: string }
> = {
  submitted: {
    label: 'Application status · Submitted',
    dotClass: 'bg-[#4C8FE0]',
  },
  selected: {
    label: 'Application status · Selected',
    dotClass: 'bg-yellow',
  },
  'on-hold': {
    label: 'Application status · On hold',
    dotClass: 'bg-[#8A6FE0]',
  },
  'not-selected': {
    label: 'Application status · Not this time',
    dotClass: 'bg-dim',
  },
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  variant,
  className = '',
}) => {
  const config = STATUS_CONFIG[variant]

  return (
    <span
      className={`inline-flex items-center gap-2.5 self-start rounded-full border border-[var(--line-2)] bg-white/70 px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.12em] text-ink ${className}`.trim()}
    >
      <span
        className={`h-2.5 w-2.5 rounded-full ${config.dotClass}`}
        aria-hidden="true"
      />
      {config.label}
    </span>
  )
}

export default StatusBadge
