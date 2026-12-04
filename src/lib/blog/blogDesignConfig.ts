/**
 * Studio Incubator — Blog Design System & Typography Engine Tokens
 * Controls global typography, scale, body line height, reading width, and media styling.
 */

export interface BlogDesignSystemConfig {
  // 1. Article Headline (H1)
  h1Size: string
  h1Weight: string
  h1Tracking: string

  // 2. Section Headings (H2)
  h2Size: string
  h2Weight: string
  h2Spacing: string

  // 3. Subheadings (H3)
  h3Size: string
  h3Weight: string

  // 4. Body Prose
  bodySize: string
  bodyLineHeight: string
  bodyColor: string
  proseMaxWidth: string
  paragraphSpacing: string

  // 5. Media & Highlights
  imageRadius: string
  imageShadow: string
  quoteBorderColor: string
  bulletDotColor: string
}

export const DEFAULT_BLOG_DESIGN_CONFIG: BlogDesignSystemConfig = {
  // H1
  h1Size: 'text-[clamp(30px,4vw,48px)]',
  h1Weight: 'font-bold',
  h1Tracking: 'tracking-tight',

  // H2
  h2Size: 'text-[clamp(24px,2.4vw,32px)]',
  h2Weight: 'font-bold',
  h2Spacing: 'pt-4 pb-1',

  // H3
  h3Size: 'text-[clamp(19px,1.8vw,23px)]',
  h3Weight: 'font-bold',

  // Body Prose
  bodySize: 'text-[16px] sm:text-[17.5px]',
  bodyLineHeight: 'leading-[1.75]',
  bodyColor: 'text-fg-2',
  proseMaxWidth: 'max-w-3xl',
  paragraphSpacing: 'space-y-4',

  // Media
  imageRadius: 'rounded-2xl',
  imageShadow: 'shadow-xs',
  quoteBorderColor: 'border-yellow',
  bulletDotColor: 'bg-ink',
}

export interface DesignPreset {
  id: string
  name: string
  description: string
  config: Partial<BlogDesignSystemConfig>
}

export const BLOG_DESIGN_PRESETS: DesignPreset[] = [
  {
    id: 'studio',
    name: 'Studio Default',
    description: 'Balanced modern tech & design aesthetic with Manrope and clamp typography.',
    config: {
      ...DEFAULT_BLOG_DESIGN_CONFIG,
    },
  },
  {
    id: 'editorial',
    name: 'Longform Editorial',
    description: 'Relaxed reading comfort with 18.5px body text, 1.85 line height, and spacious headings.',
    config: {
      h1Size: 'text-[clamp(32px,4.5vw,52px)]',
      h1Weight: 'font-bold',
      h2Size: 'text-[clamp(26px,2.6vw,36px)]',
      h2Weight: 'font-bold',
      h2Spacing: 'pt-6 pb-2',
      bodySize: 'text-[17.5px] sm:text-[18.5px]',
      bodyLineHeight: 'leading-[1.85]',
      bodyColor: 'text-fg-2',
      proseMaxWidth: 'max-w-3xl',
      paragraphSpacing: 'space-y-5',
      imageRadius: 'rounded-3xl',
      imageShadow: 'shadow-sm',
    },
  },
  {
    id: 'technical',
    name: 'Tech & Product Spec',
    description: 'Crisp compact layout, 16px body, 1.65 line height, and wider column width.',
    config: {
      h1Size: 'text-[clamp(28px,3.2vw,40px)]',
      h1Weight: 'font-extrabold',
      h2Size: 'text-[clamp(22px,2vw,28px)]',
      h2Weight: 'font-bold',
      h2Spacing: 'pt-3 pb-1',
      bodySize: 'text-[15px] sm:text-[16px]',
      bodyLineHeight: 'leading-[1.65]',
      bodyColor: 'text-slate-800',
      proseMaxWidth: 'max-w-4xl',
      paragraphSpacing: 'space-y-3.5',
      imageRadius: 'rounded-xl',
      imageShadow: 'shadow-none',
    },
  },
  {
    id: 'bold-contrast',
    name: 'High Contrast Bold',
    description: 'Deep ink body text, punchy heavy headings, and vibrant brand yellow accents.',
    config: {
      h1Size: 'text-[clamp(32px,4vw,50px)]',
      h1Weight: 'font-black',
      h2Size: 'text-[clamp(26px,2.6vw,36px)]',
      h2Weight: 'font-extrabold',
      h2Spacing: 'pt-5 pb-1.5',
      bodySize: 'text-[16.5px] sm:text-[18px]',
      bodyLineHeight: 'leading-[1.75]',
      bodyColor: 'text-ink',
      proseMaxWidth: 'max-w-3xl',
      paragraphSpacing: 'space-y-4',
      imageRadius: 'rounded-2xl',
      imageShadow: 'shadow-md',
      quoteBorderColor: 'border-yellow',
      bulletDotColor: 'bg-yellow',
    },
  },
]
