export interface BlogArticle {
  slug: string
  href?: string
  category: 'Agentic AI' | 'Building AI' | 'Careers' | 'UI/UX' | 'Governance' | 'Pune'
  readTime: string
  title: string
  description: string
  published: boolean
  ctaText?: string
}

export const BLOG_CATEGORIES = [
  'Agentic AI',
  'Building AI',
  'Careers',
  'UI/UX',
  'Governance',
  'Pune',
] as const

export type BlogCategoryType = (typeof BLOG_CATEGORIES)[number]

export const BLOG_ARTICLES: BlogArticle[] = [
  {
    slug: 'what-is-agentic-ai',
    href: '/post/what-is-agentic-ai',
    category: 'Agentic AI',
    readTime: '4 min read',
    title: 'What is agentic AI? A plain guide for designers',
    description:
      'Agents, tools, memory and hand-offs explained without code, and what changes for the people who design them.',
    published: true,
    ctaText: 'Read the guide →',
  },
  {
    slug: 'rag-explained-without-code',
    category: 'Building AI',
    readTime: 'Coming soon',
    title: 'RAG explained without code',
    description:
      "Why AI products look things up before they answer, and how to tell when they've looked up the wrong thing.",
    published: false,
  },
  {
    slug: 'ai-product-design-vs-ux-design',
    category: 'Careers',
    readTime: 'Coming soon',
    title: 'AI product design vs UX design: what actually changes',
    description:
      "The skills that carry over, the ones that don't, and the new questions every AI feature raises.",
    published: false,
  },
  {
    slug: 'how-to-evaluate-an-ai-feature-before-users-do',
    category: 'Building AI',
    readTime: 'Coming soon',
    title: 'How to evaluate an AI feature before users do',
    description:
      'Evaluation sets, red teaming and guardrails, in the order a small team can actually manage.',
    published: false,
  },
  {
    slug: 'ai-tools-for-ui-design',
    category: 'UI/UX',
    readTime: 'Coming soon',
    title: 'AI tools for UI design: where they help and where Figma still wins',
    description:
      "A working designer's view of AI UI tools, and how to use them without losing your judgement.",
    published: false,
  },
  {
    slug: 'laid-off-from-ux-practical-next-step',
    category: 'Careers',
    readTime: 'Coming soon',
    title: 'Laid off from UX? A practical next step into AI product work',
    description:
      'How to turn three to eight years of UX experience into AI product work you can show in twelve weeks.',
    published: false,
  },
  {
    slug: 'ai-governance-for-product-teams-in-india',
    category: 'Governance',
    readTime: 'Coming soon',
    title: 'AI governance for product teams in India',
    description:
      "What NIST AI RMF, ISO/IEC 42001 and India's own rules mean for a team shipping AI features.",
    published: false,
  },
  {
    slug: 'choosing-an-offline-ai-course-in-pune',
    category: 'Pune',
    readTime: 'Coming soon',
    title: 'Choosing an offline AI course in Pune: a checklist',
    description:
      'Five questions to ask any course before you pay, and why building something real matters most.',
    published: false,
  },
]
