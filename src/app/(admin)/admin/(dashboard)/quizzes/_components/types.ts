import type { AssessmentQuestion, VideoTopic, QuizPreset } from '@/db/schema'

export type { AssessmentQuestion, VideoTopic, QuizPreset }

export type ActiveTab = 'questions' | 'topics' | 'process' | 'self_check_rules'

export interface SelfCheckOutcomeConfig {
  id: 'talk' | 'uiux' | 'strong_ai' | 'good_ai' | 'come_and_see'
  route: 'talk' | 'uiux' | 'ai'
  badge: string
  title: string
  description: string
  primaryButtonLabel?: string
  primaryButtonUrl?: string
  secondaryButtonLabel?: string
  secondaryButtonUrl?: string
  extraButtonLabel?: string
  extraButtonUrl?: string
  siaPromptTemplate?: string
  conditionSummary: string
}

export const DEFAULT_SELF_CHECK_OUTCOMES: SelfCheckOutcomeConfig[] = [
  {
    id: 'talk',
    route: 'talk',
    badge: 'Schedule Conflict',
    title: 'Talk to us before you decide',
    description:
      'The programme is in person on weekday mornings. Book a readiness session, or ask SIA in the chat how others have planned around work or study.',
    primaryButtonLabel: 'Create free account',
    primaryButtonUrl: '/create-account',
    secondaryButtonLabel: 'Book a free session',
    secondaryButtonUrl: '/book-a-session',
    siaPromptTemplate:
      'I just took the self-check quiz and my result was "Talk to us before you decide". Can you tell me how others have planned attendance around work or study?',
    conditionSummary: 'Triggered when Q6 (Schedule) = "No" (cannot attend weekday mornings in Shivajinagar).',
  },
  {
    id: 'uiux',
    route: 'uiux',
    badge: 'UI/UX Track Recommended',
    title: 'AI programme, with the UI/UX crash course alongside',
    description:
      'You want a design foundation as well. Take the AI programme and add the optional AI-first UI/UX crash course (₹20,000, plus GST if applicable), which runs alongside it.',
    primaryButtonLabel: 'Create free account',
    primaryButtonUrl: '/create-account',
    secondaryButtonLabel: 'Book a free session',
    secondaryButtonUrl: '/book-a-session',
    extraButtonLabel: 'About the UI/UX crash course',
    extraButtonUrl: '/uiux-training-pune',
    siaPromptTemplate:
      'I just took the self-check quiz and my result was "AI programme, with the UI/UX crash course alongside". Can you tell me how the crash course runs alongside the main programme?',
    conditionSummary: 'Triggered when Q5 = "A strong UI/UX foundation first" AND Q4 <= 1 (No end-to-end product delivery at work).',
  },
  {
    id: 'strong_ai',
    route: 'ai',
    badge: 'High AI Aptitude',
    title: 'Strong fit for the AI programme',
    description:
      "You already use and question AI, and you've built things. Book a readiness session, then apply: a strong assessment also improves your scholarship band.",
    primaryButtonLabel: 'Create free account',
    primaryButtonUrl: '/create-account',
    secondaryButtonLabel: 'Book a free session',
    secondaryButtonUrl: '/book-a-session',
    siaPromptTemplate:
      'I just took the self-check quiz and my result was "Strong fit for the AI programme". What are the next steps to apply and qualify for scholarship bands?',
    conditionSummary: 'Triggered when composite capability score (Q2 + Q3 + Q4) is 6 or higher.',
  },
  {
    id: 'good_ai',
    route: 'ai',
    badge: 'Intermediate Fit',
    title: 'Good fit for the AI programme',
    description:
      "You have a base to build on. A two-hour readiness session will show you exactly where you'd start and what the twelve weeks ask of you.",
    primaryButtonLabel: 'Create free account',
    primaryButtonUrl: '/create-account',
    secondaryButtonLabel: 'Book a free session',
    secondaryButtonUrl: '/book-a-session',
    siaPromptTemplate:
      'I just took the self-check quiz and my result was "Good fit for the AI programme". Can you tell me what happens in the two-hour readiness session?',
    conditionSummary: 'Triggered when composite capability score (Q2 + Q3 + Q4) is between 3 and 5.',
  },
  {
    id: 'come_and_see',
    route: 'ai',
    badge: 'Foundational / Beginner',
    title: 'Come and see first',
    description:
      "That's fine: the programme starts from foundations and needs no coding. A readiness session is the best way to see if it suits you.",
    primaryButtonLabel: 'Create free account',
    primaryButtonUrl: '/create-account',
    secondaryButtonLabel: 'Book a free session',
    secondaryButtonUrl: '/book-a-session',
    siaPromptTemplate:
      'I just took the self-check quiz and my result was "Come and see first". Can you reassure me about starting with zero coding or design experience?',
    conditionSummary: 'Triggered when composite capability score (Q2 + Q3 + Q4) is below 3.',
  },
]

