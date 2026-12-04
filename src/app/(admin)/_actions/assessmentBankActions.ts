'use server'

import { revalidatePath } from 'next/cache'
import { eq, desc, asc, and, ilike, or, isNull } from 'drizzle-orm'
import { db } from '@/db'
import {
  assessmentQuestions,
  videoTopics,
  quizPresets,
  type AssessmentQuestion,
  type VideoTopic,
  type QuizPreset,
} from '@/db/schema'
import { ensureDatabaseSchema } from '@/db/autoMigrate'
import { getAdminSession } from '@/lib/adminAuth'
import { DEFAULT_SELF_CHECK_QUESTIONS } from '../admin/(dashboard)/quizzes/_components/types'

// ==========================================
// 1. QUESTION BANK ACTIONS
// ==========================================

export interface GetQuestionsFilters {
  section?: string
  track?: string
  isActive?: boolean
  search?: string
}

export async function getQuestionsAction(
  filters?: GetQuestionsFilters
): Promise<{ success: boolean; data: AssessmentQuestion[]; error?: string }> {
  try {
    await ensureDatabaseSchema()
    const session = await getAdminSession()
    if (!session) {
      return { success: false, data: [], error: 'Unauthorized: Admin session required' }
    }

    const conditions = [isNull(assessmentQuestions.deletedAt)]

    if (filters?.section && filters.section !== 'All') {
      conditions.push(eq(assessmentQuestions.section, filters.section))
    }
    if (filters?.track && filters.track !== 'All') {
      conditions.push(eq(assessmentQuestions.track, filters.track))
    }
    if (filters?.isActive !== undefined) {
      conditions.push(eq(assessmentQuestions.isActive, filters.isActive))
    }
    if (filters?.search && filters.search.trim()) {
      const s = `%${filters.search.trim()}%`
      const searchCond = or(ilike(assessmentQuestions.text, s), ilike(assessmentQuestions.key, s))
      if (searchCond) conditions.push(searchCond)
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined

    let questions = await db
      .select()
      .from(assessmentQuestions)
      .where(whereClause)
      .orderBy(asc(assessmentQuestions.sortOrder), desc(assessmentQuestions.id))

    // Auto-seed canonical self-check questions if none exist in DB at all
    const selfCheckCount = questions.filter((q) => q.section === 'Self-Check Quiz').length
    if (selfCheckCount === 0 && (!filters?.section || filters.section === 'Self-Check Quiz' || filters.section === 'All')) {
      let seededAny = false
      for (const defQ of DEFAULT_SELF_CHECK_QUESTIONS) {
        const [existing] = await db
          .select({ id: assessmentQuestions.id })
          .from(assessmentQuestions)
          .where(eq(assessmentQuestions.key, defQ.key))
          .limit(1)

        if (!existing) {
          await db
            .insert(assessmentQuestions)
            .values({
              key: defQ.key,
              section: defQ.section,
              track: defQ.track,
              type: defQ.type,
              text: defQ.text,
              description: defQ.description,
              options: defQ.options,
              correctAnswer: null,
              scoreWeight: defQ.scoreWeight,
              difficulty: defQ.difficulty,
              sortOrder: defQ.sortOrder,
              isActive: defQ.isActive,
            })
          seededAny = true
        }
      }

      if (seededAny) {
        questions = await db
          .select()
          .from(assessmentQuestions)
          .where(whereClause)
          .orderBy(asc(assessmentQuestions.sortOrder), desc(assessmentQuestions.id))
      }
    }

    return { success: true, data: questions }
  } catch (err: unknown) {
    console.error('[getQuestionsAction] Error:', err)
    return { success: false, data: [], error: err instanceof Error ? err.message : 'Failed to fetch questions' }
  }
}

/**
 * Public action to retrieve active Self-Check questions for the frontend quiz.
 * Does not require admin session.
 */
export async function getPublicSelfCheckQuestionsAction(): Promise<{
  success: boolean
  data: AssessmentQuestion[]
}> {
  try {
    await ensureDatabaseSchema()
    let questions = await db
      .select()
      .from(assessmentQuestions)
      .where(
        and(
          eq(assessmentQuestions.section, 'Self-Check Quiz'),
          eq(assessmentQuestions.isActive, true),
          isNull(assessmentQuestions.deletedAt)
        )
      )
      .orderBy(asc(assessmentQuestions.sortOrder), asc(assessmentQuestions.id))

    if (!questions || questions.length === 0) {
      for (const defQ of DEFAULT_SELF_CHECK_QUESTIONS) {
        const [existing] = await db
          .select({ id: assessmentQuestions.id })
          .from(assessmentQuestions)
          .where(eq(assessmentQuestions.key, defQ.key))
          .limit(1)

        if (!existing) {
          await db.insert(assessmentQuestions).values({
            key: defQ.key,
            section: defQ.section,
            track: defQ.track,
            type: defQ.type,
            text: defQ.text,
            description: defQ.description,
            options: defQ.options,
            correctAnswer: null,
            scoreWeight: defQ.scoreWeight,
            difficulty: defQ.difficulty,
            sortOrder: defQ.sortOrder,
            isActive: defQ.isActive,
          })
        }
      }

      questions = await db
        .select()
        .from(assessmentQuestions)
        .where(
          and(
            eq(assessmentQuestions.section, 'Self-Check Quiz'),
            eq(assessmentQuestions.isActive, true),
            isNull(assessmentQuestions.deletedAt)
          )
        )
        .orderBy(asc(assessmentQuestions.sortOrder), asc(assessmentQuestions.id))
    }

    return { success: true, data: questions }
  } catch (err: unknown) {
    console.error('[getPublicSelfCheckQuestionsAction] Error:', err)
    return { success: false, data: [] }
  }
}

/**
 * Public action to retrieve both active Self-Check questions and customized feedback outcome rules.
 */
export async function getPublicSelfCheckConfigAction(): Promise<{
  success: boolean
  questions: AssessmentQuestion[]
  outcomes: any[] | null
}> {
  if (process.env.NEXT_PHASE === 'phase-production-build') {
    return { success: false, questions: [], outcomes: null }
  }

  try {
    await ensureDatabaseSchema()
    let [questions, presetRows] = await Promise.all([
      db
        .select()
        .from(assessmentQuestions)
        .where(
          and(
            eq(assessmentQuestions.section, 'Self-Check Quiz'),
            eq(assessmentQuestions.isActive, true),
            isNull(assessmentQuestions.deletedAt)
          )
        )
        .orderBy(asc(assessmentQuestions.sortOrder), asc(assessmentQuestions.id)),
      db.select({ outcomes: quizPresets.selfCheckOutcomes }).from(quizPresets).limit(1),
    ])

    // Auto-seed canonical self-check questions if empty in DB
    if (!questions || questions.length === 0) {
      for (const defQ of DEFAULT_SELF_CHECK_QUESTIONS) {
        const [existing] = await db
          .select({ id: assessmentQuestions.id })
          .from(assessmentQuestions)
          .where(eq(assessmentQuestions.key, defQ.key))
          .limit(1)

        if (!existing) {
          await db.insert(assessmentQuestions).values({
            key: defQ.key,
            section: defQ.section,
            track: defQ.track,
            type: defQ.type,
            text: defQ.text,
            description: defQ.description,
            options: defQ.options,
            correctAnswer: null,
            scoreWeight: defQ.scoreWeight,
            difficulty: defQ.difficulty,
            sortOrder: defQ.sortOrder,
            isActive: defQ.isActive,
          })
        }
      }

      questions = await db
        .select()
        .from(assessmentQuestions)
        .where(
          and(
            eq(assessmentQuestions.section, 'Self-Check Quiz'),
            eq(assessmentQuestions.isActive, true),
            isNull(assessmentQuestions.deletedAt)
          )
        )
        .orderBy(asc(assessmentQuestions.sortOrder), asc(assessmentQuestions.id))
    }

    return {
      success: true,
      questions,
      outcomes: (presetRows[0]?.outcomes as any[]) || null,
    }
  } catch (err) {
    console.error('[getPublicSelfCheckConfigAction] Error:', err)
    return { success: false, questions: [], outcomes: null }
  }
}

/**
 * Admin action to seed missing default Self-Check questions into the Question Bank.
 * Strictly non-destructive: only inserts questions that do not exist yet.
 * Never overwrites customized text, options, or weights of existing questions.
 */
export async function seedDefaultSelfCheckQuestionsAction(forceReset: boolean = false): Promise<{
  success: boolean
  count: number
  message: string
  questions: AssessmentQuestion[]
  error?: string
}> {
  try {
    await ensureDatabaseSchema()
    const session = await getAdminSession()
    if (!session) {
      return { success: false, count: 0, message: 'Unauthorized', questions: [], error: 'Admin session required' }
    }

    let insertedCount = 0
    let restoredCount = 0
    let resetCount = 0

    for (const defQ of DEFAULT_SELF_CHECK_QUESTIONS) {
      const [existing] = await db
        .select()
        .from(assessmentQuestions)
        .where(eq(assessmentQuestions.key, defQ.key))
        .limit(1)

      if (!existing) {
        // Safe insert only when question does not exist
        const [inserted] = await db
          .insert(assessmentQuestions)
          .values({
            key: defQ.key,
            section: defQ.section,
            track: defQ.track,
            type: defQ.type,
            text: defQ.text,
            description: defQ.description,
            options: defQ.options,
            correctAnswer: null,
            scoreWeight: defQ.scoreWeight,
            difficulty: defQ.difficulty,
            sortOrder: defQ.sortOrder,
            isActive: defQ.isActive,
          })
          .returning()
        if (inserted) insertedCount++
      } else if (forceReset) {
        // Explicit factory reset only when user explicitly confirms
        const [updated] = await db
          .update(assessmentQuestions)
          .set({
            section: defQ.section,
            track: defQ.track,
            type: defQ.type,
            text: defQ.text,
            description: defQ.description,
            options: defQ.options,
            scoreWeight: defQ.scoreWeight,
            difficulty: defQ.difficulty,
            sortOrder: defQ.sortOrder,
            isActive: true,
            deletedAt: null,
            updatedAt: new Date(),
          })
          .where(eq(assessmentQuestions.id, existing.id))
          .returning()
        if (updated) resetCount++
      } else if (existing.deletedAt) {
        // If question was soft-deleted, revive it without overwriting custom modifications
        await db
          .update(assessmentQuestions)
          .set({
            deletedAt: null,
            isActive: true,
            updatedAt: new Date(),
          })
          .where(eq(assessmentQuestions.id, existing.id))
        restoredCount++
      }
      // If existing and active: DO NOTHING. Preserves all user modifications untouched.
    }

    revalidatePath('/admin/quizzes')
    revalidatePath('/self-check')

    // Fetch refreshed complete list of questions for admin state (excluding soft-deleted)
    const allQuestions = await db
      .select()
      .from(assessmentQuestions)
      .where(isNull(assessmentQuestions.deletedAt))
      .orderBy(asc(assessmentQuestions.sortOrder), desc(assessmentQuestions.id))

    let message: string
    if (forceReset) {
      message = `Reset all ${resetCount} Self-Check diagnostic questions back to studio defaults.`
    } else if (insertedCount === 0 && restoredCount === 0) {
      message = 'All 6 Self-Check questions already exist. Your customized questions were preserved untouched.'
    } else {
      const parts = []
      if (insertedCount > 0) parts.push(`added ${insertedCount} missing question(s)`)
      if (restoredCount > 0) parts.push(`restored ${restoredCount} question(s)`)
      message = `Successfully ${parts.join(' and ')}. Existing questions were preserved untouched.`
    }

    return {
      success: true,
      count: insertedCount + restoredCount + resetCount,
      message,
      questions: allQuestions,
    }
  } catch (err: unknown) {
    console.error('[seedDefaultSelfCheckQuestionsAction] Error:', err)
    return {
      success: false,
      count: 0,
      message: 'Failed to seed default self check questions',
      questions: [],
      error: err instanceof Error ? err.message : 'Unknown error',
    }
  }
}

/**
 * Admin action to save customized Self-Check feedback outcome rules.
 */
export async function updateSelfCheckOutcomesAction(
  outcomes: any[]
): Promise<{ success: boolean; error?: string }> {
  try {
    await ensureDatabaseSchema()
    const session = await getAdminSession()
    if (!session) {
      return { success: false, error: 'Unauthorized: Admin session required' }
    }

    const [existing] = await db.select().from(quizPresets).limit(1)
    if (existing) {
      await db
        .update(quizPresets)
        .set({
          selfCheckOutcomes: outcomes,
          updatedAt: new Date(),
        })
        .where(eq(quizPresets.id, existing.id))
    } else {
      await db.insert(quizPresets).values({
        selfCheckOutcomes: outcomes,
      })
    }

    revalidatePath('/admin/quizzes')
    revalidatePath('/self-check')
    return { success: true }
  } catch (err: unknown) {
    console.error('[updateSelfCheckOutcomesAction] Error:', err)
    return { success: false, error: err instanceof Error ? err.message : 'Failed to save self-check outcomes' }
  }
}

export async function createQuestionAction(data: {
  key?: string
  section: string
  track?: string
  type: string
  text: string
  description?: string
  options?: string[]
  correctAnswer?: any
  scoreWeight?: number
  difficulty?: string
  isActive?: boolean
}): Promise<{ success: boolean; data?: AssessmentQuestion; error?: string }> {
  try {
    await ensureDatabaseSchema()
    const session = await getAdminSession()
    if (!session) {
      return { success: false, error: 'Unauthorized: Admin session required' }
    }

    if (!data.text.trim()) return { success: false, error: 'Question text is required' }

    let cleanKey = data.key?.trim().toLowerCase().replace(/[^a-z0-9_]/g, '_')
    if (!cleanKey) {
      const prefix =
        data.section === 'Spot the Problem'
          ? 's'
          : data.section === 'Video Interview'
          ? 'v'
          : data.section === 'Basic Profile'
          ? 'p'
          : 'j'
      const words = data.text
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_+|_+$/g, '')
        .split('_')
        .slice(0, 3)
        .join('_')
      cleanKey = `${prefix}_${words || 'q'}_${Math.random().toString(36).slice(2, 6)}`
    }

    // Check key uniqueness
    const [existing] = await db
      .select({ id: assessmentQuestions.id })
      .from(assessmentQuestions)
      .where(eq(assessmentQuestions.key, cleanKey))
      .limit(1)

    if (existing) {
      cleanKey = `${cleanKey}_${Date.now().toString(36).slice(-4)}`
    }

    const [created] = await db
      .insert(assessmentQuestions)
      .values({
        key: cleanKey,
        section: data.section || 'General',
        track: data.track || 'all',
        type: data.type || 'Single Select',
        text: data.text.trim(),
        description: data.description?.trim() || null,
        options: data.options || [],
        correctAnswer: data.correctAnswer !== undefined ? data.correctAnswer : null,
        scoreWeight: Number(data.scoreWeight) || 10,
        difficulty: data.difficulty || 'medium',
        isActive: data.isActive ?? true,
      })
      .returning()

    revalidatePath('/admin/quizzes')
    return { success: true, data: created }
  } catch (err: unknown) {
    console.error('[createQuestionAction] Error:', err)
    return { success: false, error: err instanceof Error ? err.message : 'Failed to create question' }
  }
}

