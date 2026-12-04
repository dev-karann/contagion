/**
 * Complete MCP Tools Manifest for Studio Incubator AI Gateway
 * Exports tool definitions with comprehensive JSON schemas for Claude Desktop, Cursor, and AGY.
 */

export const MCP_TOOLS_MANIFEST = [
  // --- BLOGS ---
  {
    name: 'list_blogs',
    description: 'Browse, search, and filter existing blog articles with status, category, and keyword filters.',
    inputSchema: {
      type: 'object',
      properties: {
        search: { type: 'string', description: 'Search query matching title or summary' },
        categorySlug: { type: 'string', description: 'Filter by category slug (e.g. "agentic-ai", "building-ai")' },
        status: { type: 'string', enum: ['all', 'draft', 'published', 'scheduled', 'archived'], description: 'Filter by article status' },
        limit: { type: 'number', description: 'Number of articles to return (max 50, default 20)' },
        offset: { type: 'number', description: 'Pagination offset' },
      },
    },
  },
  {
    name: 'get_blog',
    description: 'Inspect a single blog article in full detail, including raw Markdown, FAQs, SEO metadata, and embedded shortcodes.',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'number', description: 'Numeric article ID' },
        uuid: { type: 'string', description: 'Article UUID' },
        slug: { type: 'string', description: 'Article slug (e.g. "what-is-agentic-ai")' },
      },
    },
  },
  {
    name: 'create_blog',
    description: 'Create a new blog article. Status defaults to "draft". Validates embedded [[block:...]] shortcodes and auto-generates Table of Contents.',
    inputSchema: {
      type: 'object',
      required: ['title', 'inShortText', 'contentMarkdown'],
      properties: {
        title: { type: 'string', description: 'Article title' },
        slug: { type: 'string', description: 'Custom URL slug (auto-generated from title if omitted)' },
        categorySlug: { type: 'string', description: 'Category slug (e.g. "agentic-ai", "building-ai")' },
        status: { type: 'string', enum: ['draft', 'published', 'scheduled'], description: 'Article status (defaults to "draft")' },
        scheduledAt: { type: 'string', description: 'ISO timestamp if status="scheduled" (e.g. "2027-01-15T09:00:00Z")' },
        inShortText: { type: 'string', description: '2-3 punchy sentences summarizing why this article matters' },
        contentMarkdown: { type: 'string', description: 'Full Markdown prose including ## headings and [[block:...]] shortcodes' },
        featuredImage: { type: 'string', description: 'Featured image URL (e.g. /uploads/blog-assets/...)' },
        featuredImageAlt: { type: 'string', description: 'Alt text for featured image' },
        showFeaturedImageOnPage: { type: 'boolean', description: 'Whether to render featured image on article page header (default true). Set false to keep image for social cards and SEO only.' },
        showPreTextOnPage: { type: 'boolean', description: 'Whether to show pre-text opening hook on article page (default true). Set false to completely remove it from the page.' },
        showInShortOnPage: { type: 'boolean', description: 'Whether to show In Short summary card on article page (default true). Set false to completely remove it from the page.' },
        faqs: {
          type: 'array',
          description: '3 to 6 structured FAQ items',
          items: {
            type: 'object',
            required: ['question', 'answer'],
            properties: {
              question: { type: 'string' },
              answer: { type: 'string' },
            },
          },
        },
        tags: { type: 'array', items: { type: 'string' }, description: 'Topic tags (e.g. ["AI agents", "AI product design"])' },
        metaTitle: { type: 'string', description: 'SEO title tag (defaults to article title)' },
        metaDescription: { type: 'string', description: 'SEO meta description (defaults to inShortText)' },
        authorName: { type: 'string', description: 'Author name (defaults to Juily Gite)' },
        authorRole: { type: 'string', description: 'Author designation (defaults to Faculty & Design Lead)' },
      },
    },
  },
  {
    name: 'update_blog',
    description: 'Update content, metadata, FAQs, or SEO parameters of an existing blog article.',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'number', description: 'Article numeric ID' },
        uuid: { type: 'string', description: 'Article UUID' },
        slug: { type: 'string', description: 'Article slug' },
        title: { type: 'string', description: 'Updated title' },
        inShortText: { type: 'string', description: 'Updated summary' },
        contentMarkdown: { type: 'string', description: 'Updated Markdown body' },
        categorySlug: { type: 'string', description: 'Updated category' },
        featuredImage: { type: 'string', description: 'Updated featured image URL' },
        featuredImageAlt: { type: 'string', description: 'Updated image alt text' },
        showFeaturedImageOnPage: { type: 'boolean', description: 'Whether to render featured image on article page header' },
        showPreTextOnPage: { type: 'boolean', description: 'Whether to show pre-text opening hook on article page' },
        showInShortOnPage: { type: 'boolean', description: 'Whether to show In Short summary card on article page' },
        status: { type: 'string', enum: ['draft', 'published', 'scheduled', 'archived'] },
        faqs: {
          type: 'array',
          items: {
            type: 'object',
            required: ['question', 'answer'],
            properties: {
              question: { type: 'string' },
              answer: { type: 'string' },
            },
          },
        },
        tags: { type: 'array', items: { type: 'string' } },
        metaTitle: { type: 'string' },
        metaDescription: { type: 'string' },
      },
    },
  },
  {
    name: 'publish_blog',
    description: 'Transition an existing draft or scheduled article to live published status on the website.',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'number' },
        uuid: { type: 'string' },
        slug: { type: 'string' },
      },
    },
  },
  {
    name: 'schedule_blog',
    description: 'Schedule an article for future automatic publication at a designated ISO timestamp.',
    inputSchema: {
      type: 'object',
      required: ['scheduledAt'],
      properties: {
        id: { type: 'number' },
        uuid: { type: 'string' },
        slug: { type: 'string' },
        scheduledAt: { type: 'string', description: 'Target ISO-8601 timestamp (e.g. 2027-01-12T09:00:00Z)' },
      },
    },
  },
  {
    name: 'delete_blog',
    description: 'Permanently delete an article from the database.',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'number' },
        uuid: { type: 'string' },
        slug: { type: 'string' },
      },
    },
  },
  {
    name: 'audit_blog',
    description: 'Audit an existing blog article against the Studio Incubator 13-point design and editorial contract. Returns compliance score (0-100), letter grade (A/B/C/D), critical issues, and actionable suggestions.',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'number', description: 'Article ID' },
        uuid: { type: 'string', description: 'Article UUID' },
        slug: { type: 'string', description: 'Article slug (e.g. "what-is-agentic-ai")' },
      },
    },
  },
  {
    name: 'update_blog_faqs',
    description: 'Surgically update or append structured FAQs to an existing article without modifying the markdown prose body.',
    inputSchema: {
      type: 'object',
      required: ['faqs'],
      properties: {
        id: { type: 'number', description: 'Article ID' },
        uuid: { type: 'string', description: 'Article UUID' },
        slug: { type: 'string', description: 'Article slug' },
        faqs: {
          type: 'array',
          description: 'Array of FAQ items to set for this article',
          items: {
            type: 'object',
            required: ['question', 'answer'],
            properties: {
              question: { type: 'string', description: 'Frequently asked question' },
              answer: { type: 'string', description: 'Concise, practical answer' },
            },
          },
        },
      },
    },
  },
  {
    name: 'regenerate_blog_section',
    description: 'Surgically rewrite, enhance, or inject a single section in the article body without rewriting the entire post.',
    inputSchema: {
      type: 'object',
      required: ['sectionHeading', 'newSectionMarkdown'],
      properties: {
        id: { type: 'number', description: 'Article ID' },
        uuid: { type: 'string', description: 'Article UUID' },
        slug: { type: 'string', description: 'Article slug' },
        sectionHeading: { type: 'string', description: 'Target ## heading text to replace or append' },
        newSectionMarkdown: { type: 'string', description: 'New markdown prose and components for this section' },
      },
    },
  },

  // --- COMPONENTS ---
  {
    name: 'list_components',
    description: 'List all reusable components, synced CTAs, takeaways, and callout blocks, including ready-to-copy [[block:...]] shortcode snippets.',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
  {
    name: 'get_component',
    description: 'Inspect a single component schema, default props, and active articles using it.',
    inputSchema: {
      type: 'object',
      required: ['slug'],
      properties: {
        slug: { type: 'string', description: 'Component slug (e.g. "cohort-1-launch", "fee-credit-banner")' },
      },
    },
  },
  {
    name: 'create_component',
    description: 'Register a new reusable content component archetype (callout, takeaways, quote, stat_grid, custom_html).',
    inputSchema: {
      type: 'object',
      required: ['name'],
      properties: {
        slug: { type: 'string', description: 'Unique shortcode slug' },
        name: { type: 'string', description: 'Human-readable component name' },
        category: { type: 'string', enum: ['CTA', 'Summary', 'Admissions', 'Testimonial', 'Media', 'Custom HTML'] },
        blockMode: { type: 'string', enum: ['global_synced', 'local_template'], description: 'global_synced edits everywhere; local_template prefills text' },
        componentType: { type: 'string', enum: ['callout', 'takeaways', 'quote', 'stat_grid', 'custom_html', 'video'] },
        description: { type: 'string', description: 'Editorial guidelines for this block' },
        props: { type: 'object', description: 'Component visual properties (variant, ctaText, ctaHref, imageSrc, etc.)' },
        contentBody: { type: 'string', description: 'Default inner prose or HTML' },
      },
    },
  },
  {
    name: 'update_component',
    description: 'Update the default properties, styling variant, or content of an existing component.',
    inputSchema: {
      type: 'object',
      required: ['slug'],
      properties: {
        slug: { type: 'string', description: 'Component slug to update' },
        name: { type: 'string' },
        category: { type: 'string' },
        blockMode: { type: 'string', enum: ['global_synced', 'local_template'] },
        componentType: { type: 'string' },
        description: { type: 'string' },
        props: { type: 'object' },
        contentBody: { type: 'string' },
      },
    },
  },
  {
    name: 'delete_component',
    description: 'Delete a component. Protected: Will fail with DELETE_PROTECTION_BLOCKED if actively embedded in published articles!',
    inputSchema: {
      type: 'object',
      required: ['slug'],
      properties: {
        slug: { type: 'string', description: 'Component slug to delete' },
      },
    },
  },

  // --- MEDIA ---
  {
    name: 'search_media',
    description: 'Search the studio media library for verified photography and illustrations by keyword.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Keyword query (e.g. "designer", "ai agent", "pune")' },
        folderSlug: { type: 'string', description: 'Target folder (defaults to "blog-assets")' },
      },
    },
  },
  {
    name: 'upload_media_from_url',
    description: 'Ingest and WebP-optimize an image from an external or generated URL directly into the studio media library.',
    inputSchema: {
      type: 'object',
      required: ['url'],
      properties: {
        url: { type: 'string', description: 'Direct http/https image URL' },
        filename: { type: 'string', description: 'Suggested filename (e.g. "autonomous-agent-loop")' },
        altText: { type: 'string', description: 'Descriptive alt text for accessibility and SEO' },
        folderSlug: { type: 'string', description: 'Destination folder (defaults to "blog-assets")' },
      },
    },
  },

  // --- TAXONOMY ---
  {
    name: 'list_categories',
    description: 'List all blog categories with their slugs, descriptions, and article counts.',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
  {
    name: 'create_category',
    description: 'Create a new blog category.',
    inputSchema: {
      type: 'object',
      required: ['name'],
      properties: {
        name: { type: 'string', description: 'Category name (e.g. "Agent Workflows")' },
        slug: { type: 'string', description: 'Custom URL slug' },
        description: { type: 'string', description: 'Editorial focus for this category' },
        parentId: { type: 'number', description: 'Parent category ID for nested taxonomy' },
        displayOrder: { type: 'number' },
      },
    },
  },
  {
    name: 'update_category',
    description: 'Update category name, description, or ordering.',
    inputSchema: {
      type: 'object',
      required: ['slug'],
      properties: {
        slug: { type: 'string' },
        name: { type: 'string' },
        description: { type: 'string' },
        displayOrder: { type: 'number' },
      },
    },
  },
  {
    name: 'delete_category',
    description: 'Delete a category. Blocked if articles currently belong to it.',
    inputSchema: {
      type: 'object',
      required: ['slug'],
      properties: {
        slug: { type: 'string' },
      },
    },
  },
  {
    name: 'list_tags',
    description: 'List all topic tags currently in use across articles, ordered by popularity.',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },

  // --- AI SEO & SCHEMAS ---
  {
    name: 'audit_seo_health',
    description: 'Scans all published pages and articles, returning AEO readiness scores, schema coverage, and meta title/description audits.',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
  {
    name: 'batch_sync_blog_schemas',
    description: 'Autonomous multi-schema generator: builds and activates Article and FAQPage JSON-LD schemas for all published blogs.',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
  {
    name: 'recommend_internal_links',
    description: 'Analyzes article topic clusters and recommends high-converting contextual internal links to the flagship Pune programme and companion articles.',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
]
