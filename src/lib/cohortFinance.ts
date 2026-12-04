/**
 * Studio Incubator — Unified Cohort & Finance Facts Provider
 *
 * Single authoritative source of truth for all cohort pricing, dates, milestone
 * credit rules, instalment formulas, and tuition calculations across:
 * - Public marketing pages (fees, curriculum, landing page, book a session)
 * - Gated candidate portal (/account, /account/fees, /account/credits, /account/status/*)
 * - Admissions management (student pipeline table, dossier evaluation control room)
 * - Server actions (lead creation, student registration, journey triggers, email dispatches)
 *
 * Core Business Rules:
 * 1. Standard full fee is ₹1,50,000.
 * 2. Launch offer baseline is ₹1,30,000.
 * 3. ALL milestone credit deductions (up to ₹10,000) and merit scholarships (up to ₹20,000)
 *    apply strictly against the ₹1,30,000 Launch Offer, down to the ₹1,00,000 floor.
 * 4. Fresh account creation awards +₹2,000 credits immediately.
 *    - Base initial tuition: ₹1,28,000 (₹1,30,000 - ₹2,000).
 *    - With optional AI-first UI/UX crash course addon (+₹20,000): ₹1,48,000.
 *    - NEVER ₹1,68,000.
 * 5. Lowest possible tuition achievable:
 *    - Without addon: ₹1,00,000 (₹1,30,000 - ₹10,000 credits - ₹20,000 scholarship).
 *    - With addon: ₹1,20,000 (₹1,00,000 + ₹20,000 addon).
 *    - NEVER ₹1,50,000.
 * 6. Instalments plan:
 *    - ₹10,000 seat booking deposit + 4 × ₹30,000 post-dated cheques at the ₹1,30,000 launch fee.
 */

export interface CohortFinanceConfig {
  name: string
  shortName: string
  termLabel: string
  startDateLabel: string
  deadlineLabel: string
  balanceDueDate: string
  seatCapacity: number
  duration: string
  hours: string
  weeklySchedule: string
  studioLocation: string
  deskPhone: string
  supportEmail: string

  // Fees
  standardFee: number
  launchOfferFee: number
  depositAmount: number
  uiuxAddonFee: number
  netFeeFloor: number

  // Milestone credits
  signupCredit: number
  assessmentCredit: number
  readinessSessionCredit: number
  socialSharePlatformCredit: number
  maxSocialShareCredit: number
  maxMilestoneCredits: number

  // Scholarships
  scholarshipHigher: number
  scholarshipModerate: number
  scholarshipBasic: number

  // Instalments
  instalmentCount: number
  instalmentAmount: number
}

export const COHORT_FINANCE_DEFAULTS: CohortFinanceConfig = {
  name: 'Cohort 1 (Winter 2027)',
  shortName: 'Cohort 1',
  termLabel: '18 Jan 2027 – 16 Apr 2027',
  startDateLabel: '18 Jan 2027',
  deadlineLabel: '11 Jan 2027',
  balanceDueDate: '14 Jan 2027',
  seatCapacity: 12,
  duration: '12 weeks',
  hours: '320 hours',
  weeklySchedule: 'Mon, Tue, Wed & Fri, 9 am to 1 pm',
  studioLocation: 'Ghole Road, Shivajinagar, Pune',
  deskPhone: '+91 96894 27915',
  supportEmail: 'hello@studioincubator.com',

  // Tuition Fees
  standardFee: 150000,
  launchOfferFee: 130000,
  depositAmount: 10000,
  uiuxAddonFee: 20000,
  netFeeFloor: 100000,

  // Milestone Credits
  signupCredit: 2000,
  assessmentCredit: 4000,
  readinessSessionCredit: 2000,
  socialSharePlatformCredit: 500,
  maxSocialShareCredit: 2000,
  maxMilestoneCredits: 10000,

  // Merit Scholarship Bands
  scholarshipHigher: 20000,
  scholarshipModerate: 10000,
  scholarshipBasic: 0,

  // 4x Post-dated Cheque Instalments: (₹1,30,000 - ₹10,000) / 4 = ₹30,000
  instalmentCount: 4,
  instalmentAmount: 30000,
}

/**
 * Computes initial tuition upon candidate registration.
 * Default: ₹1,28,000 (₹1,30,000 launch offer - ₹2,000 signup credit).
 * With UI/UX addon: ₹1,48,000 (₹1,28,000 + ₹20,000).
 */
export function computeInitialStudentFee(params?: {
  launchOfferFee?: number
  signupCredit?: number
  hasUiuxAddon?: boolean
  uiuxAddonFee?: number
}): number {
  const launchOffer = params?.launchOfferFee ?? COHORT_FINANCE_DEFAULTS.launchOfferFee
  const signupCredit = params?.signupCredit ?? COHORT_FINANCE_DEFAULTS.signupCredit
  const hasAddon = Boolean(params?.hasUiuxAddon)
  const addonFee = params?.uiuxAddonFee ?? COHORT_FINANCE_DEFAULTS.uiuxAddonFee

  const base = Math.max(0, launchOffer - signupCredit)
  return base + (hasAddon ? addonFee : 0)
}