export async function updateQuestionAction(
  id: number,
  data: Partial<{
    key: string
    section: string
    track: string
    type: string
    text: string
    description: string | null
    options: string[]
    correctAnswer: any
    scoreWeight: number
    difficulty: string
    sortOrder: number
    isActive: boolean
  }>
): Promise<{ success: boolean; data?: AssessmentQuestion; error?: string }> {
  try {
    await ensureDatabaseSchema()
    const session = await getAdminSession()
    if (!session) {
      return { success: false, error: 'Unauthorized: Admin session required' }
    }

    const [updated] = await db
      .update(assessmentQuestions)
      .set({
        ...data,
        updatedAt: new Date(),
      })
      .where(eq(assessmentQuestions.id, id))
      .returning()

    if (!updated) {
      return { success: false, error: 'Question not found' }
    }

    revalidatePath('/admin/quizzes')
    return { success: true, data: updated }
  } catch (err: unknown) {
    console.error('[updateQuestionAction] Error:', err)
    return { success: false, error: err instanceof Error ? err.message : 'Failed to update question' }
  }
}

export async function deleteQuestionAction(
  id: number
): Promise<{ success: boolean; error?: string }> {
  try {
    await ensureDatabaseSchema()
    const session = await getAdminSession()
    if (!session) {
      return { success: false, error: 'Unauthorized: Admin session required' }
    }

    // Soft delete: flag with deletedAt and deactivate to preserve candidate historical answers
    await db
      .update(assessmentQuestions)
      .set({
        deletedAt: new Date(),
        isActive: false,
        updatedAt: new Date(),
      })
      .where(eq(assessmentQuestions.id, id))

    revalidatePath('/admin/quizzes')
    revalidatePath('/self-check')
    return { success: true }
  } catch (err: unknown) {
    console.error('[deleteQuestionAction] Error:', err)
    return { success: false, error: err instanceof Error ? err.message : 'Failed to delete question' }
  }
}

