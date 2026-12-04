export interface SchemaPresetTemplate {
  type: string
  label: string
  description: string
  defaultScope: string
  defaultRoute: string
  sampleJson: Record<string, unknown>
}

export const SCHEMA_PRESETS: SchemaPresetTemplate[] = [
  {
    type: 'Organization',
    label: 'Studio Incubator Organization',
    description: 'Defines Studio Incubator as an educational organization, including logo, contact points, and verified social profiles.',
    defaultScope: 'global',
    defaultRoute: '*',
    sampleJson: {
      '@context': 'https://schema.org',
      '@type': 'EducationalOrganization',
      '@id': 'https://www.studioincubator.com/#organization',
      name: 'Studio Incubator',
      url: 'https://www.studioincubator.com',
      logo: 'https://www.studioincubator.com/studio-incubator-logo-navy.png',
      description: 'The learning studio of Qquench in Shivajinagar, Pune offering in-person intensive AI Product Design and Agentic AI programmes.',
      address: {
        '@type': 'PostalAddress',
        streetAddress: '101, Anushree Apartment, Ghole Road, opp. MJM Hospital Lane, above Hotel Namaskar',
        addressLocality: 'Shivajinagar, Pune',
        addressRegion: 'Maharashtra',
        postalCode: '411005',
        addressCountry: 'IN',
      },
      telephone: '+917030508811',
      sameAs: [
        'https://in.linkedin.com/company/studio-incubator',
        'https://www.instagram.com/studio_incubator/',
        'https://www.facebook.com/PuneStudioIncubator/',
      ],
    },
  },
  {
    type: 'WebSite',
    label: 'Studio Incubator WebSite',
    description: 'Establishes sitewide search, publisher identity, and primary domain authority.',
    defaultScope: 'global',
    defaultRoute: '*',
    sampleJson: {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'Studio Incubator',
      url: 'https://www.studioincubator.com',
      inLanguage: 'en-IN',
      potentialAction: {
        '@type': 'SearchAction',
        target: 'https://www.studioincubator.com/blog?q={search_term_string}',
        'query-input': 'required name=search_term_string',
      },
    },
  },
  {
    type: 'ItemList',
    label: 'Studio Incubator - Global Site Navigation',
    description: 'Sitewide hierarchical navigation schema for Google sitelinks and primary landing routes.',
    defaultScope: 'global',
    defaultRoute: '*',
    sampleJson: {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      '@id': 'https://www.studioincubator.com/#site-navigation',
      name: 'Studio Incubator Main Navigation',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Home',
          url: 'https://www.studioincubator.com/',
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: 'AI Product Design & Agentic AI Course',
          url: 'https://www.studioincubator.com/ai-programme',
        },
        {
          '@type': 'ListItem',
          position: 3,
          name: 'Fees & Scholarships',
          url: 'https://www.studioincubator.com/fees',
        },
        {
          '@type': 'ListItem',
          position: 4,
          name: 'Book a Free Studio Session',
          url: 'https://www.studioincubator.com/book-a-session',
        },
        {
          '@type': 'ListItem',
          position: 5,
          name: 'Apply for Admission',
          url: 'https://www.studioincubator.com/apply',
        },
      ],
    },
  },
  {
    type: 'Course',
    label: 'AI Product Design and Agentic AI Course',
    description: 'Course schema detailing the 12-week in-person programme, curriculum modules, pricing, and prerequisites.',
    defaultScope: 'page',
    defaultRoute: '/ai-programme',
    sampleJson: {
      '@context': 'https://schema.org',
      '@type': 'Course',
      name: 'Professional Certificate Programme in AI Product Design and Agentic AI',
      description: '12-week, 320-hour intensive in-person programme in Pune covering Agentic AI, LLM orchestration, no-code agents, and responsible AI product design. No coding required.',
      provider: {
        '@type': 'EducationalOrganization',
        name: 'Studio Incubator',
        sameAs: 'https://www.studioincubator.com',
      },
      timeRequired: 'PT320H',
      educationalCredentialAwarded: 'Professional Certificate in AI Product Design and Agentic AI',
      coursePrerequisites: 'No coding background required. Laptop, curiosity, and in-person attendance in Shivajinagar, Pune.',
      offers: {
        '@type': 'Offer',
        price: '120000',
        priceCurrency: 'INR',
        availability: 'https://schema.org/LimitedAvailability',
        validFrom: '2026-11-01',
      },
      hasCourseInstance: {
        '@type': 'CourseInstance',
        name: 'Cohort 1',
        courseMode: 'onsite',
        startDate: '2027-01-04',
        endDate: '2027-04-02',
      },
    },
  },
  {
    type: 'FAQPage',
    label: 'Admissions & Programme FAQ',
    description: 'Structured Questions and Answers for Google Rich Snippets and AI Search direct answer citations.',
    defaultScope: 'page',
    defaultRoute: '/faqs',
    sampleJson: {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: [
        {
          '@type': 'Question',
          name: 'Do I need coding or a computer science degree to join Studio Incubator?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'No. The programme is strictly non-coding and designed for designers, product managers, researchers, and career switchers. Prototyping is conducted using modern no-code platforms such as n8n, Flowise, and direct LLM orchestration.',
          },
        },
        {
          '@type': 'Question',
          name: 'What is the fee and scholarship structure for Cohort 1?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'The standard tuition fee is ₹1,50,000. Through the Cohort 1 launch incentive and milestone readiness credits, candidates can enrol starting from ₹1,20,000, payable in full or in 4 post-dated cheque instalments.',
          },
        },
        {
          '@type': 'Question',
          name: 'Where is the Studio Incubator campus located in Pune?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Our physical campus is located at 101, Anushree Apartment, Ghole Road, opposite MJM Hospital Lane, above Hotel Namaskar, Shivajinagar, Pune 411005.',
          },
        },
      ],
    },
  },
  {
    type: 'LocalBusiness',
    label: 'Pune Studio Physical Campus',
    description: 'Local SEO schema with geo-coordinates, operating hours, phone number, and physical studio address.',
    defaultScope: 'page',
    defaultRoute: '/contact',
    sampleJson: {
      '@context': 'https://schema.org',
      '@type': 'LocalBusiness',
      name: 'Studio Incubator Pune',
      image: 'https://www.studioincubator.com/studio-incubator-og.png',
      telephone: '+917030508811',
      priceRange: '₹₹₹',
      address: {
        '@type': 'PostalAddress',
        streetAddress: '101, Anushree Apartment, Ghole Road, opp. MJM Hospital Lane',
        addressLocality: 'Shivajinagar, Pune',
        addressRegion: 'Maharashtra',
        postalCode: '411005',
        addressCountry: 'IN',
      },
      geo: {
        '@type': 'GeoCoordinates',
        latitude: '18.5204',
        longitude: '73.8427',
      },
      openingHoursSpecification: [
        {
          '@type': 'OpeningHoursSpecification',
          dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
          opens: '08:00',
          closes: '17:00',
        },
        {
          '@type': 'OpeningHoursSpecification',
          dayOfWeek: ['Saturday'],
          opens: '10:00',
          closes: '14:00',
        },
      ],
    },
  },
  {
    type: 'Event',
    label: 'Free Saturday Readiness Session',
    description: 'Offline workshop event schema with venue, schedule, free ticket offer, and capacity. Dynamically resolved to the next upcoming session at runtime.',
    defaultScope: 'page',
    defaultRoute: '/book-a-session',
    sampleJson: {
      '@context': 'https://schema.org',
      '@type': 'Event',
      name: 'Free Studio Readiness Session in Shivajinagar',
      description: 'Hands-on 2-hour orientation to Agentic AI and AI Product Design. Meet founders Juily & JB and tour the studio.',
      image: [
        'https://www.studioincubator.com/images/si-learner-2-ai-course-pune.jpg',
        'https://www.studioincubator.com/images/si-learner-1-ai-course-pune.jpg',
        'https://www.studioincubator.com/images/ux-ui-designer-ai-product-design-course-pune.jpg',
      ],
      startDate: '2026-11-28T10:30:00+05:30',
      endDate: '2026-11-28T12:30:00+05:30',
      eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
      eventStatus: 'https://schema.org/EventScheduled',
      location: {
        '@type': 'Place',
        name: 'Studio Incubator Campus',
        address: {
          '@type': 'PostalAddress',
          streetAddress: '101, Anushree Apartment, Ghole Road, Shivajinagar',
          addressLocality: 'Pune',
          postalCode: '411005',
          addressCountry: 'IN',
        },
      },
      organizer: {
        '@type': 'Organization',
        name: 'Studio Incubator',
        url: 'https://www.studioincubator.com',
        logo: 'https://www.studioincubator.com/studio-incubator-logo-navy.png',
      },
      performer: [
        {
          '@type': 'Person',
          name: 'Juily Gite',
          jobTitle: 'Founder & Design Lead',
        },
        {
          '@type': 'Person',
          name: 'Jitendra Bhavsar (JB)',
          jobTitle: 'Co-founder & AI Build Lead',
        },
      ],
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'INR',
        availability: 'https://schema.org/InStock',
        url: 'https://www.studioincubator.com/book-a-session',
        validFrom: '2026-11-01T00:00:00+05:30',
      },
    },
  },
  {
    type: 'BreadcrumbList',
    label: 'Breadcrumb Navigation Schema',
    description: 'Hierarchical navigation trail schema for Google Search snippets.',
    defaultScope: 'page',
    defaultRoute: '/ai-programme',
    sampleJson: {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Home',
          item: 'https://www.studioincubator.com',
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: 'AI Programme',
          item: 'https://www.studioincubator.com/ai-programme',
        },
      ],
    },
  },
  {
    type: 'Article',
    label: 'Blog Article Template (All Blogs)',
    description: 'Schema template applied automatically across all published blog articles (/blog/*).',
    defaultScope: 'collection_blog',
    defaultRoute: '/blog/*',
    sampleJson: {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: 'Agentic AI & Product Design Insights',
      description: 'Practical guides and mental models for AI product designers and builders.',
      author: {
        '@type': 'Organization',
        name: 'Studio Incubator',
        url: 'https://www.studioincubator.com',
      },
      publisher: {
        '@type': 'Organization',
        name: 'Studio Incubator',
        logo: {
          '@type': 'ImageObject',
          url: 'https://www.studioincubator.com/studio-incubator-logo-navy.png',
        },
      },
      inLanguage: 'en-IN',
    },
  },
  {
    type: 'FAQPage',
    label: 'Blog Article FAQ Template (All Blogs)',
    description: 'Schema template applied across blog articles with FAQs (/blog/*). Blog posts with FAQs in the editor automatically synthesize rich FAQPage structured data.',
    defaultScope: 'collection_blog',
    defaultRoute: '/blog/*',
    sampleJson: {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: [
        {
          '@type': 'Question',
          name: 'What is agentic AI in simple words?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Agentic AI is AI that is given a goal rather than a single question. It plans the steps, uses tools, and acts on its own, checking in with a person when it should.',
          },
        },
      ],
    },
  },
  {
    type: '@graph (Global Master)',
    label: 'Global Compound Graph (Org + WebSite + Navigation)',
    description: 'Combines EducationalOrganization, WebSite search action, and Sitewide ItemList navigation into a single unified @graph script.',
    defaultScope: 'global',
    defaultRoute: '*',
    sampleJson: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'EducationalOrganization',
          '@id': 'https://www.studioincubator.com/#organization',
          name: 'Studio Incubator',
          url: 'https://www.studioincubator.com',
          logo: 'https://www.studioincubator.com/studio-incubator-logo-navy.png',
          description: 'The learning studio of Qquench in Shivajinagar, Pune offering in-person intensive AI Product Design and Agentic AI programmes.',
          telephone: '+917030508811',
          address: {
            '@type': 'PostalAddress',
            streetAddress: '101, Anushree Apartment, Ghole Road, opp. MJM Hospital Lane, above Hotel Namaskar',
            addressLocality: 'Shivajinagar, Pune',
            addressRegion: 'Maharashtra',
            postalCode: '411005',
            addressCountry: 'IN',
          },
        },
        {
          '@type': 'WebSite',
          '@id': 'https://www.studioincubator.com/#website',
          url: 'https://www.studioincubator.com',
          name: 'Studio Incubator',
          potentialAction: {
            '@type': 'SearchAction',
            target: 'https://www.studioincubator.com/blog?q={search_term_string}',
            'query-input': 'required name=search_term_string',
          },
        },
        {
          '@type': 'ItemList',
          '@id': 'https://www.studioincubator.com/#site-navigation',
          name: 'Studio Incubator Main Navigation',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', url: 'https://www.studioincubator.com/' },
            { '@type': 'ListItem', position: 2, name: 'AI Programme', url: 'https://www.studioincubator.com/ai-programme' },
            { '@type': 'ListItem', position: 3, name: 'Fees & Scholarships', url: 'https://www.studioincubator.com/fees' },
            { '@type': 'ListItem', position: 4, name: 'Book a Session', url: 'https://www.studioincubator.com/book-a-session' },
            { '@type': 'ListItem', position: 5, name: 'Apply', url: 'https://www.studioincubator.com/apply' },
          ],
        },
      ],
    },
  },
  {
    type: '@graph (Programme Master)',
    label: 'Course Page Compound Graph (Course + FAQ + Breadcrumbs)',
    description: 'Combines Course schema, admissions FAQPage, and BreadcrumbList into a single unified @graph script for /ai-programme.',
    defaultScope: 'page',
    defaultRoute: '/ai-programme',
    sampleJson: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Course',
          '@id': 'https://www.studioincubator.com/ai-programme#course',
          name: 'Professional Certificate Programme in AI Product Design and Agentic AI',
          description: '12-week intensive in-person programme in Pune covering Agentic AI, LLM orchestration, and AI product design.',
          provider: {
            '@type': 'EducationalOrganization',
            name: 'Studio Incubator',
            url: 'https://www.studioincubator.com',
          },
          offers: {
            '@type': 'Offer',
            price: '120000',
            priceCurrency: 'INR',
            availability: 'https://schema.org/LimitedAvailability',
          },
        },
        {
          '@type': 'FAQPage',
          '@id': 'https://www.studioincubator.com/ai-programme#faq',
          mainEntity: [
            {
              '@type': 'Question',
              name: 'Do I need prior coding experience to join this AI programme?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'No prior coding experience is required. The programme is designed for product thinkers, designers, founders, and professionals who want to build with Agentic AI.',
              },
            },
          ],
        },
        {
          '@type': 'BreadcrumbList',
          '@id': 'https://www.studioincubator.com/ai-programme#breadcrumb',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.studioincubator.com' },
            { '@type': 'ListItem', position: 2, name: 'AI Programme', item: 'https://www.studioincubator.com/ai-programme' },
          ],
        },
      ],
    },
  },
  {
    type: 'Multi-Schema (Array)',
    label: 'Multi-Schema List [ Course, FAQPage ]',
    description: 'Multiple standalone schema entities bundled inside a standard JSON array list [ ... ].',
    defaultScope: 'page',
    defaultRoute: '/ai-programme',
    sampleJson: [
      {
        '@context': 'https://schema.org',
        '@type': 'Course',
        name: 'AI Product Design and Agentic AI Course',
        description: '12-week intensive programme in Pune.',
        provider: {
          '@type': 'EducationalOrganization',
          name: 'Studio Incubator',
        },
      },
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: [
          {
            '@type': 'Question',
            name: 'Who should take this course?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Designers, product managers, engineers, and founders looking to master agentic systems and AI workflows.',
            },
          },
        ],
      },
    ] as unknown as Record<string, unknown>,
  },
]

