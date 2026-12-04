import React from 'react'

export interface StatusBadgeProps {
  status: string
  seatConfirmed?: boolean
  className?: string
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, seatConfirmed, className = '' }) => {
  const statusConfig: Record<
    string,
    { label: string; bg: string; text: string; border: string; dot: string }
  > = {
    pending_verification: {
      label: 'Pending Verification',
      bg: '#fff7ed',
      text: '#c2410c',
      border: '#ffedd5',
      dot: '#ea580c',
    },
    registered: {
      label: 'Registered',
      bg: '#fff7ed',
      text: '#c2410c',
      border: '#ffedd5',
      dot: '#ea580c',
    },
    verified: {
      label: 'Verified',
      bg: '#ecfdf5',
      text: '#047857',
      border: '#a7f3d0',
      dot: '#10b981',
    },
    under_review: {
      label: 'Under Review',
      bg: '#e0f2fe',
      text: '#0369a1',
      border: '#bae6fd',
      dot: '#0284c7',
    },
    interview_scheduled: {
      label: 'Interview Scheduled',
      bg: '#e0e7ff',
      text: '#4338ca',
      border: '#c7d2fe',
      dot: '#6366f1',
    },
    selected: {
      label: seatConfirmed ? 'Selected (Seat Locked)' : 'Selected (Offer Sent)',
      bg: '#fef3c7',
      text: '#92400e',
      border: '#fde68a',
      dot: '#f59e0b',
    },
    enrolled: {
      label: 'Enrolled · Cohort 1',
      bg: '#dcfce7',
      text: '#15803d',
      border: '#bbf7d0',
      dot: '#22c55e',
    },
    on_hold: {
      label: 'On Hold (Waitlist)',
      bg: '#f3e8ff',
      text: '#7e22ce',
      border: '#e9d5ff',
      dot: '#a855f7',
    },
    not_selected: {
      label: 'Not Selected',
      bg: '#f1f5f9',
      text: '#64748b',
      border: '#e2e8f0',
      dot: '#94a3b8',
    },
    graduated: {
      label: 'Graduated',
      bg: '#ccfbf1',
      text: '#0f766e',
      border: '#99f6e4',
      dot: '#14b8a6',
    },
  }

  const current = statusConfig[status] || {
    label: status.replace(/_/g, ' '),
    bg: '#f8fafc',
    text: '#64748b',
    border: '#e2e8f0',
    dot: '#94a3b8',
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-sans text-xs font-medium whitespace-nowrap ${className}`}
      style={{
        backgroundColor: current.bg,
        color: current.text,
        border: `1px solid ${current.border}`,
      }}
    >
      <span
        className="w-1.5 h-1.5 rounded-full shrink-0"
        style={{ backgroundColor: current.dot }}
      />
      {current.label}
    </span>
  )
}