export async function toggleQuestionStatusAction(
  id: number
): Promise<{ success: boolean; isActive?: boolean; error?: string }> {
  try {
    await ensureDatabaseSchema()
    const session = await getAdminSession()
    if (!session) {
      return { success: false, error: 'Unauthorized: Admin session required' }
    }

    const [current] = await db
      .select({ isActive: assessmentQuestions.isActive })
      .from(assessmentQuestions)
      .where(eq(assessmentQuestions.id, id))
      .limit(1)

    if (!current) {
      return { success: false, error: 'Question not found' }
    }

    const nextState = !current.isActive
    await db
      .update(assessmentQuestions)
      .set({ isActive: nextState, updatedAt: new Date() })
      .where(eq(assessmentQuestions.id, id))

    revalidatePath('/admin/quizzes')
    return { success: true, isActive: nextState }
  } catch (err: unknown) {
    console.error('[toggleQuestionStatusAction] Error:', err)
    return { success: false, error: err instanceof Error ? err.message : 'Failed to toggle status' }
  }
}

// ==========================================
// 2. VIDEO TOPIC BANK ACTIONS
// ==========================================

export async function getVideoTopicsAction(): Promise<{
  success: boolean
  data: VideoTopic[]
  error?: string
}> {
  try {
    await ensureDatabaseSchema()
    const topics = await db
      .select()
      .from(videoTopics)
      .where(isNull(videoTopics.deletedAt))
      .orderBy(asc(videoTopics.sortOrder), desc(videoTopics.id))

    return { success: true, data: topics }
  } catch (err: unknown) {
    console.error('[getVideoTopicsAction] Error:', err)
    return { success: false, data: [], error: err instanceof Error ? err.message : 'Failed to fetch topics' }
  }
}