export interface DefaultSelfCheckQuestion {
  key: string
  section: string
  track: string
  type: string
  text: string
  description: string
  options: string[]
  scoreWeight: number
  sortOrder: number
  difficulty: string
  isActive: boolean
}

export const DEFAULT_SELF_CHECK_QUESTIONS: DefaultSelfCheckQuestion[] = [
  {
    key: 'sc_role',
    section: 'Self-Check Quiz',
    track: 'all',
    type: 'Single Select',
    text: 'What best describes you right now?',
    description: 'Learner profile and background diagnostic.',
    options: [
      'Final-year student or fresh graduate',
      'Working in UX, UI or design',
      'Working in tech (developer, QA, data)',
      'Working in product, business or analysis',
      'Between roles or returning after a break',
    ],
    scoreWeight: 0,
    sortOrder: 1,
    difficulty: 'easy',
    isActive: true,
  },
  {
    key: 'sc_ai_usage',
    section: 'Self-Check Quiz',
    track: 'all',
    type: 'Single Select',
    text: 'How do you use AI tools today?',
    description: 'Current AI workflow and familiarity.',
    options: [
      'Hardly at all',
      'Sometimes, for quick tasks',
      'Daily, for real work',
      "I've built something with them (an automation, a bot, a prototype)",
    ],
    scoreWeight: 1,
    sortOrder: 2,
    difficulty: 'easy',
    isActive: true,
  },
  {
    key: 'sc_ai_critical',
    section: 'Self-Check Quiz',
    track: 'all',
    type: 'Single Select',
    text: 'When an AI tool gives you an answer, what do you usually do?',
    description: 'Critical evaluation and verification habit.',
    options: [
      'Use it as it is',
      'Skim it and adjust',
      'Check it against a source',
      'Test it on tricky cases before trusting it',
    ],
    scoreWeight: 1,
    sortOrder: 3,
    difficulty: 'easy',
    isActive: true,
  },
  {
    key: 'sc_built_product',
    section: 'Self-Check Quiz',
    track: 'all',
    type: 'Single Select',
    text: 'Have you designed or built a digital product end to end?',
    description: 'End-to-end product delivery experience.',
    options: [
      'Not yet',
      'As a college or personal project',
      'Yes, at work',
      "Yes, several, and I've led some",
    ],
    scoreWeight: 1,
    sortOrder: 4,
    difficulty: 'easy',
    isActive: true,
  },
  {
    key: 'sc_preference',
    section: 'Self-Check Quiz',
    track: 'all',
    type: 'Single Select',
    text: 'Which sounds most like what you want?',
    description: 'Programme direction and learner intent.',
    options: [
      'A strong UI/UX foundation first',
      'To design how AI products behave',
      'To build AI agents and automations',
      'To lead AI work in a team or business',
    ],
    scoreWeight: 0,
    sortOrder: 5,
    difficulty: 'easy',
    isActive: true,
  },
  {
    key: 'sc_commitment',
    section: 'Self-Check Quiz',
    track: 'all',
    type: 'Single Select',
    text: 'Can you be at the studio in Shivajinagar on weekday mornings for 12 weeks?',
    description: 'Physical studio attendance commitment check.',
    options: [
      'Yes',
      'Probably, with some planning',
      'Not sure yet',
      'No',
    ],
    scoreWeight: 0,
    sortOrder: 6,
    difficulty: 'easy',
    isActive: true,
  },
]

