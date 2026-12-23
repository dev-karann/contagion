import React from 'react'
import type { CaseStudy } from '@/db/schema'

export interface CustomCaseStudyProps {
  caseStudy: CaseStudy
}

/**
 * Registry of bespoke TSX case study components.
 * When a case study has renderMode === 'custom_component', its `componentKey`
 * is looked up here.
 *
 * Example:
 * import AcmeCaseStudy from './custom/AcmeCaseStudy'
 * export const CUSTOM_CASE_STUDY_COMPONENTS = {
 *   'acme-rebrand': AcmeCaseStudy,
 * }
 */
export const CUSTOM_CASE_STUDY_COMPONENTS: Record<
  string,
  React.ComponentType<CustomCaseStudyProps>
> = {}
