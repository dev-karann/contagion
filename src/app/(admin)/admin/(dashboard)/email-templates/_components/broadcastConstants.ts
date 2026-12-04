import { DynamicVariableCategory } from '@/components/admin/email/DynamicVariablesModal'

export const BROADCAST_VARIABLE_CATEGORIES: DynamicVariableCategory[] = [
  {
    id: 'candidate',
    label: 'Candidate Profile',
    color: 'blue',
    desc: 'Candidate names, credentials, tuition credits & portal URLs',
  },
  {
    id: 'programme',
    label: 'Programme & Schedule',
    color: 'purple',
    desc: 'Curriculum dates, syllabus URLs, seat caps & tuition fees',
  },
  {
    id: 'studio',
    label: 'Studio Campus',
    color: 'emerald',
    desc: 'Institute contact info, desk phone, WhatsApp, and location',
  },
  {
    id: 'document',
    label: 'Documents & Guides',
    color: 'amber',
    desc: 'Direct links & view URLs for PDFs and curriculum guides',
  },
  {
    id: 'tracking',
    label: 'Registration & UTMs',
    color: 'slate',
    desc: 'Source attribution, campaign tags, and referral data',
  },
]

export function toLocalDatetimeString(date: Date): string {
  const tzOffset = date.getTimezoneOffset() * 60000
  return new Date(date.getTime() - tzOffset).toISOString().slice(0, 16)
}
