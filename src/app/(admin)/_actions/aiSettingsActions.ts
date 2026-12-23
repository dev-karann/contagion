'use server'

import { db } from '@/db'
import { aiGatewaySettings, type AiGatewaySetting } from '@/db/schema'
import { eq } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { DEFAULT_AI_EDITORIAL_PROMPT } from '@/db/aiGatewayMigration'
import { ensureDatabaseSchema } from '@/db/autoMigrate'
import { requireAdminSession } from '@/lib/adminAuth'

export async function getAiGatewaySettings(): Promise<{ success: boolean; data: AiGatewaySetting; error?: string }> {
  try {
    await requireAdminSession()
    await ensureDatabaseSchema()
    const [existing] = await db.select().from(aiGatewaySettings).limit(1)
    if (existing) {
      return { success: true, data: existing }
    }

    // Insert default singleton row if missing
    const [inserted] = await db
      .insert(aiGatewaySettings)
      .values({
        systemEditorialPrompt: DEFAULT_AI_EDITORIAL_PROMPT,
      })
      .returning()

    return { success: true, data: inserted }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err)
    return {
      success: false,
      error: msg,
      data: {
        id: 1,
        allowBlogCreation: true,
        allowBlogUpdates: true,
        allowBlogPublishing: false,
        allowBlogScheduling: true,
        allowBlogDeletion: false,
        allowMediaUploads: true,
        allowComponentCreation: true,
        allowComponentUpdates: true,
        allowComponentDeletion: false,
        allowCategoryManagement: true,
        allowCategoryDeletion: false,
        allowAutonomousSeo: false,
        allowCommentModeration: false,
        allowedCategorySlugs: [],
        defaultAuthorName: 'Juily Gite',
        defaultAuthorRole: 'Faculty & Design Lead',
        systemEditorialPrompt: DEFAULT_AI_EDITORIAL_PROMPT,
        createdAt: new Date(),
        updatedAt: new Date(),
        deletedAt: null,
      },
    }
  }
}

export async function updateAiGatewayMasterToggles(
  toggles: {
    allowBlogCreation?: boolean
    allowBlogUpdates?: boolean
    allowBlogPublishing?: boolean
    allowBlogScheduling?: boolean
    allowBlogDeletion?: boolean
    allowMediaUploads?: boolean
    allowComponentCreation?: boolean
    allowComponentUpdates?: boolean
    allowComponentDeletion?: boolean
    allowCategoryManagement?: boolean
    allowCategoryDeletion?: boolean
    allowAutonomousSeo?: boolean
    allowCommentModeration?: boolean
  }
) {
  try {
    await requireAdminSession()
    const current = await getAiGatewaySettings()
    await db
      .update(aiGatewaySettings)
      .set({
        ...toggles,
        updatedAt: new Date(),
      })
      .where(eq(aiGatewaySettings.id, current.data.id))

    try {
      revalidatePath('/admin/ai/gateway')
      revalidatePath('/admin/ai/blog-engine')
    } catch {}

    return { success: true }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err)
    return { success: false, error: msg }
  }
}

export async function updateAiEditorialPrompt(prompt: string) {
  try {
    await requireAdminSession()
    const current = await getAiGatewaySettings()
    await db
      .update(aiGatewaySettings)
      .set({
        systemEditorialPrompt: prompt,
        updatedAt: new Date(),
      })
      .where(eq(aiGatewaySettings.id, current.data.id))

    try {
      revalidatePath('/admin/ai/blog-engine')
    } catch {}
    return { success: true }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err)
    return { success: false, error: msg }
  }
}

export async function updateAllowedCategories(slugs: string[]) {
  try {
    await requireAdminSession()
    const current = await getAiGatewaySettings()
    await db
      .update(aiGatewaySettings)
      .set({
        allowedCategorySlugs: slugs,
        updatedAt: new Date(),
      })
      .where(eq(aiGatewaySettings.id, current.data.id))

    try {
      revalidatePath('/admin/ai/blog-engine')
      revalidatePath('/admin/ai/gateway')
    } catch {}
    return { success: true }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err)
    return { success: false, error: msg }
  }
}

export async function updateDefaultAuthor(name: string, role: string) {
  try {
    await requireAdminSession()
    const current = await getAiGatewaySettings()
    await db
      .update(aiGatewaySettings)
      .set({
        defaultAuthorName: name.trim(),
        defaultAuthorRole: role.trim(),
        updatedAt: new Date(),
      })
      .where(eq(aiGatewaySettings.id, current.data.id))

    try {
      revalidatePath('/admin/ai/blog-engine')
    } catch {}
    return { success: true }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err)
    return { success: false, error: msg }
  }
}
