/**
 * Contagion site menu.
 *
 * Every label, link and line of copy in the header lives here, so a page can be
 * added, renamed or moved without touching the Navbar component.
 * Links with a # open a section of a page. The section needs the matching id.
 */

export interface NavItem {
  label: string
  href: string
  tagline?: string
  /** Shows the NEW badge next to the label. */
  badge?: boolean
}

/** One entry in the left column of a tabbed panel, with everything it reveals. */
export interface NavTab {
  label: string
  /** The first service is shown highlighted. */
  services: NavItem[]
  capabilities: NavItem[]
  resources: NavItem[]
  faq: NavItem
}

export interface NavSpotlight {
  image: string
  title: string
  text: string
  cta: string
  href: string
}

interface NavSectionBase {
  id: string
  label: string
  /** Hub page. Also used to highlight the section you are in. */
  href: string
  /** Other paths that belong to this section. */
  match?: string[]
  /** Label of the button that opens the hub page. */
  cta: string
}

export interface NavGridSection extends NavSectionBase {
  layout: 'grid'
  heading: string
  intro: string
  items: NavItem[]
  spotlight: NavSpotlight
}

export interface NavTabsSection extends NavSectionBase {
  layout: 'tabs'
  tabs: NavTab[]
}

export type NavSection = NavGridSection | NavTabsSection

export const START_PROJECT = { label: 'Start a project', href: '/start-a-project' }

export const AI_NATIVE_PATHS = [
  '/ai-native/ai-creative-production-and-films',
  '/ai-native/intelligent-campaign-systems',
  '/ai-native/brand-workflow-automation',
  '/ai-native/ai-digital-experiences',
  '/ai-native/conversational-ai-and-agents',
]

