/**
 * CANONICAL BLOG SEED DATA — 100% Matching Reference HTML Batch
 * File: src/db/seedBlogs.ts
 *
 * This file maintains the canonical editorial content for all initial blog articles in code.
 * Changes to these posts can be re-synchronized to PostgreSQL at any time.
 */

import { db } from './index'
import { adminUsers, blogPosts, blogCategories } from './schema'
import { eq, ilike, sql } from 'drizzle-orm'
import { extractTocFromMarkdown } from '@/lib/blog/tocExtractor'

export interface CanonicalBlogPostSeed {
  slug: string
  title: string
  categorySlug: string
  categoryName: string
  authorEmail: string
  readingTime: string
  updatedDateText: string
  featuredImage: string
  featuredImageAlt: string
  inShortLabel: string
  inShortText: string
  introProse: string
  contentMarkdown: string
  faqs: Array<{ id: string; question: string; answer: string }>
  tags: string[]
}

export const CANONICAL_BLOGS: CanonicalBlogPostSeed[] = [
  {
    "title": "What is agentic AI? A plain guide for designers",
    "slug": "what-is-agentic-ai",
    "categorySlug": "agentic-ai",
    "categoryName": "Agentic AI",
    "readingTime": "4 min read",
    "updatedDateText": "3 Nov 2026",
    "featuredImage": "/images/ux-ui-designer-ai-product-design-course-pune.jpg",
    "featuredImageAlt": "A designer thinking through how an AI assistant should behave",
    "inShortLabel": "In short · What is agentic AI?",
    "inShortText": "Agentic AI is AI that is given a goal, not just a question. It plans the steps, uses tools, remembers what has happened and acts on its own, checking in with a person when it should. For designers, the job shifts from designing screens to designing what the AI is allowed to do.",
    "introProse": "Your biryani arrives forty minutes late and cold. You open the app, start typing an angry message, and before you’ve even finished, a refund of ₹180 is already in your account. A polite note says sorry.\n\nNice. But stop for a second. Nobody at the company read your message. Something decided, on its own, that you deserved that refund, and how much. Who decided it was allowed to?\n\nThat “something” is an AI agent. And the person who decided what it may do on its own was, quite often, a designer.",
    "contentMarkdown": "Your biryani arrives forty minutes late and cold. You open the app, start typing an angry message, and before you’ve even finished, a refund of ₹180 is already in your account. A polite note says sorry.\n\nNice. But stop for a second. Nobody at the company read your message. Something decided, on its own, that you deserved that refund, and how much. Who decided it was allowed to?\n\nThat “something” is an AI agent. And the person who decided what it may do on its own was, quite often, a designer.\n\n## How is an AI agent different from ChatGPT?\n\nA chatbot answers. An agent acts. When you ask ChatGPT something, you read the reply and decide what to do next. The refund agent above didn’t wait for you. It looked up your order, checked the delivery time, read the refund rules, decided on an amount and paid it.\n\n[[block:custom_html]]\n<figure class=\"my-8\"><svg viewBox=\"0 0 720 230\" role=\"img\" aria-labelledby=\"loop-t loop-d\" class=\"h-auto w-full\"><title id=\"loop-t\">How an AI agent works</title><desc id=\"loop-d\">A goal goes in. The agent plans, uses tools and checks its work, repeating until it is done. When it isn&#x27;t sure, it hands off to a person.</desc><rect x=\"0\" y=\"0\" width=\"720\" height=\"230\" rx=\"24\" fill=\"#f4f2fb\"></rect><g font-family=\"inherit\" font-size=\"17\" font-weight=\"600\" text-anchor=\"middle\"><rect x=\"24\" y=\"70\" width=\"110\" height=\"52\" rx=\"26\" fill=\"#fffc6a\"></rect><text x=\"79\" y=\"102\" fill=\"#132855\">Goal</text><rect x=\"174\" y=\"70\" width=\"110\" height=\"52\" rx=\"26\" fill=\"#fff\" stroke=\"#c9c2ee\"></rect><text x=\"229\" y=\"102\" fill=\"#132855\">Plan</text><rect x=\"324\" y=\"70\" width=\"130\" height=\"52\" rx=\"26\" fill=\"#fff\" stroke=\"#c9c2ee\"></rect><text x=\"389\" y=\"102\" fill=\"#132855\">Use tools</text><rect x=\"494\" y=\"70\" width=\"110\" height=\"52\" rx=\"26\" fill=\"#fff\" stroke=\"#c9c2ee\"></rect><text x=\"549\" y=\"102\" fill=\"#132855\">Check</text><rect x=\"634\" y=\"70\" width=\"70\" height=\"52\" rx=\"26\" fill=\"#132855\"></rect><text x=\"669\" y=\"102\" fill=\"#fff\">Done</text><rect x=\"430\" y=\"166\" width=\"238\" height=\"44\" rx=\"22\" fill=\"#fff\" stroke=\"#132855\" stroke-dasharray=\"5 5\"></rect><text x=\"549\" y=\"194\" fill=\"#132855\" font-size=\"16\">Not sure? Hand off to a person</text></g><g fill=\"none\" stroke=\"#132855\" stroke-width=\"2\" stroke-linecap=\"round\">\n\n</path><path d=\"M549 124v38\" stroke-dasharray=\"4 5\"></path><path d=\"M549 66 C549 30 229 30 229 66\" stroke-dasharray=\"4 5\"></path></g><text x=\"389\" y=\"28\" text-anchor=\"middle\" font-size=\"14\" fill=\"#4d5670\">not good enough yet? try again</text></svg><figcaption class=\"mt-3 text-center text-[15px] text-fg-2\">An agent works in a loop, and knows when to stop and ask.</figcaption></figure>\n[[/block]]\n\nNotice the dotted line at the bottom. A good agent knows when it should stop and pass the case to a person. A bad one refunds ₹18,000 instead of ₹180, with exactly the same confidence.\n\n| Aspect | Chatbot | AI agent |\n| :--- | :--- | :--- |\n| **You give it** | A question | A goal |\n| **It uses** | What it already knows | Tools: search, files, payments, other apps |\n| **Steps** | One reply | Several, in an order it decides |\n| **When unsure** | Answers anyway | Checks, or hands off to a person |\n\n## Why is agentic AI a design problem?\n\nBecause the hard questions are about trust, not buttons. Should the agent refund ₹180 on its own, but ask a person above ₹500? Should it tell you it’s an AI? What should it do when it’s only 70% sure the food was late?\n\nEngineers make an agent capable. Designers decide whether people can live with it. That’s why teams building AI products now look for designers who understand agents, not just screens.\n\n[[block:callout variant=\"white\" overline=\"If you learn better by doing\" title=\"This is the kind of thing we build in the studio.\" ctaText=\"See how the studio works\" ctaHref=\"/ai-programme\" imageSrc=\"/images/card-designers-ai-product-design-course-pune.jpg\" imageAlt=\"A designer at Studio Incubator, Pune\"]]\nTwelve weeks in Pune, in small pods, with Juily and JB in the room. No coding needed to start.\n[[/block]]\n\n## How much should an AI agent do on its own?\n\nIt depends on what’s at stake, and designers decide it task by task. Suggesting a reply is low risk; let it go ahead. Moving money, sharing someone’s data, anything that can’t be undone: those usually need a person to say yes.\n\nGetting that line right, on a real product with real people testing it, is a skill you only really learn by doing it.\n\n## Where do designers start with agentic AI?\n\nStart small: one agent, one job, one clear line it must not cross. Then hand it to a few friends and watch where it surprises you.\n\nNext time an app fixes something before you’ve finished complaining, you’ll know there’s a designer behind that decision. If you’d like to be that designer, have a look at how [our studio programme](/ai-programme) teaches it, or come and try it at a [free Saturday session](/book-a-session).",
    "faqs": [
      {
        "id": "faq-1",
        "question": "What is agentic AI in simple words?",
        "answer": "Agentic AI is AI that is given a goal rather than a single question. It plans the steps, uses tools, remembers what has happened, and acts on its own, checking with a person when it should."
      },
      {
        "id": "faq-2",
        "question": "Is ChatGPT an AI agent?",
        "answer": "On its own, a chat assistant mostly answers. It becomes agentic when it is given a goal, tools it can use and permission to take several steps before coming back to you."
      },
      {
        "id": "faq-3",
        "question": "What is the difference between generative AI and agentic AI?",
        "answer": "Generative AI creates content when you ask. Agentic AI uses that ability to get something done: it decides the next step, uses tools and acts, within limits someone has designed."
      },
      {
        "id": "faq-4",
        "question": "Do designers need to code to design AI agents?",
        "answer": "No. Designing an agent is mostly about deciding what it may do alone, when it must ask, how it explains itself and how it recovers. Agents can be prototyped with no-code tools."
      },
      {
        "id": "faq-5",
        "question": "Is agentic AI a good career move for UX and UI designers?",
        "answer": "Yes, for designers who like hard problems. Teams shipping AI agents need people who can design trust, hand-offs and failure."
      },
      {
        "id": "faq-6",
        "question": "Where can I learn agentic AI in Pune?",
        "answer": "Studio Incubator in Shivajinagar runs a 12-week, studio-led AI Product Design and Agentic AI programme. Cohort 1 starts on 4 January 2027 with 12 seats."
      }
    ],
    "tags": [
      "AI agents",
      "AI product design",
      "For designers"
    ],
    "authorEmail": "jgite@qquench.ai"
  },
  {
    "title": "RAG explained without code",
    "slug": "rag-explained-without-code",
    "categorySlug": "building-ai",
    "categoryName": "Building AI",
    "readingTime": "5 min read",
    "updatedDateText": "4 Nov 2026",
    "featuredImage": "/images/developer-ai-ml-ai-product-design-course-pune.jpg",
    "featuredImageAlt": "A developer working with an AI assistant on company documents",
    "inShortLabel": "In short · What is RAG?",
    "inShortText": "RAG (retrieval-augmented generation) means the AI looks things up before it answers. It finds the most relevant passages in your own documents, then writes its answer from them, ideally showing where each fact came from. Think of it as an open-book exam for AI.",
    "introProse": "It’s 9:40 pm and you’re planning a long weekend. You ask the HR chatbot how many leaves you have left. “You have 12 leaves remaining,” it says, with total confidence.\n\nNext morning, HR says 4.\n\nThe bot wasn’t lying. It answered from last year’s leave policy, the one it happened to find first. That one wrong document is what RAG is really about.",
    "contentMarkdown": "It’s 9:40 pm and you’re planning a long weekend. You ask the HR chatbot how many leaves you have left. “You have 12 leaves remaining,” it says, with total confidence.\n\nNext morning, HR says 4.\n\nThe bot wasn’t lying. It answered from last year’s leave policy, the one it happened to find first. That one wrong document is what RAG is really about.\n\n## What is RAG, in plain words?\n\nIt’s how an AI answers from your information instead of from memory. Ask that HR bot about leave, and a RAG system first searches the HR documents, picks the passages that seem to match, and only then writes a reply.\n\nWithout that step, the AI answers from whatever it learnt in training, which knows nothing about your company’s leave policy at all.\n\n## Why do AI products look things up before they answer?\n\nBecause it makes answers current, specific and checkable. It also gives the AI an honest way out: “I couldn’t find that in the policy”, instead of a made-up number.\n\n| Aspect | Without RAG | With RAG |\n| :--- | :--- | :--- |\n| **Knows** | Only what it was trained on | Your documents too |\n| **Up to date** | Frozen at training time | As current as your files |\n| **Shows sources** | No | Can point to the passage |\n| **When unsure** | May guess | Can say nothing was found |\n\n[[block:callout variant=\"white\" overline=\"If you’d like to build one yourself\" title=\"Our learners build assistants on real documents.\" ctaText=\"See how the studio works\" ctaHref=\"/ai-programme\" imageSrc=\"/images/card-developers-ai-product-design-course-pune.jpg\" imageAlt=\"A developer at Studio Incubator, Pune\"]]\nTwelve weeks in Pune, in small pods, with JB on the build side. No coding needed to start.\n[[/block]]\n\n## How can you tell when it looked up the wrong thing?\n\nLook at what it read, not just what it said. Our 12-leaves bot sounded perfect. The problem was the document behind the answer: last year’s policy sitting right next to this year’s.\n\nThe usual giveaways: the source it quotes doesn’t actually say that, the answer mixes two versions, or it’s very sure about something the documents never mention.\n\n## What should designers and product managers decide about RAG?\n\nThe decisions that matter most aren’t code. Which documents may the bot read, and which never? Does it show its source? What does it say when nothing matches? Who removes last year’s policy?\n\nGet those right and the 12-leaves surprise never happens. If you’d like to build an assistant like this on real documents, see how [our studio programme](/ai-programme) does it. And when you’re ready, read [how to test an AI feature before users do](/blog/how-to-evaluate-an-ai-feature).",
    "faqs": [
      {
        "id": "faq-1",
        "question": "What does RAG stand for?",
        "answer": "Retrieval-augmented generation. The AI retrieves relevant information first, then generates its answer from it."
      },
      {
        "id": "faq-2",
        "question": "Is RAG the same as training an AI on my data?",
        "answer": "No. RAG looks your documents up at the moment of each question. Training changes the model itself and is slower and costlier to update."
      },
      {
        "id": "faq-3",
        "question": "Why do RAG systems still give wrong answers?",
        "answer": "Usually because they found the wrong passage, an outdated version, or nothing relevant, and answered anyway. Checking what it retrieved finds most of these."
      },
      {
        "id": "faq-4",
        "question": "Do I need to code to build a RAG assistant?",
        "answer": "Not to start. No-code tools can connect an AI to a folder of documents, and the key decisions about sources and behaviour are design decisions."
      },
      {
        "id": "faq-5",
        "question": "Where is RAG used?",
        "answer": "Company help desks, HR and policy assistants, product documentation search, and any assistant that must answer from an organisation’s own information."
      },
      {
        "id": "faq-6",
        "question": "Where can I learn to build with RAG in Pune?",
        "answer": "Studio Incubator in Shivajinagar teaches RAG on real data in its 12-week AI Product Design and Agentic AI programme. Cohort 1 starts on 4 January 2027."
      }
    ],
    "tags": [
      "RAG",
      "AI assistants",
      "No code"
    ],
    "authorEmail": "jbhavsar@qquench.ai"
  },
  {
    "title": "AI product design vs UX design: what actually changes",
    "slug": "ai-product-design-vs-ux-design",
    "categorySlug": "careers",
    "categoryName": "Careers",
    "readingTime": "5 min read",
    "updatedDateText": "4 Nov 2026",
    "featuredImage": "/images/graphic-visual-designer-ai-product-design-course-pune.jpg",
    "featuredImageAlt": "A designer thinking through an AI product idea",
    "inShortLabel": "In short · What is the difference?",
    "inShortText": "UX design shapes screens and flows for software that does what it is told. AI product design adds a system that makes its own choices, so you also design how it behaves, how sure it is, and what happens when it is wrong. Most UX skills carry over; the new part is designing judgement.",
    "introProse": "You spent two weeks on that support screen. Clean layout, friendly microcopy, every edge case covered. The usability test went beautifully.\n\nThen it goes live, and a user forwards a screenshot to your manager. Your lovely screen is showing an AI reply that tells a customer, very politely, that their cancelled order is “on its way”.\n\nNothing on your screen was wrong. The words inside it were. And nobody had designed those.",
    "contentMarkdown": "You spent two weeks on that support screen. Clean layout, friendly microcopy, every edge case covered. The usability test went beautifully.\n\nThen it goes live, and a user forwards a screenshot to your manager. Your lovely screen is showing an AI reply that tells a customer, very politely, that their cancelled order is “on its way”.\n\nNothing on your screen was wrong. The words inside it were. And nobody had designed those.\n\n## What is the difference between AI product design and UX design?\n\nIn a normal app, everything the user sees was decided by someone on the team. In an AI product, some of it is decided by the AI itself, live, in front of the user.\n\nSo the designer’s job grows. You still design the screen. You also design what goes inside it: what the AI is allowed to say, when it should ask, and how it owns up when it gets something wrong.\n\n## Which UX skills carry over?\n\nGood news: nearly all of them. Research, journeys, information architecture, writing and testing matter more with AI, not less. You just point them at a new kind of material.\n\n| Aspect | UX design | AI product design |\n| :--- | :--- | :--- |\n| **You design** | Screens and flows | Screens, flows and the AI’s behaviour |\n| **Success means** | People finish the task | People finish it and trust the answer |\n| **Testing** | Usability sessions | Usability plus awkward, real-world questions |\n| **Failure looks like** | An error message | A confident wrong answer |\n\n[[block:callout variant=\"white\" overline=\"If you’d rather learn it on a real product\" title=\"Designers in our studio practise this every week.\" ctaText=\"See how the studio works\" ctaHref=\"/ai-programme\" imageSrc=\"/images/card-designers-ai-product-design-course-pune.jpg\" imageAlt=\"A designer at Studio Incubator, Pune\"]]\nTwelve weeks in Pune, in small pods, with real briefs. No coding needed to start.\n[[/block]]\n\n## What new questions does every AI feature raise?\n\nThe same handful, every time. What may it do without asking? How sure is it, and should the user see that? Where does its information come from? And when it’s wrong, like that cancelled order, how does the user find out and recover?\n\nNone of these has a screen-only answer, which is exactly why they’re fun. If agents are new to you, [this plain guide to agentic AI](/blog/what-is-agentic-ai) is a good place to start.\n\n## Is AI product design a good next step for UX designers?\n\nIf you’ve ever been the one fixing that screenshot, yes. Teams adding AI need people who can design trust and failure, and those are UX instincts.\n\nNext time an AI says something odd inside a screen you designed, you’ll know where to look. If you’d like to practise that on a real product, see how [our studio programme](/ai-programme) works, or take the [five-minute self-check](/self-check) first.",
    "faqs": [
      {
        "id": "faq-1",
        "question": "What does an AI product designer do?",
        "answer": "An AI product designer decides how an AI feature behaves: what it does on its own, what it asks, how it shows how sure it is, and how it recovers when it is wrong. They design the screens too."
      },
      {
        "id": "faq-2",
        "question": "Is AI product design the same as UX design?",
        "answer": "No. It builds on UX design and adds the AI’s behaviour, uncertainty and failure to what you design. Most UX skills carry over."
      },
      {
        "id": "faq-3",
        "question": "Do I need to code to become an AI product designer?",
        "answer": "No. You need to understand what AI can and can’t do, and to prototype and test with no-code tools. Coding helps but isn’t required."
      },
      {
        "id": "faq-4",
        "question": "Will AI replace UX designers?",
        "answer": "AI is changing what UX designers spend time on, not removing the need for them. Teams adding AI need people who can design trust, hand-offs and failure."
      },
      {
        "id": "faq-5",
        "question": "How long does it take to move from UX to AI product design?",
        "answer": "With a structured, hands-on programme, designers can design and test a working AI product in about 12 weeks."
      },
      {
        "id": "faq-6",
        "question": "Where can I learn AI product design in Pune?",
        "answer": "Studio Incubator in Shivajinagar runs a 12-week, studio-led AI Product Design and Agentic AI programme. Cohort 1 starts on 4 January 2027 with 12 seats."
      }
    ],
    "tags": [
      "AI product design",
      "UX careers",
      "For designers"
    ],
    "authorEmail": "jgite@qquench.ai"
  },
  {
    "title": "How to evaluate an AI feature before users do",
    "slug": "how-to-evaluate-an-ai-feature",
    "categorySlug": "building-ai",
    "categoryName": "Building AI",
    "readingTime": "5 min read",
    "updatedDateText": "4 Nov 2026",
    "featuredImage": "/images/qa-test-engineer-ai-product-design-course-pune.jpg",
    "featuredImageAlt": "A test engineer checking an AI feature",
    "inShortLabel": "In short · How do you evaluate an AI feature?",
    "inShortText": "You test it on realistic questions before real users see it, and again after every change. Start with a small set of real questions and good answers, add awkward cases, try to make it misbehave, then put limits around what it may do. The goal isn’t 100%; it’s knowing where it fails.",
    "introProse": "The demo went perfectly. The client asked five questions, the AI answered all five beautifully, and everyone went for chai feeling very pleased.\n\nLaunch day. The very first real customer types: “mera order kab aayega, its been 3 days yaar”. Hinglish, a typo, a bit of anger. The AI replies with a cheerful paragraph about the company’s return policy.\n\nNobody had tested that. Somebody should have.",
    "contentMarkdown": "The demo went perfectly. The client asked five questions, the AI answered all five beautifully, and everyone went for chai feeling very pleased.\n\nLaunch day. The very first real customer types: “mera order kab aayega, its been 3 days yaar”. Hinglish, a typo, a bit of anger. The AI replies with a cheerful paragraph about the company’s return policy.\n\nNobody had tested that. Somebody should have.\n\n## What does it mean to evaluate an AI feature?\n\nIt means checking how often the AI is right, safe and useful on the questions real people will actually ask, typos and Hinglish included. Normal software either works or it doesn’t. AI gives a slightly different answer each time, so you test it more like a new colleague than a calculator.\n\nAnd you keep testing. A small change that fixes one answer can quietly break three others.\n\n## What should a small team check first?\n\nFour checks, in this order, catch most of the trouble:\n\n| Aspect | What it is | What it catches |\n| :--- | :--- | :--- |\n| **1. Test set** | 30–50 real questions with good answers | Wrong or incomplete answers |\n| **2. Awkward cases** | Hinglish, typos, angry, off-topic | Answers that crumble on launch day |\n| **3. Red teaming** | Trying on purpose to make it misbehave | Leaks, unsafe advice, broken rules |\n| **4. Guardrails** | Limits on what it may say and do | Damage when it does go wrong |\n\n[[block:callout variant=\"white\" overline=\"If you’d like to practise this properly\" title=\"Every build in our studio gets tested like this.\" ctaText=\"See how the studio works\" ctaHref=\"/ai-programme\" imageSrc=\"/images/card-qa-ai-product-design-course-pune.jpg\" imageAlt=\"A QA engineer at Studio Incubator, Pune\"]]\nTwelve weeks in Pune, in small pods, building and breaking one real AI product. No coding needed to start.\n[[/block]]\n\n## Which numbers should you watch?\n\nKeep it simple: how often it’s right on your test set, how often it hands over to a person, whether its sources really say what it claims, and what customers complain about.\n\nDon’t chase 100%. An assistant that’s right most of the time and says “let me get someone” the rest is far better than one that’s always confident and sometimes very wrong.\n\n## Who should own AI evaluation in a team?\n\nEveryone owns a piece. QA brings the testing discipline, designers decide what a good answer looks like, and product decides which mistakes the business can live with. If you’re a QA engineer, your skills carry over almost completely.\n\nNext time a demo goes perfectly, you’ll know to ask: what happens with the first angry customer? If you’d like to practise that properly, see how [our studio programme](/ai-programme) runs it, or read [RAG explained without code](/blog/rag-explained-without-code) first.",
    "faqs": [
      {
        "id": "faq-1",
        "question": "What is an AI evaluation set?",
        "answer": "A list of realistic questions with known good answers. You run the AI against it before launch and after every change to see what improved or broke."
      },
      {
        "id": "faq-2",
        "question": "What is red teaming in AI?",
        "answer": "Deliberately trying to make an AI misbehave, such as leaking data, giving unsafe advice or ignoring its rules, so you can fix the weaknesses before real users find them."
      },
      {
        "id": "faq-3",
        "question": "What are AI guardrails?",
        "answer": "Limits on what an AI may say or do, such as topics it must refuse, actions that need a person’s approval, or data it may never show."
      },
      {
        "id": "faq-4",
        "question": "How many test questions do I need?",
        "answer": "Start with 30 to 50 real questions, including awkward ones. Add to the set every time you find a new failure."
      },
      {
        "id": "faq-5",
        "question": "Can QA engineers move into AI evaluation?",
        "answer": "Yes. Test design, edge cases and clear bug reports carry over directly. The new part is testing answers that vary each time."
      },
      {
        "id": "faq-6",
        "question": "Where can I learn AI evaluation in Pune?",
        "answer": "Studio Incubator in Shivajinagar teaches evaluation, red teaming and guardrails in its 12-week AI Product Design and Agentic AI programme. Cohort 1 starts on 4 January 2027."
      }
    ],
    "tags": [
      "AI evaluation",
      "Red teaming",
      "Guardrails"
    ],
    "authorEmail": "jbhavsar@qquench.ai"
  }
]

