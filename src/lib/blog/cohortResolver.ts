import type { StudioCohortWidget } from '@/components/blog/BlogRightSidebar'

export interface SidebarCohortOverride {
  studio?: string
  title?: string
  details?: string
  ctaText?: string
  ctaHref?: string
  hide?: boolean
}

/**
 * Converts live admissions/cohort query result into standard StudioCohortWidget
 */
export function formatActiveCohortToWidget(activeCohort?: any): StudioCohortWidget {
  if (!activeCohort) {
    return {
      studio: 'SHIVAJINAGAR STUDIO',
      title: 'Cohort 1 · 18 Jan 2027',
      details: '12 seats · apply by 11 Jan 2027',
      ctaText: 'See the programme',
      ctaHref: '/ai-programme',
    }
  }

  const rawName = activeCohort.name || 'Cohort 1'
  // Clean up e.g. "Cohort 1 (Winter 2027)" -> "Cohort 1"
  const shortName = rawName.includes('(') ? rawName.split('(')[0].trim() : rawName
  const startDate = activeCohort.startDateLabel || '18 Jan 2027'
  const deadline = activeCohort.deadlineLabel || '11 Jan 2027'
  const seats = activeCohort.seatCapacity ?? 12

  return {
    studio: 'SHIVAJINAGAR STUDIO',
    title: `${shortName} · ${startDate}`,
    details: `${seats} seats · apply by ${deadline}`,
    ctaText: 'See the programme',
    ctaHref: '/ai-programme',
  }
}

/**
 * Resolves the final sidebar cohort widget by applying article-level static overrides
 * on top of the dynamic upcoming cohort data. Returns null if hidden.
 */
export function resolveSidebarCohort(
  upcomingCohortWidget: StudioCohortWidget,
  override?: SidebarCohortOverride | null
): StudioCohortWidget | null {
  if (override?.hide) {
    return null
  }
  if (!override) {
    return upcomingCohortWidget
  }

  return {
    studio: override.studio?.trim() || upcomingCohortWidget.studio || 'SHIVAJINAGAR STUDIO',
    title: override.title?.trim() || upcomingCohortWidget.title || 'Cohort 1 · 18 Jan 2027',
    details: override.details?.trim() || upcomingCohortWidget.details || '12 seats · apply by 11 Jan 2027',
    ctaText: override.ctaText?.trim() || upcomingCohortWidget.ctaText || 'See the programme',
    ctaHref: override.ctaHref?.trim() || upcomingCohortWidget.ctaHref || '/ai-programme',
  }
}
