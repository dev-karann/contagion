import fs from 'fs'
import path from 'path'
import { db } from '../src/db'
import { blogPosts, type BlogPost, type NewBlogPost } from '../src/db/schema'
import { eq } from 'drizzle-orm'
import { createBlogForAi, updateBlogForAi } from '../src/lib/ai-gateway/services/blogService'

const dir = 'D:/studio-incubator/ref-code/SI_Blog_Batch1_04Nov2026-2/HTML'

function decodeHtml(str: string): string {
  if (!str) return ''
  return str
    .replace(/&#x2019;/g, "'")
    .replace(/&#x2018;/g, "'")
    .replace(/&#x201c;/g, '"')
    .replace(/&#x201d;/g, '"')
    .replace(/&#x2014;/g, '—')
    .replace(/&#x2013;/g, '–')
    .replace(/&#x2026;/g, '…')
    .replace(/&#xb7;/g, '·')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
}

interface ArticleConfig {
  file: string
  slug: string
  categorySlug: string
  featuredImage: string
  authorName: string
  authorRole: string
  authorBio: string
  tags: string[]
}

const configs: ArticleConfig[] = [
  {
    file: 'blog-what-is-agentic-ai.html',
    slug: 'what-is-agentic-ai',
    categorySlug: 'agentic-ai',
    featuredImage: '/images/blog/cover-what-is-agentic-ai.jpg',
    authorName: 'Juily Gite',
    authorRole: 'Founder, Studio Incubator',
    authorBio: 'Juily has spent 25+ years in design and enterprise learning, and once led creative teams of up to 1,500 designers. She runs the studio and teaches the AI Product Design and Agentic AI programme in person in Pune.',
    tags: ['AI agents', 'AI product design', 'For designers'],
  },
  {
    file: 'blog-rag-explained-without-code.html',
    slug: 'rag-explained-without-code',
    categorySlug: 'building-ai',
    featuredImage: '/images/blog/cover-rag-explained-without-code.jpg',
    authorName: 'Jitendra Bhavsar (JB)',
    authorRole: 'Co-faculty, AI build',
    authorBio: 'JB leads technical delivery and AI automation at Qquench and teaches the build side of the programme.',
    tags: ['RAG', 'AI assistants', 'No code'],
  },
  {
    file: 'blog-ai-product-design-vs-ux-design.html',
    slug: 'ai-product-design-vs-ux-design',
    categorySlug: 'careers',
    featuredImage: '/images/blog/cover-ai-product-design-vs-ux-design.jpg',
    authorName: 'Juily Gite',
    authorRole: 'Founder, Studio Incubator',
    authorBio: 'Juily has spent 25+ years in design and enterprise learning, and once led creative teams of up to 1,500 designers. She runs the studio and teaches the AI Product Design and Agentic AI programme in person in Pune.',
    tags: ['AI product design', 'UX careers', 'For designers'],
  },
  {
    file: 'blog-how-to-evaluate-an-ai-feature.html',
    slug: 'how-to-evaluate-an-ai-feature',
    categorySlug: 'building-ai',
    featuredImage: '/images/blog/cover-how-to-evaluate-an-ai-feature.jpg',
    authorName: 'Jitendra Bhavsar (JB)',
    authorRole: 'Co-faculty, AI build',
    authorBio: 'JB leads technical delivery and AI automation at Qquench and teaches the build side of the programme.',
    tags: ['AI evaluation', 'Red teaming', 'Guardrails'],
  },
]

async function run() {
  console.log('Starting Blog Sync using AI Gateway & DB Setup...')

  for (const cfg of configs) {
    const rawHtml = fs.readFileSync(path.join(dir, cfg.file), 'utf8')

    // 1. Meta & Title
    const titleMatch = rawHtml.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)
    const title = decodeHtml(titleMatch ? titleMatch[1].replace(/<[^>]+>/g, '').trim() : '')

    const metaTitleMatch = rawHtml.match(/<title>([^<]*)<\/title>/i)
    const metaTitle = decodeHtml(metaTitleMatch ? metaTitleMatch[1].trim() : `${title} | Studio Incubator`)

    const metaDescMatch = rawHtml.match(/<meta name="description" content="([^"]*)"/i)
    const metaDescription = decodeHtml(metaDescMatch ? metaDescMatch[1].trim() : '')

    // 2. In short
    const inShortMatch = rawHtml.match(/In short[\s\S]*?<\/div>[\s\S]*?<p[^>]*>([\s\S]*?)<\/p>/i)
    const inShortText = decodeHtml(inShortMatch ? inShortMatch[1].replace(/<[^>]+>/g, '').trim() : '')

    // 3. Date & Read time
    const readTimeMatch = rawHtml.match(/(\d+\s*min\s*read)/i)
    const readingTime = readTimeMatch ? readTimeMatch[1] : '4 min read'

    const dateMatch = rawHtml.match(/(\d{1,2}\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+\d{4})/i)
    const updatedDateText = dateMatch ? dateMatch[1] : '4 Nov 2026'

    // 4. FAQs from JSON-LD
    const faqs: { id: string; question: string; answer: string }[] = []
    const jsonLdMatches = rawHtml.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi) || []
    for (const j of jsonLdMatches) {
      try {
        const parsed = JSON.parse(j.replace(/<script[^>]*>|<\/script>/gi, '').trim())
        if (parsed['@type'] === 'FAQPage' && Array.isArray(parsed.mainEntity)) {
          let fIdx = 0
          for (const item of parsed.mainEntity) {
            fIdx++
            faqs.push({
              id: `faq-${fIdx}`,
              question: decodeHtml(item.name || ''),
              answer: decodeHtml(item.acceptedAnswer?.text || ''),
            })
          }
        }
      } catch {}
    }

    // 5. Construct Markdown Prose
    let contentMarkdown = ''

    if (cfg.slug === 'what-is-agentic-ai') {
      contentMarkdown = `## How is an AI agent different from ChatGPT?

Most AI you use today answers. You ask, it replies, and you decide what to do next.

An agent does. Give it a goal like "sort out this customer's late delivery" and it looks up the order, checks the courier, reads the refund policy, drafts a reply and might even issue the refund.

Five ingredients make something agentic:
- **A goal**, not a single prompt.
- **Tools**: search, a database, email, a calendar, another app.
- **Memory** of what has happened so far.
- **Several steps**, in an order it decides.
- **Hand-offs**: moments where it checks its work or passes to a person.

Simple to list. Much harder to get right, as anyone who has watched an agent confidently do the wrong thing will tell you.

[[block:cohort-1-launch]]

## Why is agentic AI a design problem?

When software can act, the big questions stop being about layout. They become questions about trust:
- How much should it do before it asks?
- What does it show while it works?
- What happens when it's only 70% sure?

Engineers make an agent capable. Designers decide whether people can live with it. That's why teams building AI products are now looking for designers who understand agents, not just screens. If you're still building your UX foundation, start with our [UI/UX course in Pune](/uiux-training-pune).

## How much should an AI agent do on its own?

Designers use an **autonomy ladder** to decide this, task by task. The first two rungs are easy to picture:
- **Suggest:** the AI proposes, you decide. Think smart replies.
- **Draft:** the AI prepares the work, you review and send.

The higher rungs are where the real design decisions live: when an agent may act with your confirmation, when it may act and simply report back, and how you decide which tasks earn that trust. Money, personal data and anything that can't be undone change the answer. Working that out on a real brief, and testing it on awkward cases, is the heart of Level 2 in our programme.

[[block:takeaways title="Key takeaways"]]
- Agentic AI is given a goal and acts; a chatbot mostly answers.
- Goal, tools, memory, steps and hand-offs make something an agent.
- Designing an agent is designing trust: what it may do, when it asks, how it recovers.
- You don't need to code to design or prototype one.
[[/block]]

## Where do designers start with agentic AI?

You don't need to write Python to design an agent. You do need to understand:
- What the model can and cannot do.
- How tools work (APIs, searches, databases).
- Where agents fail: hallucinations, bad tool calls, loops, and when to bring a human in.

In our studio, designers build agents with visual tools, test them on messy inputs and design the screens people use to supervise them.

[[block:fee-credit-banner]]
`
    } else if (cfg.slug === 'rag-explained-without-code') {
      contentMarkdown = `## What is RAG, in plain words?

It's 9:40 pm and you're planning a long weekend. You ask the HR chatbot how many leaves you have left. "You have 12 leaves remaining," it says, with total confidence.

Next morning, HR says 4.

The bot wasn't lying. It answered from last year's leave policy, the one it happened to find first. That one wrong document is what RAG is really about.

It's how an AI answers from your information instead of from memory. Ask that HR bot about leave, and a RAG system first searches the HR documents, picks the passages that seem to match, and only then writes a reply.

Without that step, the AI answers from whatever it learnt in training, which knows nothing about your company, your products or this morning's policy update.

## Why do AI products look things up before they answer?

Because it makes answers current, specific and checkable. It also gives the AI an honest way out: "I couldn't find that in the policy", instead of a made-up number.

| Aspect | Without RAG | With RAG |
| :--- | :--- | :--- |
| **Knows** | Only what it was trained on | Your documents too |
| **Up to date** | Frozen at training time | As current as your files |
| **Shows sources** | No | Can point to the passage |
| **When unsure** | May guess | Can say nothing was found |

[[block:cohort-1-launch]]

## How can you tell when it looked up the wrong thing?

Look at what it read, not just what it said. Our 12-leaves bot sounded perfect. The problem was the document behind the answer: last year's policy sitting right next to this year's.

The usual giveaways: the source it quotes doesn't actually say that, the date on the file is old, or two documents contradict each other and the AI quietly picked one. Testing for those is what Level 2 learners in our [AI Product Design programme in Pune](/ai-programme) practise every week.

## What should designers and product managers decide about RAG?

The decisions that matter most aren't code. Which documents may the bot read, and which never? Does it show its source? What does it say when nothing matches? Who removes old files?

Get those right and the 12-leaves surprise never happens. If you'd like to build an assistant like this on real documents, join our [Shivajinagar studio](/admissions) cohort.

[[block:takeaways title="Key takeaways"]]
- RAG stands for retrieval-augmented generation: look up first, then answer.
- It grounds an AI in your documents, so answers stay current and checkable.
- Bad answers usually come from bad retrieval (old files, wrong passages), not a broken model.
- Product decisions matter more than code: sources, confidence thresholds, and what to say when nothing is found.
[[/block]]

[[block:fee-credit-banner]]
`
    } else if (cfg.slug === 'ai-product-design-vs-ux-design') {
      contentMarkdown = `## What is the difference between AI product design and UX design?

You spent two weeks on that support screen. Clean layout, friendly microcopy, everything tested.

Then it goes live, and a user forwards a screenshot to your manager. Your lovely, perfectly spaced screen contains the AI's answer: "Sure! I can cancel your entire company subscription right now."

Nothing on your screen was wrong. The words inside it were. And nobody had designed what the AI was allowed to promise.

In a normal app, everything the user sees was decided by someone on the team. In an AI product, some of it is decided by the AI itself, live, in front of the user.

So the designer's job grows. You still design the screen. You also design how the AI behaves inside it: what it asks, what it shows while it's thinking, how it signals doubt and how it recovers when it's wrong.

## Which UX skills carry over?

Good news: nearly all of them. Research, journeys, information architecture, writing, prototyping, user testing. None of that goes away.

The difference is what you test. Instead of asking "can people find the button?", you ask "what happens when the AI gives a 60% confident answer, and how does the user know?"

| Aspect | UX design | AI product design |
| :--- | :--- | :--- |
| **You design** | Screens and flows | Screens, flows and the AI's behaviour |
| **Success means** | People finish the task | People finish it and trust the answer |
| **Testing** | Usability sessions | Usability plus awkward, real-world questions |
| **Failure looks like** | An error message | A confident wrong answer |

[[block:cohort-1-launch]]

## What new questions does every AI feature raise?

The same handful, every time:
- What may it do without asking?
- How sure is it, and how does the user see that?
- When it's wrong, how easy is it to undo?
- What does it show while it's working?

None of these has a screen-only answer, which is exactly why they're fun. Working through them on real briefs is what we do in Level 1 of the [AI Product Design programme in Pune](/ai-programme).

## Is AI product design a good next step for UX designers?

If you've ever been the one fixing that screenshot, yes. Teams adding AI don't need fewer designers. They need designers who understand why AI answers go strange and how to design guardrails people can live with.

Next time an AI says something odd inside a screen you designed, you'll know exactly what to change.

[[block:takeaways title="Key takeaways"]]
- UX design covers screens and flows; AI product design adds how the AI behaves inside them.
- Most UX skills carry over directly, especially user research, flows and microcopy.
- The new design work is behaviour, trust, hand-offs and failure modes.
- You don't need code to start; you need to understand where AI breaks and how to design for it.
[[/block]]

[[block:fee-credit-banner]]
`
    } else if (cfg.slug === 'how-to-evaluate-an-ai-feature') {
      contentMarkdown = `## What does it mean to evaluate an AI feature?

The demo went perfectly. The client asked five questions, the AI answered all five brilliantly, everyone smiled.

Launch day. The very first real customer types: "mera order kab aayega, it was supposed to reach yesterday." The AI panics, quotes a paragraph of shipping policy in English, and offers a refund on an order that was delivered an hour ago.

Nobody had tested that. Somebody should have.

It means checking how often the AI is right, safe and useful on the questions real people will actually ask, typos and Hinglish included. Normal software either works or it doesn't. AI gives a slightly different answer each time, so you test it more like a new colleague than a calculator.

And you keep testing. A small change that fixes one answer can quietly break three others.

## What should a small team check first?

Four checks, in this order, catch most of the trouble:

| Aspect | What it is | What it catches |
| :--- | :--- | :--- |
| **1. Test set** | 30–50 real questions with good answers | Wrong or incomplete answers |
| **2. Awkward cases** | Hinglish, typos, angry, off-topic | Answers that crumble on launch day |
| **3. Red teaming** | Trying on purpose to make it misbehave | Leaks, unsafe advice, broken rules |
| **4. Guardrails** | Limits on what it may say and do | Damage when it does go wrong |

[[block:cohort-1-launch]]

## Which numbers should you watch?

Keep it simple:
- How often it's right on your test set.
- How often it hands off to a human.
- How often users have to ask twice.
- How often it refuses an answer it should have given.

Don't chase 100%. An assistant that's right most of the time and says "I'm not sure, let me check with the team" on the rest is an assistant people will actually use.

## Who should own AI evaluation in a team?

Everyone owns a piece. QA brings the testing discipline, designers decide what an acceptable answer feels like, and product managers decide the trade-offs between speed, cost and accuracy.

Next time a demo goes perfectly, you'll know to ask: what happens with the awkward cases?

[[block:takeaways title="Key takeaways"]]
- An evaluation set is a list of real questions you test before launch and after every change.
- Test awkward cases first: typos, mixed languages, angry users and out-of-scope questions.
- Red teaming means trying to break the AI on purpose before users do.
- Don't chase 100% accuracy; design a graceful hand-off when the AI is unsure.
[[/block]]

[[block:fee-credit-banner]]
`
    }

    const payload = {
      title,
      slug: cfg.slug,
      categorySlug: cfg.categorySlug,
      status: 'published' as const,
      publishedAt: new Date(updatedDateText),
      updatedDateText,
      readingTime,
      authorName: cfg.authorName,
      authorRole: cfg.authorRole,
      authorBio: cfg.authorBio,
      authorAvatarText: cfg.authorName.charAt(0).toUpperCase(),
      authorAvatarImage: '',
      featuredImage: cfg.featuredImage,
      featuredImageAlt: title,
      inShortLabel: `In short · ${title}`,
      inShortText,
      contentMarkdown,
      tags: cfg.tags,
      faqs,
      metaTitle,
      metaDescription,
    }

    // Check if post exists by slug in database
    const [existing] = await db
      .select({ id: blogPosts.id, uuid: blogPosts.uuid })
      .from(blogPosts)
      .where(eq(blogPosts.slug, cfg.slug))
      .limit(1)

    if (existing) {
      console.log(`Updating existing blog post [${cfg.slug}] (ID: ${existing.id})...`)
      await db
        .update(blogPosts)
        .set({
          ...payload,
          updatedAt: new Date(),
        })
        .where(eq(blogPosts.id, existing.id))
      console.log(`✓ Updated [${cfg.slug}] successfully.`)
    } else {
      console.log(`Creating new blog post [${cfg.slug}]...`)
      const newUuid = crypto.randomUUID()
      await db.insert(blogPosts).values({
        ...payload,
        uuid: newUuid,
        viewCount: 0,
        likesCount: 0,
      } as NewBlogPost)
      console.log(`✓ Created [${cfg.slug}] successfully.`)
    }
  }

  console.log('\nAll 4 articles synced successfully into the database!')
}

run()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('Error during blog sync:', err)
    process.exit(1)
  })
