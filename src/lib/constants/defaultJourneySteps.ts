export interface JourneyStepCopyItem {
  key: string
  stageNumber: number
  stageTitle: string
  substepNumber: string
  greeting: string
  subtitle: string
  description: string
  ctaText: string
  ctaHref: string
  hideCta?: boolean
  badgeText?: string
}

export const DEFAULT_JOURNEY_STEPS_CONFIG: Record<string, JourneyStepCopyItem> = {
  initial: {
    key: 'initial',
    stageNumber: 2,
    stageTitle: 'Stage 1 & 2: Initial Exploration (0 Cards Read)',
    substepNumber: 'Substep 2.1: Cards Inactivity (48h)',
    greeting: 'Welcome, {{name}}.',
    subtitle: 'Your journey starts here.',
    description: "Read five short cards to understand the programme, fees and selection process. Once completed, you'll unlock the 20–25 minute adaptive assessment and take your first step towards selection.",
    ctaText: 'Start exploring',
    ctaHref: '#five-cards',
    badgeText: '0 OF 5 CARDS READ',
  },
  cards_in_progress: {
    key: 'cards_in_progress',
    stageNumber: 2,
    stageTitle: 'Stage 2: Five Foundational Cards In Progress',
    substepNumber: 'Substep 2.2: Active Card Exploration',
    greeting: 'Welcome back, {{name}}.',
    subtitle: 'Continue where you left off.',
    description: "You've completed {{readCount}} of {{totalCards}} cards. Read the remaining {{remainingWord}} to unlock your adaptive assessment.",
    ctaText: 'Continue reading',
    ctaHref: '#five-cards',
    badgeText: '{{readCount}} OF {{totalCards}} READ',
  },
  cards_completed: {
    key: 'cards_completed',
    stageNumber: 3,
    stageTitle: 'Stage 3: Adaptive Assessment Unlocked',
    substepNumber: 'Substep 3.0: Assessment Entrance',
    greeting: 'Welcome back, {{name}}.',
    subtitle: "You're ready for the next step.",
    description: "You've completed all five cards! Your 20–25 minute adaptive assessment is now unlocked. Complete it to earn an additional {{assessmentCredit}} in credits and move forward in the selection process.",
    ctaText: 'Start assessment',
    ctaHref: '/account/before-you-begin',
    badgeText: 'ASSESSMENT UNLOCKED',
  },
  assessment_in_progress: {
    key: 'assessment_in_progress',
    stageNumber: 3,
    stageTitle: 'Stage 3: Adaptive Assessment In Progress',
    substepNumber: 'Substep 3.1: Assessment Draft Saved',
    greeting: 'Welcome back, {{name}}.',
    subtitle: 'Pick up where you left off.',
    description: "You're on Step {{step}} of 16, and your previous answers are saved. Complete your assessment to earn an additional {{assessmentCredit}} in credits and move forward in the selection process.",
    ctaText: 'Resume Assessment',
    ctaHref: '/account/assessment',
    badgeText: 'STEP {{step}} OF 16',
  },
  conversation_pending: {
    key: 'conversation_pending',
    stageNumber: 4,
    stageTitle: 'Stage 4: Faculty Evaluation & Conversation Pending',
    substepNumber: 'Substep 4.1: Faculty Review',
    greeting: 'Welcome back, {{name}}.',
    subtitle: 'Your conversation is the next step.',
    description: "You've completed your assessment! Now it’s time to connect with our team, discuss your goals and explore how Studio fits your career plans.",
    ctaText: 'Schedule Your Conversation',
    ctaHref: '/book-a-session',
    badgeText: 'ASSESSMENT COMPLETED',
  },
  conversation_scheduled: {
    key: 'conversation_scheduled',
    stageNumber: 4,
    stageTitle: 'Stage 4: Admissions Conversation Confirmed',
    substepNumber: 'Substep 4.2: Interview Scheduled',
    greeting: 'Welcome back, {{name}}.',
    subtitle: 'Your conversation is scheduled.',
    description: "You're one step closer! Your conversation with the Studio team is confirmed. Review your booking details and get ready to discuss your goals.",
    ctaText: 'View Conversation Details',
    ctaHref: '/account/status/submitted',
    badgeText: 'CONVERSATION SCHEDULED',
  },
  offer_initial: {
    key: 'offer_initial',
    stageNumber: 5,
    stageTitle: 'Stage 5: Selection Decision & Offer Extended',
    substepNumber: 'Substep 5.0: Initial Offer View',
    greeting: 'Congratulations, {{name}}!',
    subtitle: 'Your Studio offer is ready.',
    description: "You've completed the selection process! Review your offer, scholarship details and programme fee to take the final step towards securing your seat.",
    ctaText: 'View Your Offer',
    ctaHref: '/account/status/selected',
    badgeText: 'OFFER READY',
  },
  offer_return: {
    key: 'offer_return',
    stageNumber: 5,
    stageTitle: 'Stage 5: Seat Reservation Pending',
    substepNumber: 'Substep 5.1: Offer Follow-up',
    greeting: 'Welcome back, {{name}}.',
    subtitle: 'Your seat is waiting.',
    description: "Your offer is ready, and you’re just one step away from joining Studio. Complete your seat confirmation before the deadline to secure your place in {{cohortName}}.",
    ctaText: 'View Your Offer',
    ctaHref: '/account/status/selected',
    badgeText: 'SEAT RESERVATION ACTIVE',
  },
  enrolled: {
    key: 'enrolled',
    stageNumber: 5,
    stageTitle: 'Stage 5: Enrolment Complete & Cohort Confirmed',
    substepNumber: 'Substep 5.2: Student Onboarded',
    greeting: 'Congratulations, {{name}}!',
    subtitle: 'Your seat at Studio is confirmed.',
    description: "You're officially joining {{cohortName}}! Your selection journey is complete, and your next chapter begins on {{cohortStartDate}}. Get ready to learn, build and grow with Studio.",
    ctaText: 'View Your Onboarding Details',
    ctaHref: '/account/status/selected',
    badgeText: 'SEAT CONFIRMED',
  },
}