export interface EvaluationStage {
  id: string
  label: string
  defaultSection: string
  sections: string[]
  badge?: string
}

export const EVALUATION_STAGES: EvaluationStage[] = [
  {
    id: 'all',
    label: 'All Questions',
    defaultSection: 'Judgement Scenario',
    sections: [],
  },
  {
    id: 'self_check',
    label: 'Self-Check Quiz',
    defaultSection: 'Self-Check Quiz',
    sections: ['Self-Check Quiz'],
    badge: '6 Diagnostic',
  },
  {
    id: 'stage1',
    label: 'Stage 1: Profile & Fit',
    defaultSection: 'Basic Profile',
    sections: ['Basic Profile', 'Commitment Check', 'Quick-Fit Screening'],
    badge: '3 Screens',
  },
  {
    id: 'scenarios',
    label: 'Stage 2: Judgement Scenarios',
    defaultSection: 'Judgement Scenario',
    sections: ['Judgement Scenario'],
    badge: '8 Drawn',
  },
  {
    id: 'spot',
    label: 'Stage 2: Spot the Problem',
    defaultSection: 'Spot the Problem',
    sections: ['Spot the Problem'],
    badge: '1 Drawn',
  },
  {
    id: 'tasks',
    label: 'Stage 2: AI Tasks & Reflections',
    defaultSection: 'AI Task',
    sections: ['AI Task', 'Short Answers'],
    badge: '2 Drawn',
  },
  {
    id: 'stage3',
    label: 'Stage 3: Video Interview',
    defaultSection: 'Video Interview',
    sections: ['Video Interview'],
    badge: '1 Take',
  },
]

export const STAGE_SECTION_OPTIONS = [
  { value: 'Self-Check Quiz', label: 'Self-Check Quiz (Public Diagnostic)' },
  { value: 'Basic Profile', label: 'Stage 1: Profile & Fit' },
  { value: 'Judgement Scenario', label: 'Stage 2: Judgement Scenarios' },
  { value: 'Spot the Problem', label: 'Stage 2: Spot the Problem' },
  { value: 'AI Task', label: 'Stage 2: AI Tasks & Reflections' },
  { value: 'Video Interview', label: 'Stage 3: Video Interview' },
]

export const TRACK_SELECT_OPTIONS = [
  { value: 'all', label: 'ALL TRACKS' },
  { value: 'core', label: 'CORE' },
  { value: 'early', label: 'EARLY CAREER' },
  { value: 'design', label: 'DESIGN' },
  { value: 'tech', label: 'TECH' },
  { value: 'product', label: 'PRODUCT' },
  { value: 'builder', label: 'BUILDER' },
  { value: 'user', label: 'USER' },
]

export const TRACK_FILTER_OPTIONS = [
  { value: 'all', label: 'All Tracks' },
  { value: 'core', label: 'Track: CORE' },
  { value: 'early', label: 'Track: EARLY' },
  { value: 'design', label: 'Track: DESIGN' },
  { value: 'tech', label: 'Track: TECH' },
  { value: 'product', label: 'Track: PRODUCT' },
  { value: 'builder', label: 'Track: BUILDER' },
  { value: 'user', label: 'Track: USER' },
]

export const STATUS_FILTER_OPTIONS = [
  { value: 'all', label: 'All Statuses' },
  { value: 'active', label: 'Active in Exam' },
  { value: 'inactive', label: 'Inactive' },
]

export function getSectionDisplayLabel(section: string): string {
  if (section === 'Self-Check Quiz') return 'Self-Check Quiz'
  if (section === 'Judgement Scenario') return 'Stage 2: Judgement Scenarios'
  if (section === 'Spot the Problem') return 'Stage 2: Spot the Problem'
  if (['AI Task', 'Short Answers'].includes(section)) return 'Stage 2: AI Tasks & Reflections'
  if (['Basic Profile', 'Commitment Check', 'Quick-Fit Screening'].includes(section)) return 'Stage 1: Profile & Fit'
  if (section === 'Video Interview') return 'Stage 3: Video Interview'
  return section
}
