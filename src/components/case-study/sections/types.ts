export type SectionFieldType =
  | 'text'
  | 'textarea'
  | 'select'
  | 'switch'
  | 'number'
  | 'image'
  | 'video'
  | 'string_list'
  | 'string_rows'
  | 'repeater'
  | 'reusable_block_slug'
  | 'code_html'

export interface SectionFieldOption {
  label: string
  value: string
}

export interface SectionFieldSchema {
  name: string
  label: string
  type: SectionFieldType
  placeholder?: string
  helperText?: string
  required?: boolean
  options?: SectionFieldOption[]
  itemLabel?: string
  fields?: SectionFieldSchema[]
}

export type SectionCategoryGroup = 'core' | 'shared' | 'custom'

export interface CaseStudySectionBlueprint {
  type: string
  name: string
  description: string
  category: SectionCategoryGroup
  icon: string
  fields: SectionFieldSchema[]
  defaultData: Record<string, unknown>
}

export interface CaseStudyStarterPreset {
  id: string
  name: string
  description: string
  sectionTypes: string[]
}
