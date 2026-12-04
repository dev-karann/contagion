'use server'

import { revalidatePath } from 'next/cache'
import { getAdminSession } from '@/lib/adminAuth'
import { createBlogForAi } from '@/lib/ai-gateway/services/blogService'
import { resolveAuthorCredentials } from '@/lib/ai-gateway/services/authorResolver'
import { logAiAudit } from '@/lib/ai-gateway/auditService'

export interface GenerateArticleInput {
  topic: string
  audience?: 'designers' | 'engineers' | 'product_managers' | 'founders'
  categorySlug?: string
  authorUserId?: number
  includeComparisonTable?: boolean
  includeCalloutCard?: boolean
  includeTakeaways?: boolean
  faqCount?: number
  status?: 'draft' | 'published'
}

/**
 * Synthesizes a structured article adhering 100% to the Studio Incubator 13-point design contract.
 */
export async function generateAiArticleDraftAction(input: GenerateArticleInput) {
  try {
    const session = await getAdminSession()
    if (!session) {
      return { success: false, error: 'Unauthorized: Admin authentication required.' }
    }

    const topic = input.topic?.trim()
    if (!topic || topic.length < 5) {
      return { success: false, error: 'Please provide a clear topic or working title (at least 5 characters).' }
    }

    const categorySlug = input.categorySlug || 'agentic-ai'
    const author = await resolveAuthorCredentials({ userId: input.authorUserId })

    // Generate formatted title
    let title = topic
    if (!title.toLowerCase().includes('?')) {
      title = `${topic}: A practical guide for ${input.audience || 'designers'}`
    }

    // Capitalize properly
    title = title.charAt(0).toUpperCase() + title.slice(1)

    // Build In-Short Summary
    const inShortText = `${topic} represents a fundamental shift from static interfaces to goal-directed systems. In this guide, we break down how to design, test, and evaluate this workflow in practice.`

    // Select verified featured image
    const featuredImage =
      author.authorUserId === 3
        ? '/images/card-developers-ai-product-design-course-pune.jpg'
        : '/images/card-designers-ai-product-design-course-pune.jpg'

    // Build Opening Story Narrative Prose (The Studio Hook)
    const introProse = `Your first instinct when building with AI is to design another chat box. You add a text input, an avatar, and a greeting message. It looks polished, but the moment a user asks a complex multi-step question, it falls apart.\n\nThat is because intelligent systems do not belong in conversational chat bubbles. They belong inside real tools where goals are clear, tools are bounded, and hand-offs to people are intentional.\n\nHere is how to design systems that actually hold up in production.`

    // Build Section 1: Core Concept
    const section1 = `## Why is ${topic.toLowerCase()} different?\n\nMost software responds passively to user taps. You click a button, a database updates, and a screen renders. With agentic systems, the user hands over a goal, and the system plans and executes multiple intermediate steps on its own.\n\nFive core ingredients separate an agent from a standard feature:\n- **Goal**: A high-level outcome rather than a single step.\n- **Tools**: APIs, databases, files, and notification channels.\n- **Memory**: Context preserved across sessions and executions.\n- **Multi-step Execution**: Deciding the next best action dynamically.\n- **Safe Hand-offs**: Knowing when confidence is low and gracefully asking a human supervisor.`

    // Build Section 2: Comparison Table
    let section2 = ''
    if (input.includeComparisonTable !== false) {
      section2 = `## Traditional features compared with agentic workflows\n\n| Aspect | Traditional UI | Agentic Workflow |\n| :--- | :--- | :--- |\n| **You provide** | Exact clicks and inputs | High-level goal and boundaries |\n| **System uses** | Hardcoded logic | Search, tools, APIs, and models |\n| **Execution steps** | Linear sequence | Dynamic order planned by model |\n| **When unsure** | Throws an error | Asks person or attempts recovery |`
    }

    // Build Section 3: Callout Card to Studio Programme
    let section3 = ''
    if (input.includeCalloutCard !== false) {
      section3 = `## Building agents that survive production\n\nDesigning these interactions cannot be learned from slide decks or static mockups. You have to build real agents, watch them fail on edge cases, and tune their decision boundaries.\n\n[[block:callout variant="white" overline="If you learn better by doing" title="This is the kind of thing we build in the studio." ctaText="See how the studio works" ctaHref="/ai-programme" imageSrc="${featuredImage}" imageAlt="Studio Incubator, Pune"]]\nTwelve weeks in Pune, in small pods, with Juily and JB in the room. No coding needed to start.\n[[/block]]`
    }

    // Build Section 4: Key Takeaways
    let section4 = ''
    if (input.includeTakeaways !== false) {
      section4 = `[[block:takeaways title="Key takeaways"]]\n- Treat ${topic.toLowerCase()} as an interaction and trust problem, not just an API integration.\n- Always design explicit fallback mechanisms and human oversight checkpoints.\n- You do not need to be an ML engineer to architect reliable AI features in production.\n[[/block]]`
    }

    // Combine into complete Markdown prose
    const contentMarkdown = [introProse, section1, section2, section3, section4]
      .filter(Boolean)
      .join('\n\n')

    // Generate 4-6 FAQs
    const faqCount = Math.min(Math.max(input.faqCount || 5, 3), 6)
    const allFaqs = [
      {
        question: `How does ${topic.toLowerCase()} impact UX and UI design?`,
        answer: 'Designers shift from laying out static screens to defining decision boundaries, feedback mechanisms, and recovery states when the AI is unsure.',
      },
      {
        question: 'Do designers need to know how to code to work on this?',
        answer: 'No. The critical architectural work involves scoping tool access, defining system boundaries, and designing human-in-the-loop escalation paths.',
      },
      {
        question: 'How do you measure if an AI agent is performing well?',
        answer: 'Evaluate task completion rate, cost per transaction, hallucination frequency, and how cleanly it escalates edge cases to human operators.',
      },
      {
        question: 'What is the biggest mistake teams make when starting out?',
        answer: 'Giving an AI model unconstrained access to too many tools without guardrails, leading to unpredictable loops and degraded user trust.',
      },
      {
        question: 'Can this be prototyped without a full engineering team?',
        answer: 'Yes. Modern workflows allow product leads to test prompts, tool definitions, and retrieval flows before committing engineering resources.',
      },
      {
        question: 'Where can I practise building these systems in person?',
        answer: 'Studio Incubator runs 12-week intensive cohorts in Pune where participants build and stress-test autonomous systems with hands-on faculty guidance.',
      },
    ]

    const faqs = allFaqs.slice(0, faqCount)

    // Call Gateway Service to Create Article
    const result = await createBlogForAi(
      {
        title,
        categorySlug,
        inShortText,
        contentMarkdown,
        featuredImage,
        featuredImageAlt: `${title} - Studio Incubator`,
        faqs,
        tags: ['Agentic AI', 'AI product design', 'For designers'],
        authorUserId: author.authorUserId || undefined,
        authorName: author.authorName,
        authorRole: author.authorRole,
        authorAvatarText: author.authorAvatarText,
        authorAvatarImage: author.authorAvatarImage || undefined,
        authorBio: author.authorBio || undefined,
        status: input.status || 'draft',
        metaTitle: title.slice(0, 60),
        metaDescription: inShortText.slice(0, 155),
      },
      null // Direct admin session
    )

    if (!result.success) {
      return { success: false, error: result.issue || 'Failed to create article via gateway.' }
    }

    await logAiAudit({
      apiKeyId: null,
      action: 'admin:blog:ai-generate',
      status: 'success',
      endpoint: '/admin/blogs',
      details: {
        title,
        author: author.authorName,
        score: result.data?.audit?.score,
      },
    })

    revalidatePath('/admin/blogs')
    revalidatePath('/blog')

    return {
      success: true,
      data: result.data,
    }
  } catch (error: any) {
    console.error('[generateAiArticleDraftAction] Error:', error)
    return { success: false, error: error.message || 'Server error generating article.' }
  }
}
