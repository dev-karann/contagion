/**
 * Utility to convert standard 5-part cron expressions (minute hour dom month dow)
 * into friendly, natural English labels.
 */

export interface CronPreset {
  id: string
  label: string
  cron: string
  description?: string
}

export const COMMON_CRON_PRESETS: CronPreset[] = [
  {
    id: 'daily_10am',
    label: 'Daily at 10:00 AM',
    cron: '0 10 * * *',
    description: 'Runs every day once at 10:00 AM',
  },
  {
    id: 'daily_6pm',
    label: 'Daily at 6:00 PM',
    cron: '0 18 * * *',
    description: 'Runs every evening at 6:00 PM',
  },
  {
    id: 'friday_10am',
    label: 'Every Friday at 10:00 AM',
    cron: '0 10 * * 5',
    description: '24h before Saturday Readiness Session',
  },
  {
    id: 'saturday_9am',
    label: 'Every Saturday at 9:00 AM',
    cron: '0 9 * * 6',
    description: 'Morning of Saturday Readiness Session',
  },
  {
    id: 'weekdays_10am',
    label: 'Weekdays (Mon–Fri) at 10:00 AM',
    cron: '0 10 * * 1-5',
    description: 'Business days morning follow-up',
  },
  {
    id: 'every_2h',
    label: 'Every 2 Hours',
    cron: '0 */2 * * *',
    description: 'Frequent automated follow-up check',
  },
  {
    id: 'every_6h',
    label: 'Every 6 Hours',
    cron: '0 */6 * * *',
    description: 'Quarterly day scan',
  },
  {
    id: 'hourly',
    label: 'Every Hour',
    cron: '0 * * * *',
    description: 'Hourly continuous trigger check',
  },
]

const DAYS_OF_WEEK = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
]

/**
 * Format hour and minute into 12-hour AM/PM string
 */
function formatTime(hourStr: string, minuteStr: string = '0'): string {
  const h = parseInt(hourStr, 10)
  const m = parseInt(minuteStr, 10)
  if (isNaN(h) || isNaN(m)) return `${hourStr}:${minuteStr}`
  const suffix = h >= 12 ? 'PM' : 'AM'
  const displayHour = h % 12 === 0 ? 12 : h % 12
  const displayMinute = m < 10 ? `0${m}` : `${m}`
  return `${displayHour}:${displayMinute} ${suffix}`
}

/**
 * Parse and translate standard 5-part cron into natural language
 */
export function formatCronToHuman(cron: string): {
  isValid: boolean
  text: string
  hint?: string
} {
  const trimmed = (cron || '').trim()
  if (!trimmed) {
    return { isValid: false, text: 'No cron expression set' }
  }

  const parts = trimmed.split(/\s+/)
  if (parts.length !== 5) {
    return {
      isValid: false,
      text: 'Invalid cron format',
      hint: 'Requires 5 space-separated parts: minute hour day month weekday',
    }
  }

  const [minute, hour, dom, month, dow] = parts

  // 1. Check known presets first
  const matched = COMMON_CRON_PRESETS.find((p) => p.cron === trimmed)
  if (matched) {
    return { isValid: true, text: matched.label, hint: matched.description }
  }

  // 2. Specific minute every hour
  if (minute !== '*' && !minute.includes('/') && hour === '*' && dom === '*' && month === '*' && dow === '*') {
    return {
      isValid: true,
      text: `Every hour at minute ${minute}`,
    }
  }

  // 3. Step minute
  if (minute.startsWith('*/') && hour === '*' && dom === '*' && month === '*' && dow === '*') {
    const step = minute.replace('*/', '')
    return {
      isValid: true,
      text: `Every ${step} minutes`,
    }
  }

  // 4. Step hour
  if (minute === '0' && hour.startsWith('*/') && dom === '*' && month === '*' && dow === '*') {
    const step = hour.replace('*/', '')
    return {
      isValid: true,
      text: `Every ${step} hours`,
    }
  }

  // 5. Daily at specific time
  if (/^\d+$/.test(minute) && /^\d+$/.test(hour) && dom === '*' && month === '*' && dow === '*') {
    return {
      isValid: true,
      text: `Every day at ${formatTime(hour, minute)}`,
    }
  }

  // 6. Specific day of week at specific time
  if (/^\d+$/.test(minute) && /^\d+$/.test(hour) && dom === '*' && month === '*' && /^\d+$/.test(dow)) {
    const dayIndex = parseInt(dow, 10) % 7
    const dayName = DAYS_OF_WEEK[dayIndex] || `Day ${dow}`
    return {
      isValid: true,
      text: `Every ${dayName} at ${formatTime(hour, minute)}`,
    }
  }

  // 7. Weekdays (1-5) at specific time
  if (/^\d+$/.test(minute) && /^\d+$/.test(hour) && dom === '*' && month === '*' && dow === '1-5') {
    return {
      isValid: true,
      text: `Weekdays (Mon–Fri) at ${formatTime(hour, minute)}`,
    }
  }

  // 8. Weekends (0,6 or 6,0) at specific time
  if (/^\d+$/.test(minute) && /^\d+$/.test(hour) && dom === '*' && month === '*' && (dow === '0,6' || dow === '6,0' || dow === '6-0')) {
    return {
      isValid: true,
      text: `Weekends (Sat & Sun) at ${formatTime(hour, minute)}`,
    }
  }

  // 9. Day of month at specific time
  if (/^\d+$/.test(minute) && /^\d+$/.test(hour) && /^\d+$/.test(dom) && month === '*' && dow === '*') {
    return {
      isValid: true,
      text: `Day ${dom} of every month at ${formatTime(hour, minute)}`,
    }
  }

  return {
    isValid: true,
    text: `Scheduled (${trimmed})`,
    hint: 'Custom schedule active',
  }
}