export interface DetectedSchemaInfo {
  primaryType: string
  allTypes: string[]
  isMulti: boolean
  kind: 'single' | 'graph' | 'array' | 'multi_type' | 'custom'
  suggestedLabel?: string
}

/**
 * Automatically detects schema types, @graph compounds, arrays, and multi-typed entities from raw JSON-LD.
 * Allows the user to paste any structured data without manually keying in the schema type.
 */
export function extractSchemaTypesFromJson(jsonString: string): DetectedSchemaInfo {
  if (!jsonString || !jsonString.trim()) {
    return {
      primaryType: '',
      allTypes: [],
      isMulti: false,
      kind: 'custom',
    }
  }

  try {
    const parsed = JSON.parse(jsonString)

    // Case 1: @graph compound object: { "@context": "https://schema.org", "@graph": [ ... ] }
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed) && Array.isArray(parsed['@graph'])) {
      const graphItems = parsed['@graph'] as Array<Record<string, unknown>>
      const types: string[] = []
      for (const item of graphItems) {
        if (item && typeof item === 'object') {
          if (typeof item['@type'] === 'string') {
            types.push(item['@type'])
          } else if (Array.isArray(item['@type'])) {
            types.push(...item['@type'].filter((t): t is string => typeof t === 'string'))
          }
        }
      }
      const uniqueTypes = Array.from(new Set(types))
      const typeSummary = uniqueTypes.length > 0 ? `@graph (${uniqueTypes.join(', ')})` : '@graph'
      return {
        primaryType: typeSummary,
        allTypes: uniqueTypes,
        isMulti: true,
        kind: 'graph',
        suggestedLabel:
          uniqueTypes.length > 0
            ? `${uniqueTypes.slice(0, 3).join(' & ')} Schema (Compound Graph)`
            : 'Compound Graph Schema',
      }
    }

    // Case 2: Root Array of Schemas: [ { "@type": "Course" }, { "@type": "FAQPage" } ]
    if (Array.isArray(parsed)) {
      const types: string[] = []
      for (const item of parsed) {
        if (item && typeof item === 'object') {
          if (typeof item['@type'] === 'string') {
            types.push(item['@type'])
          } else if (Array.isArray(item['@type'])) {
            types.push(...item['@type'].filter((t): t is string => typeof t === 'string'))
          }
        }
      }
      const uniqueTypes = Array.from(new Set(types))
      const typeSummary = uniqueTypes.length > 0 ? `Multi-Schema (${uniqueTypes.join(', ')})` : 'Array'
      return {
        primaryType: typeSummary,
        allTypes: uniqueTypes,
        isMulti: true,
        kind: 'array',
        suggestedLabel:
          uniqueTypes.length > 0 ? `${uniqueTypes.slice(0, 3).join(' & ')} Multi-Schema` : 'Multi-Schema List',
      }
    }

    // Case 3: Single Entity with multi-type array: { "@type": ["Course", "Product"] }
    if (parsed && typeof parsed === 'object' && Array.isArray(parsed['@type'])) {
      const types = (parsed['@type'] as unknown[]).filter((t): t is string => typeof t === 'string')
      return {
        primaryType: types.join(', '),
        allTypes: types,
        isMulti: types.length > 1,
        kind: 'multi_type',
        suggestedLabel: `${types.join(' & ')} Schema`,
      }
    }

    // Case 4: Standard Single Entity: { "@type": "Course" }
    if (parsed && typeof parsed === 'object' && typeof parsed['@type'] === 'string') {
      const type = parsed['@type'].trim()
      return {
        primaryType: type,
        allTypes: [type],
        isMulti: false,
        kind: 'single',
        suggestedLabel: `${type} Schema`,
      }
    }

    return {
      primaryType: 'Custom',
      allTypes: ['Custom'],
      isMulti: false,
      kind: 'custom',
    }
  } catch {
    return {
      primaryType: '',
      allTypes: [],
      isMulti: false,
      kind: 'custom',
    }
  }
}