/**
 * Computes dynamic net payable tuition fee.
 * Deducts milestone credits and scholarship from the launch offer baseline (capped at netFeeFloor).
 * Adds UI/UX addon if selected.
 */
export function computeNetPayableFee(params: {
  launchOfferFee?: number
  credits?: number
  scholarshipAmount?: number
  additionalDiscount?: number
  hasUiuxAddon?: boolean
  uiuxAddonFee?: number
  netFeeFloor?: number
}): number {
  const launchOffer = params.launchOfferFee ?? COHORT_FINANCE_DEFAULTS.launchOfferFee
  const credits = params.credits ?? COHORT_FINANCE_DEFAULTS.signupCredit
  const scholarship = params.scholarshipAmount ?? 0
  const discount = params.additionalDiscount ?? 0
  const floor = params.netFeeFloor ?? COHORT_FINANCE_DEFAULTS.netFeeFloor
  const hasAddon = Boolean(params.hasUiuxAddon)
  const addonFee = params.uiuxAddonFee ?? COHORT_FINANCE_DEFAULTS.uiuxAddonFee

  const discounted = Math.max(floor, launchOffer - credits - scholarship - discount)
  return discounted + (hasAddon ? addonFee : 0)
}

/**
 * Computes the lowest possible tuition fee achievable by a candidate
 * through maximum milestone credits (₹10,000) and higher readiness scholarship (₹20,000).
 * - Without addon: ₹1,00,000
 * - With addon: ₹1,20,000
 */
export function computeLowestPossibleFee(params?: {
  launchOfferFee?: number
  maxCredits?: number
  maxScholarship?: number
  hasUiuxAddon?: boolean
  uiuxAddonFee?: number
  netFeeFloor?: number
}): number {
  const launchOffer = params?.launchOfferFee ?? COHORT_FINANCE_DEFAULTS.launchOfferFee
  const maxCredits = params?.maxCredits ?? COHORT_FINANCE_DEFAULTS.maxMilestoneCredits
  const maxScholarship = params?.maxScholarship ?? COHORT_FINANCE_DEFAULTS.scholarshipHigher
  const floor = params?.netFeeFloor ?? COHORT_FINANCE_DEFAULTS.netFeeFloor
  const hasAddon = Boolean(params?.hasUiuxAddon)
  const addonFee = params?.uiuxAddonFee ?? COHORT_FINANCE_DEFAULTS.uiuxAddonFee

  const minFloor = Math.max(floor, launchOffer - maxCredits - maxScholarship)
  return minFloor + (hasAddon ? addonFee : 0)
}

/**
 * Computes equal instalment breakdown for the 4-part payment plan.
 */
export function computeInstalmentBreakdown(params?: {
  launchOfferFee?: number
  depositAmount?: number
  instalmentCount?: number
  hasUiuxAddon?: boolean
  uiuxAddonFee?: number
  applyCreditsToEmi?: boolean
  applyScholarshipToEmi?: boolean
  credits?: number
  scholarshipAmount?: number
}): {
  deposit: number
  instalmentCount: number
  instalmentAmount: number
  totalFee: number
  balanceToSplit: number
  creditsDeducted: number
  scholarshipDeducted: number
} {
  const launchOffer = params?.launchOfferFee ?? COHORT_FINANCE_DEFAULTS.launchOfferFee
  const deposit = params?.depositAmount ?? COHORT_FINANCE_DEFAULTS.depositAmount
  const count = params?.instalmentCount ?? COHORT_FINANCE_DEFAULTS.instalmentCount
  const hasAddon = Boolean(params?.hasUiuxAddon)
  const addonFee = params?.uiuxAddonFee ?? COHORT_FINANCE_DEFAULTS.uiuxAddonFee
  const totalBase = launchOffer + (hasAddon ? addonFee : 0)

  const creditsDeducted = params?.applyCreditsToEmi ? (params.credits ?? 0) : 0
  const scholarshipDeducted = params?.applyScholarshipToEmi ? (params.scholarshipAmount ?? 0) : 0
  const totalDeductions = creditsDeducted + scholarshipDeducted

  let emiTotal = totalBase
  if (totalDeductions > 0) {
    emiTotal = Math.max(COHORT_FINANCE_DEFAULTS.netFeeFloor + (hasAddon ? addonFee : 0), totalBase - totalDeductions)
  }

  const balanceToSplit = Math.max(0, emiTotal - deposit)
  const instalmentAmount = Math.max(0, Math.round(balanceToSplit / count))

  return {
    deposit,
    instalmentCount: count,
    instalmentAmount,
    totalFee: emiTotal,
    balanceToSplit,
    creditsDeducted,
    scholarshipDeducted,
  }
}

/**
 * Converts a person's name or string into clean Title Case (e.g. "krishna paralkar" -> "Krishna Paralkar")
 */
export function toTitleCase(input?: string | null): string {
  if (!input) return ''
  return input
    .trim()
    .split(/\s+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ')
}
