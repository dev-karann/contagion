import type { CaseStudySectionInstance } from '@/db/schema'
import type { CaseStudyStarterPreset } from './types'
import { getSectionBlueprint } from './catalog'

export const CASE_STUDY_PRESETS: CaseStudyStarterPreset[] = [
  {
    id: 'full-starter',
    name: 'Full Case Study Starter',
    description:
      'Hero, Project Meta Strip, Narrative Challenge, Split Feature, Media Gallery, Metrics, Quote & Deliverables.',
    sectionTypes: [
      'hero_banner',
      'project_meta_strip',
      'narrative_prose',
      'split_feature',
      'media_gallery',
      'metrics_grid',
      'quote_callout',
      'deliverables_tags',
    ],
  },
  {
    id: 'visual-showcase',
    name: 'Visual Showcase Starter',
    description:
      'Hero, Project Meta Strip, Full-Bleed Media, Lightbox Gallery & Split Feature.',
    sectionTypes: [
      'hero_banner',
      'project_meta_strip',
      'full_media',
      'media_gallery',
      'split_feature',
    ],
  },
  {
    id: 'blank-canvas',
    name: 'Blank Canvas',
    description: 'Starts with a single Hero Banner so you can compose every section from scratch.',
    sectionTypes: ['hero_banner'],
  },
]

export function createSectionInstance(
  type: string,
  overrides?: Record<string, unknown>
): CaseStudySectionInstance {
  const blueprint = getSectionBlueprint(type)
  const id = `sec-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
  const baseData = blueprint ? JSON.parse(JSON.stringify(blueprint.defaultData)) : {}
  return {
    id,
    type,
    adminLabel: blueprint?.name || type,
    isVisible: true,
    data: {
      ...baseData,
      ...(overrides || {}),
    },
  }
}

export function instantiatePresetSections(
  presetId: string,
  context?: { title?: string; clientName?: string }
): CaseStudySectionInstance[] {
  const preset =
    CASE_STUDY_PRESETS.find((p) => p.id === presetId) || CASE_STUDY_PRESETS[0]

  return preset.sectionTypes.map((type) => {
    if (type === 'hero_banner' && context?.title) {
      return createSectionInstance(type, {
        eyebrow: context.clientName ? `CASE STUDY · ${context.clientName}` : 'CASE STUDY',
        title: context.title.toUpperCase(),
      })
    }
    return createSectionInstance(type)
  })
}
