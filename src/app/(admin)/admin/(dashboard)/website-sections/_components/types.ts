export type WebsiteSectionsTab = 'logos' | 'testimonials' | 'photos'

export interface LogoItemData {
  id: string
  name: string
  src: string
  row: 1 | 2
  order: number
  isActive: boolean
  url?: string
}

export interface ReviewItemData {
  id: string
  author: string
  role: string
  source?: string
  quote: string
  avatar: string
  isFeatured?: boolean
  order: number
  isActive: boolean
}

export interface StudioPhotoItemData {
  id: string
  title: string
  alt: string
  src: string
  row: 1 | 2
  order: number
  isActive: boolean
}

export interface SectionConfigData {
  googleReviewsUrl?: string
  googleReviewsText?: string
  googleReviewsCountText?: string
  moreReviewsUrl?: string
  ctaText?: string
  ctaUrl?: string
  [key: string]: any
}
