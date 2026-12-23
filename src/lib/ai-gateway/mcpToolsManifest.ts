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
    description: 'Create a new blog article with full CMS controls (Pre-Text, In-Short, Featured Image visibility toggles, FAQ title + Q&As, Sidebar Cohort CTA overrides, SEO metadata, live {{variables}}, and [[block:...]] shortcodes). Status defaults to "draft".',
    inputSchema: {
      type: 'object',
      required: ['title', 'contentMarkdown'],
      properties: {
        title: { type: 'string', description: 'Article headline (25-90 chars ideal)' },
        slug: { type: 'string', description: 'URL slug under /post/[slug] (auto-generated from title if omitted)' },
        categorySlug: { type: 'string', description: 'Category slug from list_categories() (e.g. "agentic-ai", "building-ai")' },
        category: { type: 'string', description: 'Optional category display name alias if categorySlug is omitted' },
        status: { type: 'string', enum: ['draft', 'published', 'scheduled'], description: 'Article status (defaults to "draft")' },
        publishedAt: { type: 'string', description: 'Optional publish ISO timestamp (defaults to now)' },
        scheduledAt: { type: 'string', description: 'ISO timestamp if status="scheduled" (e.g. "2027-01-15T09:00:00Z")' },
        updatedDateText: { type: 'string', description: 'Display date label shown in article header (e.g. "3 Dec 2026")' },
        readingTime: { type: 'string', description: 'Reading time string e.g. "5 min read" (auto-calculated from word count if omitted)' },
        preText: { type: 'string', description: 'Optional 1-2 opening hook paragraphs rendered BEFORE Mobile TOC and In-Short card (do NOT duplicate inside contentMarkdown).' },
        showPreTextOnPage: { type: 'boolean', description: 'Whether to show Pre-Text on article page (default true). Set false to hide Pre-Text completely.' },
        inShortLabel: { type: 'string', description: 'Custom In-Short box title (e.g. "In short · What is agentic AI?"). Defaults to "In short · {title}".' },
        inShortText: { type: 'string', description: '2-3 punchy standalone sentences summarizing why this article matters' },
        showInShortOnPage: { type: 'boolean', description: 'Whether to show In Short card on page & excerpts (default true). Set false to remove card and skip In Short in listing/OG fallbacks.' },
        contentMarkdown: { type: 'string', description: 'Full Markdown body starting with ## headings (TOC auto-extracts H2/H3), tables, {{variables}}, and [[block:...]] shortcodes. No <p> HTML wrappers.' },
        featuredImage: { type: 'string', description: 'Root-relative image path from search_media() (e.g. /uploads/blog-assets/... or /images/...)' },
        featuredImageAlt: { type: 'string', description: 'Descriptive accessibility & SEO alt text for featured image' },
        showFeaturedImageOnPage: { type: 'boolean', description: 'Whether to render featured image in article header (default true). Set false to hide on page while keeping image for WhatsApp/LinkedIn/X social cards & Google SEO.' },
        faqTitle: { type: 'string', description: 'Custom H2 heading above FAQs and in TOC (defaults to "Questions about {category}").' },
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
        tags: { type: 'array', items: { type: 'string' }, description: 'Topic tags shown in Right Sidebar IN THIS GUIDE (e.g. ["AI agents", "AI product design"])' },
        metaTitle: { type: 'string', description: 'SEO title tag (50-60 chars ideal, defaults to article title)' },
        metaDescription: { type: 'string', description: 'SEO meta description (120-155 chars ideal, defaults to inShortText)' },
        keywords: { type: 'string', description: 'Comma-separated focus keywords (e.g. "Agentic AI, AI Product Design, UI UX Pune")' },
        canonicalUrl: { type: 'string', description: 'Optional canonical URL override' },
        ogImage: { type: 'string', description: 'Optional OpenGraph social preview image URL override (defaults to featuredImage)' },
        sidebarCohortOverride: {
          type: 'object',
          description: 'Per-article control for the Right Sidebar Cohort CTA Card. Omit or set empty {} to auto-sync the live upcoming cohort.',
          properties: {
            hide: { type: 'boolean', description: 'Set true to hide Sidebar Cohort Card on this article' },
            studio: { type: 'string', description: 'Override studio badge text (e.g. "SHIVAJINAGAR STUDIO")' },
            title: { type: 'string', description: 'Override cohort headline' },
            details: { type: 'string', description: 'Override details / seat capacity subtext' },
            ctaText: { type: 'string', description: 'Override CTA button label' },
            ctaHref: { type: 'string', description: 'Override CTA link path (e.g. "/ai-programme")' },
          },
        },
        authorUserId: { type: 'number', description: 'Optional staff admin user ID' },
        authorName: { type: 'string', description: 'Author name (defaults to configured system author e.g. Juily Gite or Jitendra Bhavsar (JB))' },
        authorRole: { type: 'string', description: 'Author designation' },
        authorBio: { type: 'string', description: 'Optional author biography override' },
      },
    },
  },
  {
    name: 'update_blog',
    description: 'Update content, Pre-Text, In-Short, featured image toggles, sidebar cohort CTA override, FAQs, or SEO parameters of an existing blog article.',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'number', description: 'Article numeric ID' },
        uuid: { type: 'string', description: 'Article UUID' },
        slug: { type: 'string', description: 'Article slug' },
        title: { type: 'string', description: 'Updated title' },
        categorySlug: { type: 'string', description: 'Updated category slug' },
        category: { type: 'string', description: 'Optional category name alias' },
        status: { type: 'string', enum: ['draft', 'published', 'scheduled', 'archived'] },
        publishedAt: { type: 'string', description: 'Updated publish ISO date' },
        scheduledAt: { type: 'string', description: 'Updated scheduled ISO date' },
        updatedDateText: { type: 'string', description: 'Updated display date label (e.g. "3 Dec 2026")' },
        readingTime: { type: 'string', description: 'Updated reading time string' },
        preText: { type: 'string', description: 'Updated Pre-Text opening hook rendered before TOC and In-Short card' },
        showPreTextOnPage: { type: 'boolean', description: 'Whether to show pre-text opening hook on article page' },
        inShortLabel: { type: 'string', description: 'Updated In-Short heading' },
        inShortText: { type: 'string', description: 'Updated In-Short summary' },
        showInShortOnPage: { type: 'boolean', description: 'Whether to show In Short summary card on article page' },
        contentMarkdown: { type: 'string', description: 'Updated Markdown body' },
        featuredImage: { type: 'string', description: 'Updated featured image URL' },
        featuredImageAlt: { type: 'string', description: 'Updated image alt text' },
        showFeaturedImageOnPage: { type: 'boolean', description: 'Whether to render featured image on article page header' },
        faqTitle: { type: 'string', description: 'Updated FAQ section H2 heading' },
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
        keywords: { type: 'string' },
        canonicalUrl: { type: 'string' },
        ogImage: { type: 'string' },
        sidebarCohortOverride: {
          type: 'object',
          properties: {
            hide: { type: 'boolean' },
            studio: { type: 'string' },
            title: { type: 'string' },
            details: { type: 'string' },
            ctaText: { type: 'string' },
            ctaHref: { type: 'string' },
          },
        },
        authorUserId: { type: 'number' },
        authorName: { type: 'string' },
        authorRole: { type: 'string' },
        authorBio: { type: 'string' },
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
    description: 'Soft-delete an article to Trash by default (status="trash"), or pass permanent=true to permanently purge the article and all related revisions, schemas, and SEO records.',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'number' },
        uuid: { type: 'string' },
        slug: { type: 'string' },
        permanent: { type: 'boolean', description: 'Set true to permanently purge from Trash (default false moves to Trash).' },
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
    description: 'List all managed blog tags with slugs, descriptions, and article counts.',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
  {
    name: 'create_tag',
    description: 'Create a new managed blog tag.',
    inputSchema: {
      type: 'object',
      required: ['name'],
      properties: {
        name: { type: 'string', description: 'Tag name (e.g. "Human-in-the-Loop")' },
        slug: { type: 'string', description: 'Custom URL slug' },
        description: { type: 'string', description: 'Short topic description for this tag' },
        displayOrder: { type: 'number' },
      },
    },
  },
  {
    name: 'update_tag',
    description: 'Rename or update a tag across the registry and all linked blog posts.',
    inputSchema: {
      type: 'object',
      required: ['slug'],
      properties: {
        slug: { type: 'string', description: 'Existing tag slug to update' },
        name: { type: 'string' },
        newSlug: { type: 'string' },
        description: { type: 'string' },
        displayOrder: { type: 'number' },
      },
    },
  },
  {
    name: 'delete_tag',
    description: 'Delete a tag and either reassign its articles to another tag or remove it from linked articles.',
    inputSchema: {
      type: 'object',
      required: ['slug'],
      properties: {
        slug: { type: 'string', description: 'Tag slug to delete' },
        reassignToSlug: { type: 'string', description: 'Optional target tag slug to replace the deleted tag on linked articles' },
      },
    },
  },
  {
    name: 'list_variables',
    description:
      'List curated live global editorial variables (cohort dates, tuition/credits, studio address & contact, alumni events, and custom DB variables) with their current live values.',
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