export async function createVideoTopicAction(data: {
  topicKey?: string
  promptText: string
  category?: string
  track?: string
  hints?: string[]
  minDurationSeconds?: number
  maxDurationSeconds?: number
  isActive?: boolean
}): Promise<{ success: boolean; data?: VideoTopic; error?: string }> {
  try {
    await ensureDatabaseSchema()
    const session = await getAdminSession()
    if (!session) {
      return { success: false, error: 'Unauthorized: Admin session required' }
    }

    if (!data.promptText.trim()) return { success: false, error: 'Prompt text is required' }

    let cleanKey = data.topicKey?.trim().toLowerCase().replace(/[^a-z0-9_]/g, '_')
    if (!cleanKey) {
      const words = data.promptText
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_+|_+$/g, '')
        .split('_')
        .slice(0, 3)
        .join('_')
      cleanKey = `v_${words || 'topic'}_${Math.random().toString(36).slice(2, 6)}`
    }

    // Check key uniqueness
    const [existing] = await db
      .select({ id: videoTopics.id })
      .from(videoTopics)
      .where(eq(videoTopics.topicKey, cleanKey))
      .limit(1)

    if (existing) {
      cleanKey = `${cleanKey}_${Date.now().toString(36).slice(-4)}`
    }

    const [created] = await db
      .insert(videoTopics)
      .values({
        topicKey: cleanKey,
        promptText: data.promptText.trim(),
        category: data.category || 'General',
        track: data.track || 'all',
        hints: data.hints || [],
        minDurationSeconds: Number(data.minDurationSeconds) || 120,
        maxDurationSeconds: Number(data.maxDurationSeconds) || 150,
        isActive: data.isActive ?? true,
      })
      .returning()

    revalidatePath('/admin/quizzes')
    return { success: true, data: created }
  } catch (err: unknown) {
    console.error('[createVideoTopicAction] Error:', err)
    return { success: false, error: err instanceof Error ? err.message : 'Failed to create topic' }
  }
}

