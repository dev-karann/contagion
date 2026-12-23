import { type AiGatewaySetting, type BlogCategory, type ContentBlock } from '@/db/schema'
import type { BlogVariableDefinition } from '@/lib/blog/blogVariables'

export interface BlogEngineAuthorSummary {
  id: number
  name: string
  jobTitle?: string | null
  role?: string | null
}

export interface BlogEngineClientProps {
  settings: AiGatewaySetting
  categories: BlogCategory[]
  contentBlocks: ContentBlock[]
  authors?: BlogEngineAuthorSummary[]
  editorialVariables?: BlogVariableDefinition[]
}
