import type postgres from 'postgres'

export async function ensureBlogSchema(sql: postgres.Sql): Promise<void> {
  // 1. Blog Categories Table
  await sql`
    CREATE TABLE IF NOT EXISTS custom_blog_categories (
      id SERIAL PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      description TEXT,
      parent_id INTEGER,
      display_order INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
      deleted_at TIMESTAMP
    );
  `
  await sql`ALTER TABLE custom_content_blocks ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP;`

  // Ensure parent_id column exists if table was already created
  await sql`
    ALTER TABLE custom_blog_categories 
    ADD COLUMN IF NOT EXISTS parent_id INTEGER REFERENCES custom_blog_categories(id) ON DELETE SET NULL;
  `

  // Seed default categories if not existing
  const categories = [
    { slug: 'agentic-ai', name: 'Agentic AI', display_order: 1 },
    { slug: 'building-ai', name: 'Building AI', display_order: 2 },
    { slug: 'careers', name: 'Careers', display_order: 3 },
    { slug: 'uiux', name: 'UI/UX', display_order: 4 },
    { slug: 'governance', name: 'Governance', display_order: 5 },
    { slug: 'pune', name: 'Pune', display_order: 6 },
  ]

  for (const cat of categories) {
    await sql`
      INSERT INTO custom_blog_categories (slug, name, display_order)
      VALUES (${cat.slug}, ${cat.name}, ${cat.display_order})
      ON CONFLICT (slug) DO NOTHING;
    `
  }

  // 1b. Blog Tags Table & Automatic Seed
  await sql`
    CREATE TABLE IF NOT EXISTS custom_blog_tags (
      id SERIAL PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL UNIQUE,
      description TEXT,
      display_order INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
      deleted_at TIMESTAMP
    );
  `
  await sql`ALTER TABLE custom_content_blocks ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP;`

  const defaultTags = [
    { slug: 'ai-agents', name: 'AI agents', order: 1 },
    { slug: 'ai-product-design', name: 'AI product design', order: 2 },
    { slug: 'for-designers', name: 'For designers', order: 3 },
    { slug: 'agentic-ai', name: 'Agentic AI', order: 4 },
    { slug: 'building-ai', name: 'Building AI', order: 5 },
    { slug: 'career-guide', name: 'Career Guide', order: 6 },
    { slug: 'tutorial', name: 'Tutorial', order: 7 },
    { slug: 'case-study', name: 'Case Study', order: 8 },
  ]

  for (const tag of defaultTags) {
    await sql`
      INSERT INTO custom_blog_tags (slug, name, display_order)
      VALUES (${tag.slug}, ${tag.name}, ${tag.order})
      ON CONFLICT DO NOTHING;
    `
  }

  // 2. Blog Posts Table
  await sql`
    CREATE TABLE IF NOT EXISTS custom_blog_posts (
      id SERIAL PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      category_slug TEXT NOT NULL DEFAULT 'agentic-ai',
      status TEXT NOT NULL DEFAULT 'published',
      published_at TIMESTAMP DEFAULT NOW(),
      updated_date_text TEXT DEFAULT '3 Nov 2026',
      reading_time TEXT DEFAULT '4 min read',

      -- Author Block
      author_name TEXT NOT NULL DEFAULT 'Juily Gite',
      author_role TEXT DEFAULT 'Faculty & Design Lead',
      author_avatar_text TEXT DEFAULT 'J',
      author_avatar_image TEXT,

      -- Featured Media & In-Short Box
      featured_image TEXT DEFAULT '/images/ux-ui-designer-ai-product-design-course-pune.jpg',
      featured_image_alt TEXT DEFAULT 'What is agentic AI - A plain guide for designers',
      in_short_label TEXT DEFAULT 'In short · What is agentic AI?',
      in_short_text TEXT NOT NULL,

      -- Dynamic Middle Body & Shortcodes
      content_markdown TEXT NOT NULL,
      content_html TEXT,
      toc_items JSONB NOT NULL DEFAULT '[]'::jsonb,

      -- Bottom Blocks
      faqs JSONB NOT NULL DEFAULT '[]'::jsonb,
      next_in_series_title TEXT DEFAULT 'Coming next in this series',
      next_in_series_href TEXT DEFAULT '/ai-programme',
      tags JSONB NOT NULL DEFAULT '["AI agents","AI product design","For designers"]'::jsonb,

      -- Metrics
      view_count INTEGER NOT NULL DEFAULT 0,
      likes_count INTEGER NOT NULL DEFAULT 0,

      -- SEO Overrides
      meta_title TEXT,
      meta_description TEXT,
      og_image TEXT,
      canonical_url TEXT,

      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
      deleted_at TIMESTAMP
    );
  `
  await sql`ALTER TABLE custom_content_blocks ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP;`

  // 3. Ensure uuid column exists on custom_blog_posts and backfill
  await sql`
    ALTER TABLE custom_blog_posts 
    ADD COLUMN IF NOT EXISTS uuid TEXT UNIQUE;
  `
  await sql`
    ALTER TABLE custom_blog_posts 
    ADD COLUMN IF NOT EXISTS author_bio TEXT;
  `
  await sql`
    ALTER TABLE custom_blog_posts 
    ADD COLUMN IF NOT EXISTS author_user_id INTEGER REFERENCES custom_admin_users(id) ON DELETE SET NULL;
  `
  await sql`
    ALTER TABLE custom_blog_posts 
    ADD COLUMN IF NOT EXISTS pre_text TEXT;
  `
  await sql`
    ALTER TABLE custom_blog_posts 
    ADD COLUMN IF NOT EXISTS keywords TEXT;
  `
  await sql`
    ALTER TABLE custom_blog_posts 
    ADD COLUMN IF NOT EXISTS faq_title TEXT;
  `
  await sql`
    ALTER TABLE custom_blog_posts 
    ADD COLUMN IF NOT EXISTS sidebar_cohort_override JSONB DEFAULT NULL;
  `
  await sql`
    ALTER TABLE custom_blog_posts 
    ADD COLUMN IF NOT EXISTS show_featured_image_on_page BOOLEAN NOT NULL DEFAULT true;
  `
  await sql`
    ALTER TABLE custom_blog_posts 
    ADD COLUMN IF NOT EXISTS show_pre_text_on_page BOOLEAN NOT NULL DEFAULT true;
  `
  await sql`
    ALTER TABLE custom_blog_posts 
    ADD COLUMN IF NOT EXISTS show_in_short_on_page BOOLEAN NOT NULL DEFAULT true;
  `
  await sql`
    ALTER TABLE custom_blog_posts 
    ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP DEFAULT NULL;
  `
  await sql`
    UPDATE custom_blog_posts 
    SET uuid = gen_random_uuid()::text 
    WHERE uuid IS NULL;
  `

  // 4. Content Blocks Table (Site-Wide Reusable Components)
  await sql`
    CREATE TABLE IF NOT EXISTS custom_content_blocks (
      id SERIAL PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'CTA',
      block_mode TEXT NOT NULL DEFAULT 'global_synced',
      component_type TEXT NOT NULL DEFAULT 'callout',
      description TEXT,
      props JSONB NOT NULL DEFAULT '{}'::jsonb,
      content_body TEXT,
      is_system BOOLEAN NOT NULL DEFAULT false,
      display_order INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
      deleted_at TIMESTAMP
    );
  `
  await sql`ALTER TABLE custom_content_blocks ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP;`

  // Seed default system blocks
  const defaultBlocks = [
    {
      slug: 'cohort-1-launch',
      name: 'Cohort 1 Launch Callout (White)',
      category: 'Admissions',
      block_mode: 'global_synced',
      component_type: 'callout',
      description: 'Primary course promotion block with 12-week details and syllabus link.',
      props: {
        variant: 'white',
        overline: 'Learn it by building it',
        title: 'Build your own AI agent in 12 weeks, in Pune.',
        ctaText: 'See the programme',
        ctaHref: '/ai-programme',
        imageSrc: '/images/card-designers-ai-product-design-course-pune.jpg',
        imageAlt: 'A designer at Studio Incubator, Pune',
      },
      content_body: 'Studio-led, faculty in the room, no coding to start. Cohort 1 begins {{cohort_start_date}}, with {{seat_capacity}} seats.',
      is_system: true,
      display_order: 1,
    },
    {
      slug: 'fee-credit-banner',
      name: 'Fee Credit ₹2,000 Callout (Navy)',
      category: 'CTA',
      block_mode: 'global_synced',
      component_type: 'callout',
      description: 'Universal student account onboarding CTA with fee credit incentive.',
      props: {
        variant: 'navy',
        overline: 'Before you pay a rupee',
        title: 'Create a free account and get ₹2,000 credit.',
        ctaText: 'Create free account',
        ctaHref: '/create-account',
      },
      content_body: 'See the full module plan, take the five-minute self-check, and earn up to ₹8,000 in credits towards your fee.',
      is_system: true,
      display_order: 2,
    },
    {
      slug: 'takeaways',
      name: 'Key Takeaways Summary Card',
      category: 'Summary',
      block_mode: 'local_template',
      component_type: 'takeaways',
      description: 'Key takeaways bullet summary block for article insights.',
      props: {
        title: 'Key takeaways',
      },
      content_body: '- Agentic AI is given a goal and acts; a chatbot mostly answers.\n- Goal, tools, memory, steps and hand-offs make something an agent.\n- Designing an agent is designing trust: what it may do, when it asks, how it recovers.\n- You don\'t need to code to design or prototype one.',
      is_system: true,
      display_order: 3,
    },
    {
      slug: 'custom-callout',
      name: 'Custom Callout Box (Editable)',
      category: 'Callout',
      block_mode: 'local_template',
      component_type: 'callout',
      description: 'Editable highlight card where authors customize text per article.',
      props: {
        variant: 'white',
        overline: 'Key Insight',
        title: 'Important Topic Takeaway',
        ctaText: 'Learn more',
        ctaHref: '/',
      },
      content_body: 'Add your article-specific callout description and details here.',
      is_system: true,
      display_order: 4,
    },
  ]

  for (const block of defaultBlocks) {
    await sql`
      INSERT INTO custom_content_blocks (
        slug, name, category, block_mode, component_type, description, props, content_body, is_system, display_order
      )
      VALUES (
        ${block.slug},
        ${block.name},
        ${block.category},
        ${block.block_mode},
        ${block.component_type},
        ${block.description},
        ${JSON.stringify(block.props)}::jsonb,
        ${block.content_body},
        ${block.is_system},
        ${block.display_order}
      )
      ON CONFLICT (slug) DO NOTHING;
    `
  }

  // Ensure legacy static dates in system blocks are updated to dynamic variables
  try {
    await sql`
      UPDATE custom_content_blocks
      SET content_body = 'Studio-led, faculty in the room, no coding to start. Cohort 1 begins {{cohort_start_date}}, with {{seat_capacity}} seats.'
      WHERE slug = 'cohort-1-launch' AND (content_body LIKE '%4 Jan 2027%' OR content_body LIKE '%4 Jan%');
    `
  } catch (err) {
    console.warn('[ensureBlogSchema] Failed to update legacy block variables:', err)
  }

  // Ensure blog post authors are synchronized with team credentials (avatar, role, bio)
  try {
    await sql`
      UPDATE custom_blog_posts bp
      SET
        author_avatar_image = au.avatar,
        author_role = COALESCE(au.job_title, bp.author_role),
        author_bio = COALESCE(au.bio, bp.author_bio)
      FROM custom_admin_users au
      WHERE (bp.author_user_id = au.id OR LOWER(TRIM(bp.author_name)) = LOWER(TRIM(au.name)))
        AND au.avatar IS NOT NULL;
    `
  } catch (err) {
    console.warn('[ensureBlogSchema] Failed to sync author credentials to blog posts:', err)
  }

  // Seed default article: what-is-agentic-ai
  const defaultMarkdown = `## How is an AI agent different from ChatGPT?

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

[[block:fee-credit-banner]]

## Where do designers start with agentic AI?

Reading gets you the words. Building gets you the judgement. The fastest way to understand agents is to make a small one, test it on tricky cases and watch where it fails. That's exactly how we teach it, in pods of four in our [Shivajinagar studio](/ai-course-in-pune), ending with a working AI product you defend before a panel. See what that looks like in our [capstone walkthrough](/student-work).

Not sure it's for you yet? Try the [five-minute self-check](/self-check), or come to a [free Saturday session](/book-a-session) and build something in two hours.`

  const defaultTocs = [
    { id: 'different-from-chatgpt', title: 'How is an AI agent different from ChatGPT?', level: 2 },
    { id: 'design-problem', title: 'Why is agentic AI a design problem?', level: 2 },
    { id: 'autonomy-ladder', title: 'How much should an AI agent do on its own?', level: 2 },
    { id: 'key-takeaways', title: 'Key takeaways', level: 2 },
    { id: 'where-to-start', title: 'Where do designers start with agentic AI?', level: 2 },
    { id: 'faqs', title: 'Questions about agentic AI', level: 2 },
  ]

  const defaultFaqs = [
    {
      id: 'what-is-agentic-ai-in-simple-words',
      question: 'What is agentic AI in simple words?',
      answer:
        'Agentic AI is AI that is given a goal rather than a single question. It plans the steps, uses tools such as search, files or other apps, remembers what has happened, and acts on its own, checking with a person when it should.',
    },
    {
      id: 'is-chatgpt-an-ai-agent',
      question: 'Is ChatGPT an AI agent?',
      answer:
        'On its own, a chat assistant mostly answers. It becomes agentic when it is given a goal, tools it can use and permission to take several steps before coming back to you.',
    },
    {
      id: 'difference-generative-ai-agentic-ai',
      question: 'What is the difference between generative AI and agentic AI?',
      answer:
        'Generative AI creates content, such as text, images or code, when you ask. Agentic AI uses that ability to get something done: it decides the next step, uses tools and acts, within limits someone has designed.',
    },
    {
      id: 'do-designers-need-to-code',
      question: 'Do designers need to code to design AI agents?',
      answer:
        'No. Designing an agent is mostly about deciding what it may do alone, when it must ask, how it explains itself and how it recovers. Agents can be prototyped with no-code tools such as n8n.',
    },
    {
      id: 'is-agentic-ai-good-career-move',
      question: 'Is agentic AI a good career move for UX and UI designers?',
      answer:
        'Yes, for designers who like hard problems. Teams shipping AI agents need people who can design trust, hand-offs and failure, and those are UX skills applied to a new kind of product.',
    },
    {
      id: 'where-can-i-learn-agentic-ai-in-pune',
      question: 'Where can I learn agentic AI in Pune?',
      answer:
        'Studio Incubator in Shivajinagar, Pune, runs a 12-week, studio-led AI Product Design and Agentic AI programme. Cohort 1 starts on 4 January 2027 with 12 seats, and no coding is needed to start.',
    },
    {
      id: 'how-much-does-the-programme-cost',
      question: 'How much does the agentic AI programme cost?',
      answer:
        'The full fee is ₹1,50,000. For Cohort 1, paying in one go, credits and a merit scholarship can bring it down to as little as ₹1,00,000. Instalments are at the launch fee of ₹1,30,000 (₹10,000 seat booking + 4 cheques of ₹30,000).',
    },
  ]

  await sql`
    INSERT INTO custom_blog_posts (
      slug,
      title,
      category_slug,
      status,
      updated_date_text,
      reading_time,
      author_name,
      author_avatar_text,
      featured_image,
      in_short_label,
      in_short_text,
      content_markdown,
      toc_items,
      faqs,
      tags
    )
    VALUES (
      'what-is-agentic-ai',
      'What is agentic AI? A plain guide for designers',
      'agentic-ai',
      'published',
      '3 Nov 2026',
      '4 min read',
      'Juily Gite',
      'J',
      '/images/ux-ui-designer-ai-product-design-course-pune.jpg',
      'In short · What is agentic AI?',
      'Agentic AI is AI that is given a goal, not just a question. It plans the steps, uses tools, remembers what has happened and acts on its own, checking in with a person when it should. For designers, the job shifts from designing screens to designing what the AI is allowed to do.',
      ${defaultMarkdown},
      ${JSON.stringify(defaultTocs)}::jsonb,
      ${JSON.stringify(defaultFaqs)}::jsonb,
      '["AI agents", "AI product design", "For designers"]'::jsonb
    )
    ON CONFLICT (slug) DO NOTHING;
  `

  // One-time development cleanup: update any existing articles to clean [[block:...]] syntax
  const existingPostsWithLegacyBlocks = await sql<{ id: number; content_markdown: string }[]>`
    SELECT id, content_markdown FROM custom_blog_posts WHERE content_markdown LIKE '%:::%'
  `

  for (const post of existingPostsWithLegacyBlocks) {
    let updated = post.content_markdown

    // Replace Navy Callout (Fee credit banner)
    updated = updated.replace(
      /:::callout\{[^}]*variant=["']navy["'][^}]*\}[\s\S]*?:::/g,
      '[[block:fee-credit-banner]]'
    )

    // Replace White / Cohort Callout
    updated = updated.replace(
      /:::callout\{[^}]*variant=["']white["'][^}]*\}[\s\S]*?:::/g,
      '[[block:cohort-1-launch]]'
    )

    // Replace any remaining Callout
    updated = updated.replace(
      /:::callout\{[^}]*\}[\s\S]*?:::/g,
      '[[block:cohort-1-launch]]'
    )

    // Replace Takeaways
    updated = updated.replace(
      /:::takeaways\{[^}]*\}[\s\S]*?:::/g,
      '[[block:takeaways title="Key takeaways"]]\n- Agentic AI is given a goal and acts; a chatbot mostly answers.\n- Goal, tools, memory, steps and hand-offs make something an agent.\n- Designing an agent is designing trust: what it may do, when it asks, how it recovers.\n- You don\'t need to code to design or prototype one.\n[[/block]]'
    )

    if (updated !== post.content_markdown) {
      await sql`
        UPDATE custom_blog_posts
        SET content_markdown = ${updated}
        WHERE id = ${post.id}
      `
    }
  }

  // Cleanup dummy "Summary of [Title]" placeholders so rich content fallback is used
  await sql`
    UPDATE custom_blog_posts
    SET in_short_text = ''
    WHERE in_short_text ILIKE 'Summary of %' OR in_short_text ILIKE 'In short · %';
  `

  // Backfill any distinct tags already assigned on non-trashed posts into custom_blog_tags
  try {
    const postTagRows = await sql<{ tags: unknown }[]>`
      SELECT tags FROM custom_blog_posts WHERE status != 'trash';
    `
    const discoveredTags = new Set<string>()
    for (const row of postTagRows) {
      if (Array.isArray(row.tags)) {
        for (const t of row.tags) {
          if (typeof t === 'string' && t.trim()) {
            discoveredTags.add(t.trim())
          }
        }
      }
    }
    let nextOrder = 10
    for (const tagName of discoveredTags) {
      const slug = tagName
        .toLowerCase()
        .replace(/[^\w\s-]/g, '')
        .trim()
        .replace(/\s+/g, '-')
      if (!slug) continue
      await sql`
        INSERT INTO custom_blog_tags (slug, name, display_order)
        VALUES (${slug}, ${tagName}, ${nextOrder++})
        ON CONFLICT DO NOTHING;
      `
    }
  } catch (err) {
    console.warn('[ensureBlogSchema] Tag registry backfill skipped:', err)
  }
}