export async function updateVideoTopicAction(
  id: number,
  data: Partial<{
    topicKey: string
    promptText: string
    category: string
    track: string
    hints: string[]
    minDurationSeconds: number
    maxDurationSeconds: number
    sortOrder: number
    isActive: boolean
  }>
): Promise<{ success: boolean; data?: VideoTopic; error?: string }> {
  try {
    await ensureDatabaseSchema()
    const session = await getAdminSession()
    if (!session) {
      return { success: false, error: 'Unauthorized: Admin session required' }
    }

    const [updated] = await db
      .update(videoTopics)
      .set({
        ...data,
        updatedAt: new Date(),
      })
      .where(eq(videoTopics.id, id))
      .returning()

    if (!updated) {
      return { success: false, error: 'Topic not found' }
    }

    revalidatePath('/admin/quizzes')
    return { success: true, data: updated }
  } catch (err: unknown) {
    console.error('[updateVideoTopicAction] Error:', err)
    return { success: false, error: err instanceof Error ? err.message : 'Failed to update topic' }
  }
}

export async function deleteVideoTopicAction(
  id: number
): Promise<{ success: boolean; error?: string }> {
  try {
    await ensureDatabaseSchema()
    const session = await getAdminSession()
    if (!session) {
      return { success: false, error: 'Unauthorized: Admin session required' }
    }

    // Soft delete: flag with deletedAt and deactivate
    await db
      .update(videoTopics)
      .set({
        deletedAt: new Date(),
        isActive: false,
        updatedAt: new Date(),
      })
      .where(eq(videoTopics.id, id))

    revalidatePath('/admin/quizzes')
    return { success: true }
  } catch (err: unknown) {
    console.error('[deleteVideoTopicAction] Error:', err)
    return { success: false, error: err instanceof Error ? err.message : 'Failed to delete topic' }
  }
}

