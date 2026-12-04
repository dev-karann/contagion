import { type AiGatewaySetting, type BlogCategory, type ContentBlock } from '@/db/schema'

export interface BlogEngineClientProps {
  settings: AiGatewaySetting
  categories: BlogCategory[]
  contentBlocks: ContentBlock[]
}
