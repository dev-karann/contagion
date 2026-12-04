import { CookieConsentSetting, CookieCategory } from '@/db/schema'

export type CookieLayoutPosition =
  | 'bottom_left'
  | 'bottom_right'
  | 'top_left'
  | 'top_right'
  | 'top_banner'
  | 'bottom_banner'

export type CookieThemeMode = 'midnight' | 'ink' | 'canvas' | 'custom'

export type CookieBannerMode = 'simple' | 'granular'

export type CookieAdminTab = 'general' | 'appearance' | 'content' | 'categories' | 'advanced'

export interface BannerModeOption {
  value: CookieBannerMode
  label: string
  badge: string
  description: string
  points: string[]
}

export const BANNER_MODE_OPTIONS: BannerModeOption[] = [
  {
    value: 'simple',
    label: 'Simple Notice (Single Continue)',
    badge: 'Recommended / Default',
    description: 'Clean welcome card with a single full-width Continue button and policy link. Zero category clutter, 1-click acceptance.',
    points: [
      'Single prominent "Continue →" action',
      'No category checkboxes or confusing jargon',
      'Bundles all cookies on continue (98%+ conversion)',
    ],
  },
  {
    value: 'granular',
    label: 'Granular Preferences (GDPR Mode)',
    badge: 'Full GDPR Compliance',
    description: 'Multi-option banner with customizable category drawer, Essential Only button, and granular visitor permissions.',
    points: [
      'Collapsible category permissions drawer',
      'Strictly Necessary locked, others toggleable',
      'Includes "Essential Only" and "Customize" buttons',
    ],
  },
]

export interface PositionOption {
  value: CookieLayoutPosition
  label: string
  description: string
  isBanner: boolean
}

export const POSITION_OPTIONS: PositionOption[] = [
  {
    value: 'bottom_right',
    label: 'Bottom Right',
    description: 'Floating card anchored to bottom right. Most popular and non-intrusive.',
    isBanner: false,
  },
  {
    value: 'bottom_left',
    label: 'Bottom Left',
    description: 'Floating card anchored to bottom left. Ideal if bottom-right has chat widgets.',
    isBanner: false,
  },
  {
    value: 'top_right',
    label: 'Top Right',
    description: 'Floating card anchored below top header right.',
    isBanner: false,
  },
  {
    value: 'top_left',
    label: 'Top Left',
    description: 'Floating card anchored below top header left.',
    isBanner: false,
  },
  {
    value: 'bottom_banner',
    label: 'Bottom Full Banner',
    description: 'Full-width docked bar spanning bottom edge.',
    isBanner: true,
  },
  {
    value: 'top_banner',
    label: 'Top Full Banner',
    description: 'Full-width docked bar spanning top edge above navbar.',
    isBanner: true,
  },
]

export const THEME_OPTIONS = [
  {
    value: 'midnight',
    label: 'Midnight Navy',
    description: 'Rich dark background with yellow accent button. Matches footer style.',
    badgeClass: 'bg-[#081330] text-white border border-[#1a284e]',
  },
  {
    value: 'ink',
    label: 'Deep Ink',
    description: 'Crisp high-contrast dark ink surface with crisp yellow borders.',
    badgeClass: 'bg-[#132855] text-white border border-blue-900',
  },
  {
    value: 'canvas',
    label: 'Light Canvas',
    description: 'Clean bright white surface with neutral lines and ink text.',
    badgeClass: 'bg-white text-[#132855] border border-[var(--line-2)]',
  },
  {
    value: 'custom',
    label: 'Custom Palette',
    description: 'Full color freedom: set custom background, text, borders, and buttons.',
    badgeClass: 'bg-gradient-to-r from-purple-900 to-indigo-900 text-amber-300 border border-purple-500/40',
  },
]

export const CARD_PADDING_OPTIONS = [
  {
    value: 'compact',
    label: 'Compact',
    description: '16px padding (p-4). Tighter footprint.',
    className: 'p-4',
  },
  {
    value: 'comfortable',
    label: 'Comfortable',
    description: '20px to 24px padding (p-5 sm:p-6). Standard.',
    className: 'p-5 sm:p-6',
  },
  {
    value: 'spacious',
    label: 'Spacious',
    description: '24px to 28px padding (p-6 sm:p-7). Premium air.',
    className: 'p-6 sm:p-7',
  },
]

export const BUTTON_STYLE_OPTIONS = [
  {
    value: 'rounded',
    label: 'Modern Rounded',
    description: 'Clean 12px rounded corner rectangles with subtle bevel.',
  },
  {
    value: 'pill',
    label: 'Full Pill',
    description: 'Smooth capsule pills with optical center alignment.',
  },
  {
    value: 'minimal',
    label: 'Compact Minimal',
    description: 'Compact 8px border-radius with tighter padding.',
  },
]

export const ACCENT_COLOR_OPTIONS = [
  {
    value: 'yellow',
    label: 'Electric Yellow',
    description: 'Primary Studio Incubator brand yellow (#fffc6a) with deep ink text.',
    previewClass: 'bg-[var(--yellow,#fffc6a)] text-[#132855]',
  },
  {
    value: 'ink',
    label: 'Deep Ink',
    description: 'Deep navy primary CTA with crisp white text and single yellow border.',
    previewClass: 'bg-[#132855] text-white border border-[var(--yellow)]',
  },
  {
    value: 'blue',
    label: 'Royal Blue',
    description: 'Vibrant indigo blue CTA (#3b49df) with crisp white text. Matches simple card style.',
    previewClass: 'bg-[#3b49df] text-white',
  },
  {
    value: 'white',
    label: 'Clean White',
    description: 'High-contrast white button with dark ink typography.',
    previewClass: 'bg-white text-[#132855] border border-slate-300',
  },
]

export const ICON_TYPE_OPTIONS = [
  {
    value: 'cookie',
    label: 'Cookie Icon',
    description: 'Classic bite-mark cookie glyph with glowing halo.',
  },
  {
    value: 'shield',
    label: 'Privacy Shield',
    description: 'Security & compliance shield marker.',
  },
  {
    value: 'none',
    label: 'None (Text Only)',
    description: 'Streamlined headline without icon badge.',
  },
]

export const REOPEN_BADGE_STYLE_OPTIONS = [
  {
    value: 'pill',
    label: 'Pill with Text',
    description: 'Capsule badge with icon and "Cookie Settings" label.',
  },
  {
    value: 'icon_only',
    label: 'Circular Icon Button',
    description: 'Discreet round floating button showing only the glowing icon.',
  },
]

export type { CookieConsentSetting, CookieCategory }