export async function toggleVideoTopicStatusAction(
  id: number
): Promise<{ success: boolean; isActive?: boolean; error?: string }> {
  try {
    await ensureDatabaseSchema()
    const session = await getAdminSession()
    if (!session) {
      return { success: false, error: 'Unauthorized: Admin session required' }
    }

    const [current] = await db
      .select({ isActive: videoTopics.isActive })
      .from(videoTopics)
      .where(eq(videoTopics.id, id))
      .limit(1)

    if (!current) {
      return { success: false, error: 'Topic not found' }
    }

    const nextState = !current.isActive
    await db
      .update(videoTopics)
      .set({ isActive: nextState, updatedAt: new Date() })
      .where(eq(videoTopics.id, id))

    revalidatePath('/admin/quizzes')
    return { success: true, isActive: nextState }
  } catch (err: unknown) {
    console.error('[toggleVideoTopicStatusAction] Error:', err)
    return { success: false, error: err instanceof Error ? err.message : 'Failed to toggle status' }
  }
}

// ==========================================
// 3. QUIZ PRESETS ACTIONS
// ==========================================

export async function getQuizPresetsAction(): Promise<{
  success: boolean
  data: QuizPreset | null
  error?: string
}> {
  try {
    await ensureDatabaseSchema()
    const [preset] = await db.select().from(quizPresets).limit(1)
    return { success: true, data: preset || null }
  } catch (err: unknown) {
    console.error('[getQuizPresetsAction] Error:', err)
    return { success: false, data: null, error: err instanceof Error ? err.message : 'Failed to fetch presets' }
  }
}