export async function ensureExactBlogsSeeded(force: boolean = false): Promise<void> {
  console.log('[ensureExactBlogsSeeded] Checking and synchronizing canonical blogs (force=' + force + ')...')

  for (const item of CANONICAL_BLOGS) {
    // 1. Ensure category exists
    await db
      .insert(blogCategories)
      .values({
        slug: item.categorySlug,
        name: item.categoryName,
        description: `Guides and analysis for ${item.categoryName}`,
      })
      .onConflictDoNothing()

    // 2. Resolve author from adminUsers
    const [author] = await db
      .select()
      .from(adminUsers)
      .where(ilike(adminUsers.email, item.authorEmail))
      .limit(1)

    const authorId = author?.id || null
    const authorName = author?.name || (item.authorEmail.includes('jgite') ? 'Juily Gite' : 'Jitendra Bhavsar (JB)')
    const authorRole = author?.jobTitle || (item.authorEmail.includes('jgite') ? 'Founder, Studio Incubator' : 'Co-faculty, AI build')
    const authorAvatarText = authorName ? authorName[0].toUpperCase() : 'J'
    const authorAvatarImage = author?.avatar || (item.authorEmail.includes('jgite') ? '/images/juily-gite.webp' : '/images/jitendra-bhavsar.webp')
    const authorBio = (author?.bio || '').replace(/\s*\[photo\]\s*$/i, '').trim()

    const tocItems = extractTocFromMarkdown(item.contentMarkdown)

    // 3. Upsert Blog Post
    const [existing] = await db
      .select({ id: blogPosts.id, contentMarkdown: blogPosts.contentMarkdown })
      .from(blogPosts)
      .where(eq(blogPosts.slug, item.slug))
      .limit(1)

    if (existing) {
      // Check if existing record has legacy obsolete content that needs one-time upgrade
      const hasObsoleteContent =
        existing.contentMarkdown?.includes('Five ingredients make something agentic') ||
        existing.contentMarkdown?.includes('<p>Notice the dotted line') ||
        (item.slug === 'what-is-agentic-ai' && !existing.contentMarkdown?.includes('| Aspect | Chatbot | AI agent |'))

      if (force || hasObsoleteContent) {
        await db
          .update(blogPosts)
          .set({
            title: item.title,
            categorySlug: item.categorySlug,
            authorUserId: authorId,
            authorName,
            authorRole,
            authorAvatarText,
            authorAvatarImage,
            authorBio,
            readingTime: item.readingTime,
            updatedDateText: item.updatedDateText,
            featuredImage: item.featuredImage,
            featuredImageAlt: item.featuredImageAlt,
            inShortLabel: item.inShortLabel,
            inShortText: item.inShortText,
            contentMarkdown: item.contentMarkdown,
            tocItems,
            faqs: item.faqs,
            tags: item.tags,
            status: 'published',
            publishedAt: new Date('2026-11-03T00:00:00.000Z'),
            updatedAt: new Date(),
          })
          .where(eq(blogPosts.id, existing.id))
        console.log(`[ensureExactBlogsSeeded] ✓ Upgraded: ${item.slug}`)
      } else {
        console.log(`[ensureExactBlogsSeeded] · Preserved CMS version: ${item.slug}`)
      }
    } else {
      await db.insert(blogPosts).values({
        slug: item.slug,
        title: item.title,
        categorySlug: item.categorySlug,
        authorUserId: authorId,
        authorName,
        authorRole,
        authorAvatarText,
        authorAvatarImage,
        authorBio,
        readingTime: item.readingTime,
        updatedDateText: item.updatedDateText,
        featuredImage: item.featuredImage,
        featuredImageAlt: item.featuredImageAlt,
        inShortLabel: item.inShortLabel,
        inShortText: item.inShortText,
        contentMarkdown: item.contentMarkdown,
        tocItems,
        faqs: item.faqs,
        tags: item.tags,
        status: 'published',
        publishedAt: new Date('2026-11-03T00:00:00.000Z'),
      })
      console.log(`[ensureExactBlogsSeeded] ✓ Inserted: ${item.slug}`)
    }

    if (item.introProse) {
      try {
        await db.execute(
          sql`UPDATE custom_blog_posts SET pre_text = ${item.introProse} WHERE slug = ${item.slug} AND (pre_text IS NULL OR pre_text = '');`
        )
      } catch {}
    }
  }

  console.log('[ensureExactBlogsSeeded] Canonical blogs sync finished.')
}
