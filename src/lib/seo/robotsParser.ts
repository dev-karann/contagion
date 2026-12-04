/**
 * Advanced Robots.txt Parser, Serializer & Crawler Knowledge Base
 * Supports bidirectional syncing:
 * 1. Raw robots.txt text -> Parse & extract to visual cards/toggles
 * 2. Visual card/toggle changes -> Serialize to clean, compliant robots.txt
 */

export type BotCategory = 'ai_search' | 'ai_training' | 'scrapers' | 'general' | 'custom'

export interface KnownBotDefinition {
  userAgent: string
  name: string
  provider: string
  category: BotCategory
  description: string
  defaultPolicy: 'allow' | 'disallow'
}

export const KNOWN_BOTS: KnownBotDefinition[] = [
  // --- AI Search & Discovery (Allowed for citations) ---
  {
    userAgent: 'OAI-SearchBot',
    name: 'OAI-SearchBot',
    provider: 'OpenAI (SearchGPT & ChatGPT Search)',
    category: 'ai_search',
    description: 'Crawls content for live search citations and direct answers in ChatGPT Search.',
    defaultPolicy: 'allow',
  },
  {
    userAgent: 'Google-Extended',
    name: 'Google-Extended',
    provider: 'Google (Gemini & AI Overviews)',
    category: 'ai_search',
    description: 'Used by Google to train Gemini models and power generative AI search summaries.',
    defaultPolicy: 'allow',
  },
  {
    userAgent: 'anthropic-ai',
    name: 'anthropic-ai',
    provider: 'Anthropic (Claude Search)',
    category: 'ai_search',
    description: 'Crawls content to ground Claude conversational answers with authoritative sources.',
    defaultPolicy: 'allow',
  },
  {
    userAgent: 'PerplexityBot',
    name: 'PerplexityBot',
    provider: 'Perplexity AI',
    category: 'ai_search',
    description: 'Crawls for live conversational answers and citation links in Perplexity search.',
    defaultPolicy: 'allow',
  },
  {
    userAgent: 'meta-externalagent',
    name: 'meta-externalagent',
    provider: 'Meta (Meta AI & Llama Search)',
    category: 'ai_search',
    description: 'Crawls web content to answer real-time queries in Meta AI across apps.',
    defaultPolicy: 'allow',
  },
  {
    userAgent: 'YouBot',
    name: 'YouBot',
    provider: 'You.com',
    category: 'ai_search',
    description: 'Web crawler for You.com multimodal AI search and citations.',
    defaultPolicy: 'allow',
  },
  {
    userAgent: 'Brave-SearchBot',
    name: 'Brave-SearchBot',
    provider: 'Brave Search',
    category: 'ai_search',
    description: 'Index crawler for Brave Search and its AI Summarizer.',
    defaultPolicy: 'allow',
  },
  {
    userAgent: 'Applebot',
    name: 'Applebot',
    provider: 'Apple (Siri & Spotlight)',
    category: 'ai_search',
    description: 'Powers web search, Siri suggestions, and Safari lookups on Apple devices.',
    defaultPolicy: 'allow',
  },

  // --- AI Training Scrapers (Blocked to prevent content scraping) ---
  {
    userAgent: 'GPTBot',
    name: 'GPTBot',
    provider: 'OpenAI (Model Training)',
    category: 'ai_training',
    description: 'Crawls web data to train future OpenAI foundation models.',
    defaultPolicy: 'disallow',
  },
  {
    userAgent: 'ClaudeBot',
    name: 'ClaudeBot',
    provider: 'Anthropic (Model Training)',
    category: 'ai_training',
    description: 'Gathers content to train Anthropic frontier models.',
    defaultPolicy: 'disallow',
  },
  {
    userAgent: 'Applebot-Extended',
    name: 'Applebot-Extended',
    provider: 'Apple (Model Training)',
    category: 'ai_training',
    description: 'Trains Apple Intelligence foundation models and Siri ML systems.',
    defaultPolicy: 'disallow',
  },
  {
    userAgent: 'Amazonbot',
    name: 'Amazonbot',
    provider: 'Amazon (Alexa & Bedrock)',
    category: 'ai_training',
    description: 'Crawls web content to build training sets for Amazon Bedrock and Alexa.',
    defaultPolicy: 'disallow',
  },
  {
    userAgent: 'Bytespider',
    name: 'Bytespider',
    provider: 'ByteDance (TikTok)',
    category: 'ai_training',
    description: 'High-frequency crawler used by TikTok and ByteDance LLM systems.',
    defaultPolicy: 'disallow',
  },
  {
    userAgent: 'CCBot',
    name: 'CCBot',
    provider: 'Common Crawl',
    category: 'ai_training',
    description: 'Open web crawler archive used by widespread machine learning projects.',
    defaultPolicy: 'disallow',
  },

  // --- Low Value / Aggressive Commercial Scrapers (Blocked) ---
  {
    userAgent: 'MJ12bot',
    name: 'MJ12bot',
    provider: 'Majestic SEO',
    category: 'scrapers',
    description: 'Aggressive commercial backlink crawler that consumes high host bandwidth.',
    defaultPolicy: 'disallow',
  },
  {
    userAgent: 'DotBot',
    name: 'DotBot',
    provider: 'Moz Open Site Explorer',
    category: 'scrapers',
    description: 'Third-party commercial SEO crawler collecting link profile data.',
    defaultPolicy: 'disallow',
  },
  {
    userAgent: 'BLEXBot',
    name: 'BLEXBot',
    provider: 'WebmeUp Crawler',
    category: 'scrapers',
    description: 'Commercial SEO analysis crawler with low index value.',
    defaultPolicy: 'disallow',
  },
  {
    userAgent: 'AhrefsBot',
    name: 'AhrefsBot',
    provider: 'Ahrefs',
    category: 'scrapers',
    description: 'Commercial competitive SEO data collection crawler.',
    defaultPolicy: 'disallow',
  },
  {
    userAgent: 'SemrushBot',
    name: 'SemrushBot',
    provider: 'Semrush',
    category: 'scrapers',
    description: 'Commercial competitive analysis and keyword ranking bot.',
    defaultPolicy: 'disallow',
  },
]