export async function updateQuizPresetsAction(
  data: Partial<QuizPreset>
): Promise<{ success: boolean; data?: QuizPreset; error?: string }> {
  try {
    await ensureDatabaseSchema()
    const session = await getAdminSession()
    if (!session) {
      return { success: false, error: 'Unauthorized: Admin session required' }
    }

    const [existing] = await db.select().from(quizPresets).limit(1)
    let updated: QuizPreset

    if (existing) {
      const [res] = await db
        .update(quizPresets)
        .set({
          ...data,
          updatedAt: new Date(),
        })
        .where(eq(quizPresets.id, existing.id))
        .returning()
      updated = res
    } else {
      const [res] = await db
        .insert(quizPresets)
        .values({
          presetName: data.presetName || 'Default Adaptive Pipeline',
          shuffleScenarios: data.shuffleScenarios ?? true,
          scenariosCount: data.scenariosCount ?? 8,
          spotProblemCount: data.spotProblemCount ?? 1,
          randomizeVideoTopic: data.randomizeVideoTopic ?? true,
          allowRetakes: data.allowRetakes ?? true,
          maxRetakes: data.maxRetakes ?? 3,
          sessionLimitMinutes: data.sessionLimitMinutes ?? 10,
        })
        .returning()
      updated = res
    }

    revalidatePath('/admin/quizzes')
    return { success: true, data: updated }
  } catch (err: unknown) {
    console.error('[updateQuizPresetsAction] Error:', err)
    return { success: false, error: err instanceof Error ? err.message : 'Failed to update preset' }
  }
}

// ==========================================
// 4. CANDIDATE FACING HELPERS
// ==========================================

export async function getRandomVideoTopicAction(
  track?: string
): Promise<{ success: boolean; topic: VideoTopic | null }> {
  try {
    await ensureDatabaseSchema()
    let pool = await db
      .select()
      .from(videoTopics)
      .where(eq(videoTopics.isActive, true))

    if (track && track !== 'all') {
      const trackSpecific = pool.filter((t) => t.track === track || t.track === 'all')
      if (trackSpecific.length > 0) {
        pool = trackSpecific
      }
    }

    if (pool.length === 0) {
      return { success: true, topic: null }
    }

    const randomIndex = Math.floor(Math.random() * pool.length)
    return { success: true, topic: pool[randomIndex] }
  } catch (err) {
    console.error('[getRandomVideoTopicAction] Error:', err)
    return { success: false, topic: null }
  }
}
