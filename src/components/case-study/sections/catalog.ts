import type { CaseStudySectionBlueprint } from './types'

export const CASE_STUDY_SECTION_CATALOG: CaseStudySectionBlueprint[] = [
  // =========================================================================
  // 1. CORE CASE STUDY STORYTELLING (10)
  // =========================================================================
  {
    type: 'hero_banner',
    name: 'Hero Banner',
    description: 'Full-bleed dark hero with background image, eyebrow, title, and CTA.',
    category: 'core',
    icon: 'Sparkles',
    fields: [
      { name: 'eyebrow', label: 'Eyebrow', type: 'text', placeholder: 'CASE STUDY · CLIENT' },
      { name: 'subtitle', label: 'Subtitle', type: 'text', placeholder: 'Short context line' },
      { name: 'title', label: 'Main Title', type: 'text', required: true, placeholder: 'PROJECT TITLE' },
      { name: 'imageSrc', label: 'Desktop Background Image', type: 'image', required: true },
      { name: 'mobileImageSrc', label: 'Mobile Background Image (Optional)', type: 'image' },
      { name: 'imageAlt', label: 'Image Alt Text', type: 'text' },
      { name: 'ctaLabel', label: 'CTA Label', type: 'text', placeholder: 'Start a Project' },
      { name: 'ctaHref', label: 'CTA Link', type: 'text', placeholder: '#contact' },
      {
        name: 'ctaPosition',
        label: 'CTA Position',
        type: 'select',
        options: [
          { label: 'Bottom Right', value: 'bottom-right' },
          { label: 'Below Title', value: 'below-title' },
        ],
      },
    ],
    defaultData: {
      eyebrow: 'CASE STUDY',
      subtitle: 'Selected work',
      title: 'CASE STUDY TITLE',
      imageSrc: '/images/Home_Banner.webp',
      mobileImageSrc: '',
      imageAlt: 'Case study hero image',
      ctaLabel: 'Discuss a Similar Project',
      ctaHref: '#contact',
      ctaPosition: 'below-title',
    },
  },
  {
    type: 'project_meta_strip',
    name: 'Project Meta Strip',
    description: 'Displays client, year, work type badge, categories, deliverables & credits.',
    category: 'core',
    icon: 'Briefcase',
    fields: [
      { name: 'summary', label: 'Brief Summary', type: 'textarea', placeholder: '2-3 sentence project overview...' },
      { name: 'showClient', label: 'Show Client Name', type: 'switch' },
      { name: 'showYear', label: 'Show Year', type: 'switch' },
      { name: 'showWorkType', label: 'Show Work Type Badge', type: 'switch' },
      { name: 'showCategories', label: 'Show Assigned Categories', type: 'switch' },
      { name: 'showDeliverables', label: 'Show Deliverables List', type: 'switch' },
      { name: 'credits', label: 'Collaborators / Credits (Optional)', type: 'text', placeholder: 'e.g. Direction: Contagion · Motion: Partner Studio' },
    ],
    defaultData: {
      summary: 'A concise overview of the brief, context, and strategic direction.',
      showClient: true,
      showYear: true,
      showWorkType: true,
      showCategories: true,
      showDeliverables: true,
      credits: '',
    },
  },
  {
    type: 'centered_intro',
    name: 'Centered Intro',
    description: 'Centered editorial lead statement with optional heading and CTA.',
    category: 'core',
    icon: 'AlignCenter',
    fields: [
      { name: 'heading', label: 'Heading (Optional)', type: 'text' },
      { name: 'text', label: 'Lead Statement', type: 'textarea', required: true },
      { name: 'ctaLabel', label: 'CTA Label (Optional)', type: 'text' },
      { name: 'ctaHref', label: 'CTA Link (Optional)', type: 'text' },
      { name: 'hideChevronsOnMobile', label: 'Hide Chevrons on Mobile', type: 'switch' },
    ],
    defaultData: {
      heading: '',
      text: 'Every strong brand decision begins with understanding what the audience actually needs to see and believe.',
      ctaLabel: '',
      ctaHref: '#contact',
      hideChevronsOnMobile: true,
    },
  },
  {
    type: 'narrative_prose',
    name: 'Narrative / Challenge',
    description: '1-column or 2-column editorial story block for Challenge & Approach.',
    category: 'core',
    icon: 'FileText',
    fields: [
      { name: 'eyebrow', label: 'Eyebrow', type: 'text', placeholder: 'THE CHALLENGE' },
      { name: 'heading', label: 'Heading', type: 'text', required: true },
      {
        name: 'layout',
        label: 'Layout',
        type: 'select',
        options: [
          { label: 'Two Columns (Heading Left / Body Right)', value: 'two-col' },
          { label: 'Single Column Narrow', value: 'single-col' },
        ],
      },
      { name: 'body', label: 'Primary Body Copy', type: 'textarea', required: true },
      { name: 'secondaryHeading', label: 'Secondary Subheading (Optional)', type: 'text' },
      { name: 'secondaryBody', label: 'Secondary Body Copy (Optional)', type: 'textarea' },
    ],
    defaultData: {
      eyebrow: 'THE CHALLENGE',
      heading: 'Bringing clarity to a fragmented category.',
      layout: 'two-col',
      body: 'Describe the core business problem, audience tension, and what needed to change.',
      secondaryHeading: '',
      secondaryBody: '',
    },
  },
  {
    type: 'split_feature',
    name: 'Split Image + Text',
    description: '50/50 image and editorial copy card with optional bottom CTA.',
    category: 'core',
    icon: 'Columns',
    fields: [
      { name: 'eyebrow', label: 'Eyebrow (Optional)', type: 'text' },
      { name: 'title', label: 'Title', type: 'text', required: true },
      { name: 'description', label: 'Primary Description', type: 'textarea', required: true },
      { name: 'secondaryDescription', label: 'Secondary Description (Optional)', type: 'textarea' },
      { name: 'imageSrc', label: 'Image', type: 'image', required: true },
      { name: 'imageAlt', label: 'Image Alt Text', type: 'text' },
      {
        name: 'imagePosition',
        label: 'Image Side',
        type: 'select',
        options: [
          { label: 'Left', value: 'left' },
          { label: 'Right', value: 'right' },
        ],
      },
      { name: 'ctaTitle', label: 'Bottom CTA Heading (Optional)', type: 'text' },
      { name: 'ctaSubtitle', label: 'Bottom CTA Subtitle (Optional)', type: 'text' },
      { name: 'ctaLabel', label: 'Bottom CTA Label (Optional)', type: 'text' },
      { name: 'ctaHref', label: 'Bottom CTA Link (Optional)', type: 'text' },
    ],
    defaultData: {
      eyebrow: 'THE SOLUTION',
      title: 'A cohesive visual and verbal system.',
      description: 'Explain how the strategy translated into tangible design decisions across touchpoints.',
      secondaryDescription: '',
      imageSrc: '/images/homepage-cards-stack-1.webp',
      imageAlt: 'Case study feature',
      imagePosition: 'left',
      ctaTitle: '',
      ctaSubtitle: '',
      ctaLabel: '',
      ctaHref: '#contact',
    },
  },
  {
    type: 'full_media',
    name: 'Full-Bleed Image / Video',
    description: 'High-impact single image or video showcase with optional caption.',
    category: 'core',
    icon: 'Film',
    fields: [
      {
        name: 'mediaType',
        label: 'Media Type',
        type: 'select',
        options: [
          { label: 'Image', value: 'image' },
          { label: 'Video (MP4 / WebM / Embed)', value: 'video' },
        ],
      },
      { name: 'imageUrl', label: 'Image URL', type: 'image' },
      { name: 'videoUrl', label: 'Video URL (if Video)', type: 'video' },
      { name: 'posterUrl', label: 'Video Poster Image (Optional)', type: 'image' },
      { name: 'alt', label: 'Alt Text', type: 'text' },
      { name: 'caption', label: 'Caption (Optional)', type: 'text' },
      { name: 'fullBleed', label: 'Full Viewport Width', type: 'switch' },
      {
        name: 'surface',
        label: 'Background Surface',
        type: 'select',
        options: [
          { label: 'Light (White)', value: 'light' },
          { label: 'Dark (Black)', value: 'dark' },
        ],
      },
    ],
    defaultData: {
      mediaType: 'image',
      imageUrl: '/images/Home_Banner.webp',
      videoUrl: '',
      posterUrl: '',
      alt: 'Case study showcase',
      caption: '',
      fullBleed: false,
      surface: 'light',
    },
  },
  {
    type: 'media_gallery',
    name: 'Lightbox Media Gallery',
    description: 'Multi-image grid with click-to-zoom MediaLightbox support.',
    category: 'core',
    icon: 'Images',
    fields: [
      { name: 'eyebrow', label: 'Eyebrow (Optional)', type: 'text' },
      { name: 'heading', label: 'Heading (Optional)', type: 'text' },
      {
        name: 'columns',
        label: 'Grid Layout',
        type: 'select',
        options: [
          { label: '2 Columns', value: '2' },
          { label: '3 Columns', value: '3' },
          { label: 'Featured First + 2 Columns', value: 'featured' },
        ],
      },
      {
        name: 'items',
        label: 'Gallery Images',
        type: 'repeater',
        itemLabel: 'Image',
        fields: [
          { name: 'src', label: 'Image', type: 'image', required: true },
          { name: 'alt', label: 'Alt Text', type: 'text' },
          { name: 'caption', label: 'Caption', type: 'text' },
        ],
      },
    ],
    defaultData: {
      eyebrow: 'VISUAL SYSTEM',
      heading: 'Selected applications',
      columns: '2',
      items: [
        { src: '/images/homepage-cards-stack-1.webp', alt: 'Application 1', caption: '' },
        { src: '/images/homepage-cards-stack-2.webp', alt: 'Application 2', caption: '' },
      ],
    },
  },
  {
    type: 'metrics_grid',
    name: 'Metrics & Results',
    description: 'Verified outcome cards with optional measurement methodology note.',
    category: 'core',
    icon: 'BarChart3',
    fields: [
      { name: 'eyebrow', label: 'Eyebrow', type: 'text', placeholder: 'OUTCOMES' },
      { name: 'heading', label: 'Heading', type: 'text', placeholder: 'Measured impact' },
      {
        name: 'items',
        label: 'Metric Cards',
        type: 'repeater',
        itemLabel: 'Metric',
        fields: [
          { name: 'value', label: 'Value', type: 'text', required: true, placeholder: '3.2x' },
          { name: 'label', label: 'Label', type: 'text', required: true, placeholder: 'Brand recall lift' },
          { name: 'subtext', label: 'Subtext (Optional)', type: 'text' },
          { name: 'trendBadge', label: 'Badge (Optional)', type: 'text', placeholder: 'Post-launch' },
        ],
      },
      { name: 'disclaimer', label: 'Methodology / Disclaimer Note (Optional)', type: 'textarea' },
    ],
    defaultData: {
      eyebrow: 'OUTCOMES',
      heading: 'Verified results',
      items: [
        { value: '100%', label: 'System adoption across channels', subtext: 'Within 60 days of rollout', trendBadge: 'Verified' },
        { value: '4 wk', label: 'Strategy to launch toolkit', subtext: 'Phased delivery', trendBadge: '' },
      ],
      disclaimer: '',
    },
  },
  {
    type: 'quote_callout',
    name: 'Quote / Testimonial',
    description: 'Editorial pull-quote from client or studio lead.',
    category: 'core',
    icon: 'Quote',
    fields: [
      { name: 'quote', label: 'Quote Text', type: 'textarea', required: true },
      { name: 'authorName', label: 'Author Name', type: 'text', required: true },
      { name: 'authorRole', label: 'Author Role', type: 'text' },
      { name: 'company', label: 'Company (Optional)', type: 'text' },
      { name: 'avatarSrc', label: 'Avatar Image (Optional)', type: 'image' },
    ],
    defaultData: {
      quote: 'Working with Contagion gave our team a single, clear creative direction we could apply immediately.',
      authorName: 'Client Partner',
      authorRole: 'Founder',
      company: '',
      avatarSrc: '',
    },
  },
  {
    type: 'faq_section',
    name: 'Case Study FAQ',
    description: 'Accordion Q&A section tailored to this project.',
    category: 'core',
    icon: 'HelpCircle',
    fields: [
      {
        name: 'items',
        label: 'FAQ Items',
        type: 'repeater',
        itemLabel: 'Question',
        fields: [
          { name: 'question', label: 'Question', type: 'text', required: true },
          { name: 'answer', label: 'Answer', type: 'textarea', required: true },
        ],
      },
    ],
    defaultData: {
      items: [
        {
          question: 'How long did this engagement take?',
          answer: 'Scope and timelines are tailored to the brief and launch dependencies.',
        },
      ],
    },
  },

  // =========================================================================
  // 2. CONTAGION SHARED PAGE SECTIONS (5)
  // =========================================================================
  {
    type: 'deliverables_tags',
    name: 'Deliverables Tags',
    description: 'Pill-tag rows highlighting project deliverables.',
    category: 'shared',
    icon: 'Tags',
    fields: [
      { name: 'title', label: 'Section Title', type: 'text', required: true },
      { name: 'rows', label: 'Tag Rows (comma-separated per line)', type: 'string_rows' },
    ],
    defaultData: {
      title: 'What we delivered',
      rows: [
        ['Brand Strategy', 'Visual Identity', 'Packaging System'],
        ['Launch Campaign', 'Web Experience'],
      ],
    },
  },
  {
    type: 'principles_stack',
    name: 'Principles Stack',
    description: 'Numbered 01–0N strategic principles or process breakdown.',
    category: 'shared',
    icon: 'ListOrdered',
    fields: [
      { name: 'headerTitle', label: 'Header Title', type: 'text' },
      { name: 'headerDescription', label: 'Header Description', type: 'textarea' },
      { name: 'showDownIndicator', label: 'Show Down Indicator', type: 'switch' },
      {
        name: 'items',
        label: 'Principles',
        type: 'repeater',
        itemLabel: 'Principle',
        fields: [
          { name: 'number', label: 'Number', type: 'text', placeholder: '01' },
          { name: 'title', label: 'Title', type: 'text', required: true },
          { name: 'description', label: 'Description', type: 'textarea', required: true },
        ],
      },
    ],
    defaultData: {
      headerTitle: 'Key principles',
      headerDescription: 'How we structured the creative decisions.',
      showDownIndicator: true,
      items: [
        { number: '01', title: 'Clarity first', description: 'Every visual choice maps back to positioning.' },
        { number: '02', title: 'Built to scale', description: 'Designed for real teams and real production.' },
      ],
    },
  },
  {
    type: 'stacking_cards',
    name: 'Stacking Cards',
    description: 'Interactive scroll-stacking cards with optional bottom CTA.',
    category: 'shared',
    icon: 'Layers',
    fields: [
      { name: 'title', label: 'Section Title', type: 'text', required: true },
      { name: 'showDownIndicator', label: 'Show Down Indicator', type: 'switch' },
      {
        name: 'cards',
        label: 'Cards',
        type: 'repeater',
        itemLabel: 'Card',
        fields: [
          { name: 'step', label: 'Step Label', type: 'text', placeholder: '01 / DISCOVERY' },
          { name: 'heading', label: 'Heading', type: 'text', required: true },
          { name: 'peopleLead', label: 'Left Label', type: 'text', placeholder: 'Focus' },
          { name: 'peopleDesc', label: 'Left Description', type: 'textarea' },
          { name: 'aiHelps', label: 'Right Label', type: 'text', placeholder: 'Outcome' },
          { name: 'aiDesc', label: 'Right Description / Link', type: 'textarea' },
          { name: 'image', label: 'Card Image', type: 'image', required: true },
        ],
      },
      { name: 'ctaHeading', label: 'Bottom CTA Heading (Optional)', type: 'text' },
      { name: 'ctaSubtitle', label: 'Bottom CTA Subtitle (Optional)', type: 'text' },
      { name: 'ctaLabel', label: 'Bottom CTA Label (Optional)', type: 'text' },
      { name: 'ctaHref', label: 'Bottom CTA Link (Optional)', type: 'text' },
    ],
    defaultData: {
      title: 'How it came together',
      showDownIndicator: false,
      cards: [
        {
          step: '01 / SENSE',
          heading: 'Research & Audit',
          peopleLead: 'Focus',
          peopleDesc: 'Category audit and customer interviews.',
          aiHelps: 'Outcome',
          aiDesc: 'Clear positioning territories.',
          image: '/images/homepage-cards-stack-1.webp',
        },
      ],
      ctaHeading: '',
      ctaSubtitle: '',
      ctaLabel: '',
      ctaHref: '#contact',
    },
  },
  {
    type: 'investigate_band',
    name: 'Investigate Band',
    description: 'High-contrast editorial band with eyebrow, lead copy, and CTA.',
    category: 'shared',
    icon: 'Compass',
    fields: [
      { name: 'eyebrow', label: 'Eyebrow', type: 'text', required: true },
      { name: 'lead', label: 'Lead Copy', type: 'textarea', required: true },
      { name: 'body', label: 'Secondary Body (Optional)', type: 'textarea' },
      { name: 'ctaLabel', label: 'CTA Label', type: 'text' },
      { name: 'ctaHref', label: 'CTA Link', type: 'text' },
      { name: 'showDownIndicator', label: 'Show Down Indicator', type: 'switch' },
    ],
    defaultData: {
      eyebrow: 'THE APPROACH',
      lead: 'We aligned strategy, identity, and digital execution around one clear story.',
      body: '',
      ctaLabel: 'Lets connect',
      ctaHref: '#contact',
      showDownIndicator: false,
    },
  },
  {
    type: 'logo_carousel',
    name: 'Logo Carousel',
    description: 'Client/partner logo strip (uses sitewide logos if left empty).',
    category: 'shared',
    icon: 'Award',
    fields: [
      {
        name: 'items',
        label: 'Custom Logos (Leave empty to use sitewide logos)',
        type: 'repeater',
        itemLabel: 'Logo',
        fields: [
          { name: 'name', label: 'Brand Name', type: 'text', required: true },
          { name: 'src', label: 'Logo Image', type: 'image', required: true },
        ],
      },
    ],
    defaultData: {
      items: [],
    },
  },

  // =========================================================================
  // 3. CUSTOM & REUSABLE BLOCKS (2)
  // =========================================================================
  {
    type: 'reusable_block',
    name: 'Reusable Editorial Block',
    description: 'Embeds any synced component created in Admin → Blogs → Components.',
    category: 'custom',
    icon: 'Package',
    fields: [
      { name: 'slug', label: 'Select Editorial Block', type: 'reusable_block_slug', required: true },
    ],
    defaultData: {
      slug: '',
    },
  },
  {
    type: 'custom_html',
    name: 'Custom HTML / Tailwind Section',
    description: 'Admin-authored custom HTML & Tailwind markup for bespoke layouts.',
    category: 'custom',
    icon: 'Code2',
    fields: [
      {
        name: 'html',
        label: 'HTML / Tailwind Markup',
        type: 'code_html',
        required: true,
        helperText: 'Rendered inside a safe container. Use Contagion CSS variables (var(--bg), var(--ink), var(--yellow)).',
      },
    ],
    defaultData: {
      html: '<section class="w-full bg-white py-16">\n  <div class="wrap">\n    <h2 class="d1 text-black">Custom Section</h2>\n    <p class="txt mt-4 max-w-2xl">Edit this HTML &amp; Tailwind block in the Admin inspector.</p>\n  </div>\n</section>',
    },
  },
]

export const CASE_STUDY_SECTION_MAP = new Map<string, CaseStudySectionBlueprint>(
  CASE_STUDY_SECTION_CATALOG.map((b) => [b.type, b])
)

export function getSectionBlueprint(type: string): CaseStudySectionBlueprint | undefined {
  return CASE_STUDY_SECTION_MAP.get(type)
}