export const NAV_SECTIONS: NavSection[] = [
  {
    id: 'work',
    label: 'Work',
    href: '/work',
    match: ['/work'],
    layout: 'grid',
    heading: 'Not just what we made. Why it matters.',
    intro: 'See how research, an idea and attention to craft become a brand in the real world.',
    cta: 'All work',
    items: [
      {
        label: 'Client Work',
        href: '/work#client-work',
        tagline: 'Commissioned identity, packaging and brand projects.',
      },
      {
        label: 'Concept Lab',
        href: '/work#concept-lab',
        tagline: 'Self-initiated brands we invented to explore ideas, names and packaging.',
      },
      { label: 'Gallery', href: '/work', tagline: 'Identity, packaging, digital and collateral pieces.' },
    ],
    spotlight: {
      image: '/menu/work.jpg',
      title: 'Packaging Systems That Scale',
      text: 'A product range should feel like a family, not a photocopy.',
      cta: 'Read the article',
      href: '/thinking/packaging-systems-that-scale',
    },
  },
  {
    id: 'services',
    label: 'What We Do',
    href: '/services',
    layout: 'tabs',
    cta: 'See everything we do',
    tabs: [
      {
        label: 'Research & Strategy',
        services: [
          { label: 'Brand Strategy', href: '/services/brand-strategy' },
          { label: 'Audience and Brand Intelligence', href: '/services/sentiment-intelligence' },
        ],
        capabilities: [
          { label: 'Positioning territories', href: '/services/brand-strategy#deliverables' },
          { label: 'Audience and category research', href: '/services/brand-strategy#deliverables' },
          { label: 'Competitor and category mapping', href: '/services/brand-strategy#deliverables' },
          { label: 'Messaging pillars and strategic brief', href: '/services/brand-strategy#deliverables' },
          { label: 'Review and feedback theme analysis', href: '/services/sentiment-intelligence#deliverables' },
          { label: 'Audience question mapping', href: '/services/sentiment-intelligence#deliverables' },
        ],
        resources: [
          { label: 'Research-Led Branding', href: '/thinking/research-led-branding' },
          { label: 'Brands Begin With People', href: '/thinking/brands-begin-with-people' },
          { label: 'Before a Brand Relaunch', href: '/thinking/before-a-brand-relaunch' },
          { label: 'Reinvent a Brand', href: '/solutions/reinvent-a-brand' },
        ],
        faq: { label: 'Questions buyers ask', href: '/services/brand-strategy#faq' },
      },
      {
        label: 'Naming & Verbal Identity',
        services: [
          { label: 'Naming and Verbal Identity', href: '/services/naming-verbal-identity' },
        ],
        capabilities: [
          { label: 'Naming brief and naming territories', href: '/services/naming-verbal-identity#deliverables' },
          { label: 'Preliminary availability screening', href: '/services/naming-verbal-identity#deliverables' },
          { label: 'Tagline and messaging exploration', href: '/services/naming-verbal-identity#deliverables' },
          { label: 'Brand narrative and story architecture', href: '/services/naming-verbal-identity#deliverables' },
          { label: 'Voice and tone principles', href: '/services/naming-verbal-identity#deliverables' },
          { label: 'Headline and microcopy library', href: '/services/naming-verbal-identity#deliverables' },
        ],
        resources: [
          { label: 'A Brand Voice That Holds Together', href: '/thinking/a-brand-voice-that-holds-together' },
          { label: 'Launch a Brand', href: '/solutions/launch-a-brand' },
          { label: 'Enter a New Market', href: '/solutions/enter-new-market' },
        ],
        faq: { label: 'Questions buyers ask', href: '/services/naming-verbal-identity#faq' },
      },
      {
        label: 'Identity & Packaging',
        services: [
          { label: 'Brand Identity', href: '/services/brand-identity' },
          { label: 'Logos and Wordmarks', href: '/services/logos-wordmarks' },
          { label: 'Packaging', href: '/services/packaging' },
        ],
        capabilities: [
          { label: 'Logo and visual identity system', href: '/services/brand-identity#deliverables' },
          { label: 'Typography hierarchy and pairing', href: '/services/brand-identity#deliverables' },
          { label: 'Responsive and compact marks', href: '/services/logos-wordmarks#deliverables' },
          { label: 'Product range and SKU architecture', href: '/services/packaging#deliverables' },
          { label: 'Labels, cartons and sleeves', href: '/services/packaging#deliverables' },
          { label: 'Dieline artwork and production files', href: '/services/packaging#deliverables' },
        ],
        resources: [
          { label: 'Packaging Systems That Scale', href: '/thinking/packaging-systems-that-scale' },
          { label: 'Launch a Product', href: '/solutions/launch-a-product' },
          { label: 'Expand a Product Range', href: '/solutions/expand-product-range' },
        ],
        faq: { label: 'Questions buyers ask', href: '/services/brand-identity#faq' },
      },
      {
        label: 'Campaigns & Experiences',
        services: [
          { label: 'Campaigns', href: '/services/campaigns' },
          { label: 'Film and Motion', href: '/services/films-motion' },
          { label: 'Websites and Digital', href: '/services/web-digital' },
        ],
        capabilities: [
          { label: 'Big idea and concept routes', href: '/services/campaigns#deliverables' },
          { label: 'Advertising copy and key visuals', href: '/services/campaigns#deliverables' },
          { label: 'Storyboards and visual treatments', href: '/services/films-motion#deliverables' },
          { label: 'Explainer and product films', href: '/services/films-motion#deliverables' },
          { label: 'UX flows and wireframes', href: '/services/web-digital#deliverables' },
          { label: 'E-commerce experiences', href: '/services/web-digital#deliverables' },
        ],
        resources: [
          { label: 'Human Creativity in AI Production', href: '/thinking/human-creativity-in-ai-production' },
          { label: 'Launch a Product', href: '/solutions/launch-a-product' },
          { label: 'Build a Digital Presence', href: '/solutions/build-digital-presence' },
        ],
        faq: { label: 'Questions buyers ask', href: '/services/campaigns#faq' },
      },
      {
        label: 'AI-Native',
        services: [
          { label: 'AI-Native', href: '/ai-native' },
          { label: 'AI Creative Production and Films', href: '/ai-native/ai-creative-production-and-films' },
          { label: 'Intelligent Campaign Systems', href: '/ai-native/intelligent-campaign-systems' },
          { label: 'Brand Workflow Automation', href: '/ai-native/brand-workflow-automation' },
          { label: 'AI-Ready Digital Experiences', href: '/ai-native/ai-digital-experiences' },
          { label: 'Conversational AI and Agents', href: '/ai-native/conversational-ai-and-agents' },
        ],
        capabilities: [
          { label: 'Creative asset adaptation', href: '/ai-native#deliverables' },
          { label: 'Campaign automation design', href: '/ai-native#deliverables' },
          { label: 'AI customer and website agents', href: '/ai-native#deliverables' },
          { label: 'Governed creative playbooks', href: '/ai-native#deliverables' },
          { label: 'Human handoff and guardrails', href: '/ai-native/conversational-ai-and-agents#deliverables' },
          { label: 'Agent purpose and conversation design', href: '/ai-native/conversational-ai-and-agents#deliverables' },
        ],
        resources: [
          { label: 'Human Creativity in AI Production', href: '/thinking/human-creativity-in-ai-production' },
          { label: 'Automate Customer Engagement', href: '/solutions/automate-engagement' },
        ],
        faq: { label: 'Questions buyers ask', href: '/ai-native#faq' },
      },
      {
        label: 'Growth & Stewardship',
        services: [
          { label: 'Growth and Activation', href: '/services/growth-activation' },
          { label: 'Brand Playbooks', href: '/services/brand-playbooks' },
        ],
        capabilities: [
          { label: 'Launch and activation planning', href: '/services/growth-activation#deliverables' },
          { label: 'Customer journey mapping', href: '/services/growth-activation#deliverables' },
          { label: 'Social and performance asset systems', href: '/services/growth-activation#deliverables' },
          { label: 'Visual and verbal guidelines', href: '/services/brand-playbooks#deliverables' },
          { label: 'Templates and brand kits', href: '/services/brand-playbooks#deliverables' },
          { label: 'Governance and approval workflow', href: '/services/brand-playbooks#deliverables' },
        ],
        resources: [
          { label: 'Before a Brand Relaunch', href: '/thinking/before-a-brand-relaunch' },
          { label: 'Grow My Brand', href: '/solutions/grow-my-brand' },
        ],
        faq: { label: 'Questions buyers ask', href: '/services/growth-activation#faq' },
      },
    ],
  },
  {
    id: 'ai-native',
    label: 'AI-Native',
    href: '/ai-native',
    match: AI_NATIVE_PATHS,
    layout: 'grid',
    heading: 'The future is directed',
    intro: 'It is not automated. Human-led creative direction for AI-enabled systems with a clear business purpose.',
    cta: 'Learn more',
    items: [
      {
        label: 'AI Creative Production and Films',
        href: '/ai-native/ai-creative-production-and-films',
        tagline: 'Original ideas. New production possibilities.',
      },
      {
        label: 'Intelligent Campaign Systems',
        href: '/ai-native/intelligent-campaign-systems',
        tagline: 'One idea. Many executions. Still one brand.',
      },
      {
        label: 'Conversational AI and Agents',
        href: '/ai-native/conversational-ai-and-agents',
        tagline: 'The conversation should feel useful, not automated.',
      },
      {
        label: 'AI-Ready Digital Experiences',
        href: '/ai-native/ai-digital-experiences',
        tagline: 'A useful digital experience can now respond.',
      },
      {
        label: 'Brand Workflow Automation',
        href: '/ai-native/brand-workflow-automation',
        tagline: 'Less repetitive work. More room for the idea.',
      },
      {
        label: 'Audience and Brand Intelligence',
        href: '/services/sentiment-intelligence',
        tagline: 'Listen for what the numbers cannot explain.',
      },
    ],
    spotlight: {
      image: '/menu/ai-native.jpg',
      title: 'Human Creativity in AI Production',
      text: 'The new production question is not what AI can make. It is what is worth making.',
      cta: 'Read the article',
      href: '/thinking/human-creativity-in-ai-production',
    },
  },
  {
    id: 'solutions',
    label: 'Solutions',
    href: '/solutions',
    layout: 'grid',
    heading: 'What brings you here?',
    intro: 'Choose the ambition that sounds like yours, and we will help map the decisions and expertise needed.',
    cta: 'Learn more',
    items: [
      {
        label: 'Launch a Brand',
        href: '/solutions/launch-a-brand',
        tagline: 'A strong beginning starts with a clear choice.',
      },
      { label: 'Launch a Product', href: '/solutions/launch-a-product', tagline: 'Make a product worth choosing.' },
      {
        label: 'Build a Digital Presence',
        href: '/solutions/build-digital-presence',
        tagline: 'A great-looking website should do something.',
      },
      {
        label: 'Reinvent a Brand',
        href: '/solutions/reinvent-a-brand',
        tagline: 'Change what needs changing. Keep what people love.',
      },
      {
        label: 'Expand a Product Range',
        href: '/solutions/expand-product-range',
        tagline: 'More products. One recognizable brand.',
      },
      {
        label: 'Enter a New Market',
        href: '/solutions/enter-new-market',
        tagline: 'Belong somewhere new without losing yourself.',
      },
      { label: 'Grow My Brand', href: '/solutions/grow-my-brand', tagline: 'Make every expression add up.' },
      {
        label: 'Automate Customer Engagement',
        href: '/solutions/automate-engagement',
        tagline: 'Make the right response easier.',
      },
    ],
    spotlight: {
      image: '/menu/solutions.jpg',
      title: 'Before a Brand Relaunch',
      text: 'Before you change the identity, discover what you cannot afford to lose.',
      cta: 'Read the article',
      href: '/thinking/before-a-brand-relaunch',
    },
  },
  {
    id: 'industries',
    label: 'Industries',
    href: '/industries',
    layout: 'grid',
    heading: 'Different worlds',
    intro: 'The same curiosity about people. Each category has its own purchase moments, language and production realities.',
    cta: 'Learn more',
    items: [
      { label: 'Food and Beverage', href: '/industries/food-and-beverage', tagline: 'Make the appetite recognizable.' },
      {
        label: 'Beauty and Wellness',
        href: '/industries/beauty-and-wellness',
        tagline: 'Build desire without losing credibility.',
      },
      {
        label: 'Retail and Private Label',
        href: '/industries/retail-and-private-label',
        tagline: 'Build a portfolio people can navigate.',
      },
      {
        label: 'Lifestyle and Home',
        href: '/industries/lifestyle-and-home',
        tagline: 'Give the everyday a point of view.',
      },
      {
        label: 'Hospitality and Travel',
        href: '/industries/hospitality-and-travel',
        tagline: 'Make the experience feel like the promise.',
      },
      {
        label: 'Technology and Platforms',
        href: '/industries/technology-and-platforms',
        tagline: 'Make the complex feel clear and human.',
      },
      { label: 'Business Services', href: '/industries/business-services', tagline: 'Make expertise tangible.' },
    ],
    spotlight: {
      image: '/menu/industries.jpg',
      title: 'Research-Led Branding',
      text: 'The best creative decision is not necessarily the safest one.',
      cta: 'Read the article',
      href: '/thinking/research-led-branding',
    },
  },
  {
    id: 'thinking',
    label: 'Thinking',
    href: '/thinking',
    layout: 'grid',
    heading: 'Where the interesting work begins',
    intro: 'Ideas, observations and practical thinking about people, identity, packaging and intelligent technology.',
    cta: 'All articles',
    items: [
      {
        label: 'Brands Begin With People',
        href: '/thinking/brands-begin-with-people',
        tagline: 'A buyer is not a demographic. A tribe is not a target segment.',
      },
      {
        label: 'Research-Led Branding',
        href: '/thinking/research-led-branding',
        tagline: 'The best creative decision is not necessarily the safest one.',
      },
      {
        label: 'Before a Brand Relaunch',
        href: '/thinking/before-a-brand-relaunch',
        tagline: 'Discover what you cannot afford to lose.',
      },
      {
        label: 'A Brand Voice That Holds Together',
        href: '/thinking/a-brand-voice-that-holds-together',
        tagline: 'Sound like yourself even when different people speak.',
      },
      {
        label: 'Packaging Systems That Scale',
        href: '/thinking/packaging-systems-that-scale',
        tagline: 'A product range should feel like a family, not a photocopy.',
      },
      {
        label: 'Human Creativity in AI Production',
        href: '/thinking/human-creativity-in-ai-production',
        tagline: 'It is not what AI can make. It is what is worth making.',
      },
    ],
    spotlight: {
      image: '/menu/thinking.jpg',
      title: 'Sense. Think. Make. Spread.',
      text: 'Structured enough to support confident decisions, flexible enough for unexpected creative discoveries.',
      cta: 'See our approach',
      href: '/approach',
    },
  },
  {
    id: 'about',
    label: 'About',
    href: '/about',
    match: ['/approach'],
    layout: 'grid',
    heading: 'Virality is not born. It is made.',
    intro: 'A research-led creative company grounded in human understanding and expressive design.',
    cta: 'About us',
    items: [
      { label: 'Our Approach', href: '/approach', tagline: 'We find the wild tribes that make ideas contagious.' },
      {
        label: 'Connect to Your Tribes',
        href: '/about#connect-to-your-tribes',
        tagline: 'A community formed around values, interests, language, relationships and shared meaning.',
      },
      {
        label: 'The People Build Your Business',
        href: '/about#people-build-your-business',
        tagline: 'Customers choose whether it deserves a place in their world.',
      },
      {
        label: 'Creative Craft',
        href: '/about#creative-craft',
        tagline: 'More than two decades of cross-disciplinary design experience in our parent team.',
      },
      {
        label: 'Technology',
        href: '/about#technology',
        tagline: 'Tools are not strategy, and speed is not a substitute for judgment.',
      },
    ],
    spotlight: {
      image: '/menu/about.jpg',
      title: 'Make your business contagious.',
      text: 'Start with a short conversation about your brand.',
      cta: 'Start a project',
      href: '/start-a-project',
    },
  },
]