export interface RobotDirectiveRule {
  type: 'allow' | 'disallow'
  path: string
}

export interface RobotUserAgentBlock {
  id: string
  userAgent: string
  name: string
  provider?: string
  description?: string
  category: BotCategory
  rules: RobotDirectiveRule[]
  policy: 'allow' | 'disallow' | 'custom'
  isPreset: boolean
}

export interface ParsedRobotsData {
  rawText: string
  generalRules: RobotDirectiveRule[]
  blocks: RobotUserAgentBlock[]
  sitemaps: string[]
  unrecognizedLines: string[]
}

/**
 * Parses raw robots.txt text into structured visual blocks
 */
export function parseRobotsTxt(rawText: string): ParsedRobotsData {
  const lines = rawText.split('\n')
  const generalRules: RobotDirectiveRule[] = []
  const blocksMap = new Map<string, RobotUserAgentBlock>()
  const sitemaps: string[] = []
  const unrecognizedLines: string[] = []

  let currentUserAgents: string[] = []
  let currentRules: RobotDirectiveRule[] = []

  const commitBlock = () => {
    if (currentUserAgents.length === 0) return

    for (const agent of currentUserAgents) {
      if (agent === '*') {
        // Collect general rules
        for (const rule of currentRules) {
          if (!generalRules.some((r) => r.type === rule.type && r.path === rule.path)) {
            generalRules.push({ ...rule })
          }
        }
      } else {
        const known = KNOWN_BOTS.find(
          (b) => b.userAgent.toLowerCase() === agent.toLowerCase()
        )

        // Determine high-level policy
        let policy: 'allow' | 'disallow' | 'custom' = 'custom'
        if (currentRules.length === 1 && currentRules[0].type === 'allow' && currentRules[0].path === '/') {
          policy = 'allow'
        } else if (currentRules.length === 1 && currentRules[0].type === 'disallow' && currentRules[0].path === '/') {
          policy = 'disallow'
        } else if (currentRules.length === 0) {
          policy = 'allow'
        }

        const block: RobotUserAgentBlock = {
          id: agent.toLowerCase(),
          userAgent: known?.userAgent || agent,
          name: known?.name || agent,
          provider: known?.provider,
          description: known?.description,
          category: known?.category || 'custom',
          rules: [...currentRules],
          policy,
          isPreset: !!known,
        }

        blocksMap.set(agent.toLowerCase(), block)
      }
    }

    currentUserAgents = []
    currentRules = []
  }

  for (let rawLine of lines) {
    let line = rawLine.trim()

    // Skip empty lines or pure comment lines
    if (!line) {
      commitBlock()
      continue
    }

    if (line.startsWith('#')) {
      continue
    }

    // Strip inline comments
    const hashIndex = line.indexOf('#')
    if (hashIndex > -1) {
      line = line.substring(0, hashIndex).trim()
    }

    const colonIndex = line.indexOf(':')
    if (colonIndex === -1) {
      unrecognizedLines.push(line)
      continue
    }

    const directive = line.substring(0, colonIndex).trim().toLowerCase()
    const value = line.substring(colonIndex + 1).trim()

    if (directive === 'user-agent') {
      if (currentRules.length > 0) {
        commitBlock()
      }
      currentUserAgents.push(value)
    } else if (directive === 'allow') {
      currentRules.push({ type: 'allow', path: value || '/' })
    } else if (directive === 'disallow') {
      currentRules.push({ type: 'disallow', path: value || '' })
    } else if (directive === 'sitemap') {
      if (value && !sitemaps.includes(value)) {
        sitemaps.push(value)
      }
    } else {
      unrecognizedLines.push(line)
    }
  }

  // Commit last group if any
  commitBlock()

  // Ensure all known bots are present in the list even if not in raw text
  for (const known of KNOWN_BOTS) {
    if (!blocksMap.has(known.userAgent.toLowerCase())) {
      blocksMap.set(known.userAgent.toLowerCase(), {
        id: known.userAgent.toLowerCase(),
        userAgent: known.userAgent,
        name: known.name,
        provider: known.provider,
        description: known.description,
        category: known.category,
        rules: [{ type: known.defaultPolicy, path: '/' }],
        policy: known.defaultPolicy,
        isPreset: true,
      })
    }
  }

  // If generalRules has nothing, provide default
  if (generalRules.length === 0) {
    generalRules.push({ type: 'allow', path: '/' })
    generalRules.push({ type: 'disallow', path: '/admin/' })
    generalRules.push({ type: 'disallow', path: '/api/' })
    generalRules.push({ type: 'disallow', path: '/account/' })
  }

  return {
    rawText,
    generalRules,
    blocks: Array.from(blocksMap.values()),
    sitemaps,
    unrecognizedLines,
  }
}

