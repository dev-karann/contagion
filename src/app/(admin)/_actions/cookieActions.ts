'use server'

import { db } from '@/db'
import {
  cookieConsentSettings,
  type CookieConsentSetting,
  type NewCookieConsentSetting,
  type CookieCategory,
} from '@/db/schema'
import { ensureDatabaseSchema } from '@/db/autoMigrate'
import { DEFAULT_COOKIE_CATEGORIES } from '@/db/cookieMigration'
import { eq } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { requireAdminSession } from '@/lib/adminAuth'

export interface CookieSettingsResult {
  success: boolean
  settings?: CookieConsentSetting
  error?: string
}

const DEFAULT_SETTINGS_FALLBACK: CookieConsentSetting = {
  id: 1,
  isEnabled: true,
  bannerMode: 'simple',
  layoutPosition: 'bottom_right',
  isFloating: true,
  themeMode: 'canvas',
  title: 'Welcome to Studio Incubator!',
  badgeText: 'Privacy First',
  description:
    'We use cookies to ensure you get the best Experience on our website.',
  privacyPolicyUrl: '/privacy',
  privacyPolicyLabel: 'Cookie Policy',
  continueButtonLabel: 'Continue →',
  acceptAllLabel: 'Accept All',
  rejectLabel: 'Essential Only',
  showRejectButton: true,
  customizeLabel: 'Customize',
  saveLabel: 'Save Preferences',
  buttonStyle: 'rounded',
  accentColor: 'yellow',
  iconType: 'cookie',
  showReopenBadge: true,
  badgePosition: 'bottom_left',
  reopenBadgeStyle: 'pill',
  customBgColor: null,
  customTextColor: null,
  customSubtextColor: null,
  customLinkColor: null,
  customBtnBg: null,
  customBtnText: null,
  customBorderColor: null,
  customIconColor: null,
  customIconBg: null,
  cardPadding: 'comfortable',
  categories: DEFAULT_COOKIE_CATEGORIES as CookieCategory[],
  customCss: '',
  updatedAt: new Date(),
}

/**
 * Retrieve the active cookie consent & privacy manager settings.
 */
export async function getCookieSettingsAction(): Promise<CookieConsentSetting> {
  if (process.env.NEXT_PHASE === 'phase-production-build') {
    return DEFAULT_SETTINGS_FALLBACK
  }

  try {
    await ensureDatabaseSchema()
    const [row] = await db
      .select()
      .from(cookieConsentSettings)
      .where(eq(cookieConsentSettings.id, 1))
      .limit(1)

    if (row) {
      let parsedCategories = row.categories
      if (typeof parsedCategories === 'string') {
        try {
          parsedCategories = JSON.parse(parsedCategories)
        } catch {
          parsedCategories = DEFAULT_COOKIE_CATEGORIES as CookieCategory[]
        }
      }
      return {
        ...row,
        categories: (Array.isArray(parsedCategories) ? parsedCategories : DEFAULT_COOKIE_CATEGORIES) as CookieCategory[],
      }
    }

    // Insert singleton if missing
    const [created] = await db
      .insert(cookieConsentSettings)
      .values({ id: 1 })
      .onConflictDoNothing()
      .returning()

    return created || DEFAULT_SETTINGS_FALLBACK
  } catch (err) {
    console.warn('[getCookieSettingsAction] DB query failed, using fallback:', err)
    return DEFAULT_SETTINGS_FALLBACK
  }
}

/**
 * Update the cookie consent & privacy manager configuration.
 */
export async function updateCookieSettingsAction(
  data: Partial<NewCookieConsentSetting>
): Promise<CookieSettingsResult> {
  try {
    await requireAdminSession()
    await ensureDatabaseSchema()

    // Validate categories array if provided
    let safeCategories = data.categories
    if (safeCategories && Array.isArray(safeCategories)) {
      // Ensure 'necessary' category is always present and required
      const hasNecessary = safeCategories.some((c) => c.id === 'necessary')
      if (!hasNecessary) {
        safeCategories = [DEFAULT_COOKIE_CATEGORIES[0] as CookieCategory, ...safeCategories]
      }
      safeCategories = safeCategories.map((c) =>
        c.id === 'necessary' ? { ...c, isRequired: true, defaultEnabled: true } : c
      )
    }

    const { id: _id, ...rest } = data
    const updateFields: Partial<NewCookieConsentSetting> = {
      ...rest,
      ...(safeCategories !== undefined ? { categories: safeCategories } : {}),
      updatedAt: new Date(),
    }

    const [updated] = await db
      .insert(cookieConsentSettings)
      .values({ id: 1, ...updateFields })
      .onConflictDoUpdate({
        target: cookieConsentSettings.id,
        set: updateFields,
      })
      .returning()

    try {
      revalidatePath('/')
      revalidatePath('/admin/cookies')
    } catch {
      // ignore when called outside request
    }

    return { success: true, settings: updated }
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to update cookie settings'
    console.error('[updateCookieSettingsAction] Error:', err)
    return { success: false, error: msg }
  }
}

/**
 * Reset cookie consent configuration back to factory defaults.
 */
export async function resetCookieSettingsAction(): Promise<CookieSettingsResult> {
  try {
    await requireAdminSession()
    await ensureDatabaseSchema()
    const [reset] = await db
      .update(cookieConsentSettings)
      .set({
        isEnabled: true,
        bannerMode: 'simple',
        layoutPosition: 'bottom_right',
        isFloating: true,
        themeMode: 'canvas',
        title: 'Welcome to Studio Incubator!',
        badgeText: 'Privacy First',
        description:
          'We use cookies to ensure you get the best Experience on our website.',
        privacyPolicyUrl: '/privacy',
        privacyPolicyLabel: 'Cookie Policy',
        continueButtonLabel: 'Continue →',
        acceptAllLabel: 'Accept All',
        rejectLabel: 'Essential Only',
        showRejectButton: true,
        customizeLabel: 'Customize',
        saveLabel: 'Save Preferences',
        buttonStyle: 'rounded',
        accentColor: 'yellow',
        iconType: 'cookie',
        showReopenBadge: true,
        badgePosition: 'bottom_left',
        reopenBadgeStyle: 'pill',
        customBgColor: null,
        customTextColor: null,
        customSubtextColor: null,
        customLinkColor: null,
        customBtnBg: null,
        customBtnText: null,
        customBorderColor: null,
        customIconColor: null,
        customIconBg: null,
        cardPadding: 'comfortable',
        categories: DEFAULT_COOKIE_CATEGORIES as CookieCategory[],
        customCss: '',
        updatedAt: new Date(),
      })
      .where(eq(cookieConsentSettings.id, 1))
      .returning()

    try {
      revalidatePath('/')
      revalidatePath('/admin/cookies')
    } catch {
      // ignore
    }

    return { success: true, settings: reset }
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to reset cookie settings'
    console.error('[resetCookieSettingsAction] Error:', err)
    return { success: false, error: msg }
  }
}