import { GLOBAL_VARIABLE_DEFAULTS } from '@/lib/globalVariables'

export interface StepInterpolationVars {
  name?: string
  readCount?: number
  totalCards?: number
  remainingCards?: number
  remainingWord?: string
  step?: number
  cohortName?: string
  cohortDates?: string
  cohortStartDate?: string
  deadlineDate?: string
  credits?: string
  assessmentCredit?: string
  maxCredits?: string
  scholarship?: string
  scholarshipAmount?: string
  finalFee?: string
  netFee?: string
  launchOfferFee?: string
  standardFee?: string
  depositAmount?: string
  [key: string]: any
}

export function interpolateStepCopy(
  template: string,
  vars: StepInterpolationVars
): string {
  if (!template) return ''
  let res = template

  // 1. Direct explicit candidate journey replacements (Strictly {{var}} double-bracket syntax)
  if (vars.name) {
    res = res.replace(/\{\{name\}\}/gi, vars.name)
    res = res.replace(/\{\{first_name\}\}/gi, vars.name)
    res = res.replace(/\{\{firstName\}\}/gi, vars.name)
  }
  if (vars.readCount !== undefined) res = res.replace(/\{\{readCount\}\}/gi, String(vars.readCount))
  if (vars.totalCards !== undefined) res = res.replace(/\{\{totalCards\}\}/gi, String(vars.totalCards))
  if (vars.remainingCards !== undefined) res = res.replace(/\{\{remainingCards\}\}/gi, String(vars.remainingCards))
  if (vars.remainingWord) res = res.replace(/\{\{remainingWord\}\}/gi, vars.remainingWord)
  if (vars.step !== undefined) res = res.replace(/\{\{step\}\}/gi, String(vars.step))
  if (vars.cohortName) res = res.replace(/\{\{cohortName\}\}/gi, vars.cohortName)
  if (vars.cohortDates) res = res.replace(/\{\{cohortDates\}\}/gi, vars.cohortDates)
  if (vars.cohortStartDate) res = res.replace(/\{\{cohortStartDate\}\}/gi, vars.cohortStartDate)
  if (vars.deadlineDate) res = res.replace(/\{\{deadlineDate\}\}/gi, vars.deadlineDate)

  // Credits & Finance
  const creditsVal = vars.credits || '₹2,000'
  res = res.replace(/\{\{credits\}\}/gi, creditsVal)
  res = res.replace(/\{\{assessmentCredit\}\}/gi, vars.assessmentCredit || '₹4,000')
  res = res.replace(/\{\{maxCredits\}\}/gi, vars.maxCredits || '₹10,000')

  // Scholarship
  const scholarshipVal =
    vars.scholarship ||
    (vars.scholarshipAmount && vars.scholarshipAmount !== '0'
      ? `₹${Number(vars.scholarshipAmount).toLocaleString('en-IN')}`
      : '₹0')
  res = res.replace(/\{\{scholarship\}\}/gi, scholarshipVal)
  res = res.replace(/\{\{scholarshipAmount\}\}/gi, scholarshipVal)
  res = res.replace(/\{\{scholarship_amount\}\}/gi, scholarshipVal)

  // Fees
  if (vars.finalFee || vars.netFee) {
    const feeVal = vars.finalFee || vars.netFee || '₹1,30,000'
    res = res.replace(/\{\{finalFee\}\}/gi, feeVal)
    res = res.replace(/\{\{final_fee\}\}/gi, feeVal)
    res = res.replace(/\{\{netFee\}\}/gi, feeVal)
    res = res.replace(/\{\{net_fee\}\}/gi, feeVal)
  }
  if (vars.launchOfferFee) {
    res = res.replace(/\{\{launchOfferFee\}\}/gi, vars.launchOfferFee)
    res = res.replace(/\{\{launch_offer_fee\}\}/gi, vars.launchOfferFee)
  }
  if (vars.standardFee) {
    res = res.replace(/\{\{standardFee\}\}/gi, vars.standardFee)
    res = res.replace(/\{\{standard_fee\}\}/gi, vars.standardFee)
  }
  if (vars.depositAmount) {
    res = res.replace(/\{\{depositAmount\}\}/gi, vars.depositAmount)
    res = res.replace(/\{\{deposit_amount\}\}/gi, vars.depositAmount)
  }

  // 2. Global variable fallbacks (Strictly {{key}} double-bracket syntax)
  if (typeof GLOBAL_VARIABLE_DEFAULTS === 'object' && GLOBAL_VARIABLE_DEFAULTS !== null) {
    for (const [key, val] of Object.entries(GLOBAL_VARIABLE_DEFAULTS)) {
      if (typeof val === 'string') {
        const doubleRegex = new RegExp(`\\{\\{${key}\\}\\}`, 'gi')
        res = res.replace(doubleRegex, val)
      }
    }
  }

  return res
}