/**
 * Serializes structured visual data back into clean, formatted robots.txt
 */
export function generateRobotsTxt({
  generalRules,
  blocks,
  sitemaps = [],
  canonicalBase = 'https://www.studioincubator.com',
}: {
  generalRules: RobotDirectiveRule[]
  blocks: RobotUserAgentBlock[]
  sitemaps?: string[]
  canonicalBase?: string
}): string {
  const lines: string[] = []

  lines.push('# ================================================================')
  lines.push('# Studio Incubator robots.txt')
  lines.push('# Dynamic AEO & Search Engine Crawler Policies')
  lines.push('# ================================================================')
  lines.push('')

  // 1. General search engine rules
  lines.push('User-agent: *')
  for (const rule of generalRules) {
    if (rule.type === 'allow') {
      lines.push(`Allow: ${rule.path}`)
    } else {
      lines.push(`Disallow: ${rule.path}`)
    }
  }
  lines.push('')

  // 2. AI Search & Discovery Bots
  const aiSearchBots = blocks.filter((b) => b.category === 'ai_search')
  if (aiSearchBots.length > 0) {
    lines.push('# AI Search / Discovery (Allowed for live answers & citations)')
    for (const bot of aiSearchBots) {
      lines.push(`User-agent: ${bot.userAgent}`)
      if (bot.policy === 'allow') {
        lines.push('Allow: /')
      } else if (bot.policy === 'disallow') {
        lines.push('Disallow: /')
      } else {
        for (const r of bot.rules) {
          lines.push(`${r.type === 'allow' ? 'Allow' : 'Disallow'}: ${r.path}`)
        }
      }
      lines.push('')
    }
  }

  // 3. AI Training Bots
  const aiTrainingBots = blocks.filter((b) => b.category === 'ai_training')
  if (aiTrainingBots.length > 0) {
    lines.push('# AI Training Bots (Content Scraping Protection)')
    for (const bot of aiTrainingBots) {
      lines.push(`User-agent: ${bot.userAgent}`)
      if (bot.policy === 'allow') {
        lines.push('Allow: /')
      } else if (bot.policy === 'disallow') {
        lines.push('Disallow: /')
      } else {
        for (const r of bot.rules) {
          lines.push(`${r.type === 'allow' ? 'Allow' : 'Disallow'}: ${r.path}`)
        }
      }
      lines.push('')
    }
  }

  // 4. Aggressive Scrapers
  const scraperBots = blocks.filter((b) => b.category === 'scrapers')
  if (scraperBots.length > 0) {
    lines.push('# Low Value / Aggressive Commercial Scrapers (Blocked)')
    for (const bot of scraperBots) {
      lines.push(`User-agent: ${bot.userAgent}`)
      if (bot.policy === 'allow') {
        lines.push('Allow: /')
      } else if (bot.policy === 'disallow') {
        lines.push('Disallow: /')
      } else {
        for (const r of bot.rules) {
          lines.push(`${r.type === 'allow' ? 'Allow' : 'Disallow'}: ${r.path}`)
        }
      }
      lines.push('')
    }
  }

  // 5. Custom Bots
  const customBots = blocks.filter((b) => b.category === 'custom')
  if (customBots.length > 0) {
    lines.push('# Custom Crawlers & User-Agents')
    for (const bot of customBots) {
      lines.push(`User-agent: ${bot.userAgent}`)
      if (bot.policy === 'allow') {
        lines.push('Allow: /')
      } else if (bot.policy === 'disallow') {
        lines.push('Disallow: /')
      } else {
        for (const r of bot.rules) {
          lines.push(`${r.type === 'allow' ? 'Allow' : 'Disallow'}: ${r.path}`)
        }
      }
      lines.push('')
    }
  }

  // 6. Sitemaps
  const cleanBase = canonicalBase.replace(/\/+$/, '')
  const defaultSitemap = `${cleanBase}/sitemap.xml`
  const allSitemaps = sitemaps.length > 0 ? sitemaps : [defaultSitemap]

  lines.push('# Sitemaps')
  for (const sm of allSitemaps) {
    lines.push(`Sitemap: ${sm}`)
  }

  return lines.join('\n').trim() + '\n'
}

/**
 * Recommended modern template with search bots allowed and training/scrapers blocked
 */
export const RECOMMENDED_ROBOTS_TXT_TEMPLATE = `User-agent: *
Allow: /
Disallow: /admin/
Disallow: /api/
Disallow: /account/
Disallow: /cdn-cgi/

# AI Search / Discovery (Allowed explicitly for live answer citations)
User-agent: OAI-SearchBot
Allow: /

User-agent: Google-Extended
Allow: /

User-agent: anthropic-ai
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: meta-externalagent
Allow: /

User-agent: YouBot
Allow: /

User-agent: Brave-SearchBot
Allow: /

User-agent: Applebot
Allow: /

# AI Training Bots (Blocked to prevent content scraping)
User-agent: GPTBot
Disallow: /

User-agent: ClaudeBot
Disallow: /

User-agent: Applebot-Extended
Disallow: /

User-agent: Amazonbot
Disallow: /

User-agent: Bytespider
Disallow: /

User-agent: CCBot
Disallow: /

# Low Value / Aggressive Scrapers (Blocked)
User-agent: MJ12bot
Disallow: /

User-agent: DotBot
Disallow: /

User-agent: BLEXBot
Disallow: /

User-agent: AhrefsBot
Disallow: /

User-agent: SemrushBot
Disallow: /

Sitemap: https://www.studioincubator.com/sitemap.xml
`
