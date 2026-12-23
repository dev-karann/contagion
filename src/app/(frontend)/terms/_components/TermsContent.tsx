'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'

export interface TermsSection {
  id: string
  title: string
  content: string[]
  bullets?: string[]
  afterBullets?: string[]
  callout?: boolean
  link?: { label: string; href: string }
}

const TERMS_SECTIONS: TermsSection[] = [
  {
    id: 'about-these-terms',
    title: '1. About these Terms',
    content: [
      'These Terms and Conditions ("Terms") govern your access to and use of [www.contagion-domain.com] and its pages, content, forms and newsletters (together, the "Website").',
      'The Website is owned and operated by Qquench Media Pvt. Ltd., a private limited company incorporated in India with its registered office at [registered office address], Pune, Maharashtra, India (CIN: U22220PN2015PTC157198). CONTAGION is a brand and studio of Qquench Media Pvt. Ltd. In these Terms, "CONTAGION", "we", "us" and "our" mean Qquench Media Pvt. Ltd., and "you" means any person or organisation using the Website.',
      'By using the Website, you agree to these Terms and to our Privacy Policy. If you do not agree, please do not use the Website. If you use the Website on behalf of an organisation, you confirm you are authorised to accept these Terms for it.',
    ],
  },
  {
    id: 'who-may-use-the-website',
    title: '2. Who may use the Website',
    content: [
      'The Website is intended for business users and adults. You must be at least 18 years old, or the age of majority where you live, to submit an enquiry, subscribe or apply for a role.',
    ],
  },
  {
    id: 'our-services-and-client-engagements',
    title: '3. Our services and client engagements',
    content: [
      'The Website describes the brand strategy, identity, naming, packaging, campaign, film and motion, digital and AI-assisted services offered by CONTAGION. This description is general information, not an offer to contract.',
    ],
    bullets: [
      'Separate agreements govern projects. Every client engagement is governed by a written proposal, statement of work, master services agreement or similar contract signed by both parties (a "Project Agreement"). If a Project Agreement conflicts with these Terms, the Project Agreement prevails for that engagement.',
      'Scope, fees and timelines are set only in the Project Agreement. Indicative prices, durations, deliverables, process stages and service descriptions on the Website may change and are not binding.',
      'Ownership and usage rights in deliverables, including footage, music, typefaces, photography and talent, are agreed in writing in the Project Agreement. Third-party licences remain subject to their own terms.',
      'We may decline any enquiry or project at our discretion, including where it conflicts with an existing client, our values or the law.',
    ],
  },
  {
    id: 'no-guarantee-of-results',
    title: '4. No guarantee of results',
    content: [
      'Our work aims to make brand and business decisions clearer and better informed. Commercial results depend on your product, pricing, distribution, media spend, timing, execution and market conditions, which are outside our control. Unless a Project Agreement expressly says otherwise, we do not guarantee sales, conversions, reach, virality, rankings, market fit, investment, awards or any other outcome.',
    ],
  },
  {
    id: 'legal-regulatory-and-trademark-matters',
    title: '5. Legal, regulatory and trademark matters',
    content: [
      'We are a creative studio, not a law firm. Any naming checks, trademark searches, competitor reviews, packaging copy placement or claims guidance we give is preliminary and for creative direction only. You are responsible for obtaining independent legal advice on trademark clearance and registration, regulatory and labelling requirements, advertising claims, product safety and any other legal matter before you use or launch any work.',
    ],
  },
  {
    id: 'use-of-artificial-intelligence',
    title: '6. Use of artificial intelligence',
    content: [
      'We may use AI-assisted tools in research, creative exploration, production and adaptation, always with human direction, review and approval. We address rights, consent, disclosure and brand fit before using AI-generated imagery, footage, voices or likenesses in client work. How AI tools may be used on a project, and on any client data, is agreed in the Project Agreement.',
    ],
  },
  {
    id: 'our-intellectual-property',
    title: '7. Our intellectual property',
    content: [
      'The Website and everything on it, including the CONTAGION name and logo, text, articles, design, graphics, illustrations, photographs, films, animations, code, layouts and the selection and arrangement of content, are owned by or licensed to Qquench Media Pvt. Ltd. They are protected by Indian and international copyright, trademark and other laws.',
      'You may view, download and print pages for your own personal or internal business reference, such as evaluating us as a partner. Without our prior written permission, you must not:',
    ],
    bullets: [
      'copy, reproduce, republish, sell, license or distribute any content, except by sharing a link to the page;',
      'use the CONTAGION or Qquench name, logos or brand assets in a way that suggests endorsement or affiliation;',
      'frame or mirror the Website, or remove copyright, trademark or other notices;',
      'use any content, including case studies and creative work, to train, fine-tune, test or prompt artificial intelligence or machine learning systems, or to build datasets;',
      "reverse engineer or copy the Website's design, code or functionality.",
    ],
    afterBullets: ['All rights not expressly granted are reserved.'],
  },
  {
    id: 'client-work-and-case-studies',
    title: '8. Client work and case studies',
    content: [
      "Case studies, portfolio pieces and client names, logos and trademarks shown on the Website belong to their respective owners. They are shown with the client's permission or as allowed by our Project Agreement, for the sole purpose of presenting our work. Their appearance does not mean the owner endorses the Website or any other content on it.",
      'Self-initiated concepts, speculative designs and illustrative examples are clearly labelled and are not commissioned client work. If you believe your work or trademark appears on the Website without authorisation, contact us at [legal@contagion-domain.com] and we will review it promptly.',
    ],
  },
  {
    id: 'information-you-send-us',
    title: '9. Information you send us',
    content: [
      'When you send us an enquiry, brief, CV, portfolio, feedback or other material ("Submissions"):',
    ],
    bullets: [
      'you confirm the information is accurate and that you have the right to share it, including any personal data of other people;',
      'please do not send confidential information until a non-disclosure agreement or Project Agreement is in place. Until then, sending a Submission does not create a confidential relationship, although we will treat it with care and handle personal data under our Privacy Policy;',
      'ideas, concepts or suggestions you send without a signed agreement are given voluntarily. We may already be working on similar ideas independently, and we owe you no compensation if we develop something similar;',
      'submitting an enquiry does not create a client relationship or oblige either party to proceed, and submitting an application does not create an offer of employment.',
    ],
  },
  {
    id: 'acceptable-use',
    title: '10. Acceptable use',
    content: ['You agree not to:'],
    bullets: [
      'use the Website for any unlawful, fraudulent, defamatory, obscene or harmful purpose, or in breach of the Information Technology Act, 2000 and the rules made under it;',
      'submit false information, impersonate any person or organisation, or misrepresent your affiliation;',
      'send spam, chain letters, unsolicited advertising or malware;',
      'attempt to gain unauthorised access to the Website, its servers or connected systems, or probe, scan or test their vulnerability;',
      'disrupt or overload the Website, including through denial-of-service attacks;',
      'use bots, scrapers, crawlers or other automated means to access or collect content or data, except standard search engine indexing that follows our robots.txt file;',
      'collect personal data about other users or our team.',
    ],
    afterBullets: [
      'We may suspend or block access to the Website, or remove Submissions, if we reasonably believe these Terms have been breached.',
    ],
  },
  {
    id: 'newsletters-and-communications',
    title: '11. Newsletters and communications',
    content: [
      'If you subscribe to our newsletter or Thinking updates, we will send you emails about our articles, work, events and services. You can unsubscribe at any time through the link in each email. We will not send you marketing emails without your consent.',
    ],
  },
  {
    id: 'third-party-links-and-services',
    title: '12. Third-party links and services',
    content: [
      'The Website may link to or embed third-party websites, platforms and content, such as social networks, video players and client websites. We do not control them and are not responsible for their content, availability, security or privacy practices. Your use of them is at your own risk and subject to their terms.',
    ],
  },
  {
    id: 'website-availability-and-accuracy',
    title: '13. Website availability and accuracy',
    content: [
      'We work to keep the Website accurate and available, but it is provided on an "as is" and "as available" basis. To the extent the law allows, we make no warranty that:',
    ],
    bullets: [
      'the Website will be uninterrupted, timely, secure or free from errors, viruses or other harmful components;',
      'any content, including articles, insights, statistics and examples, is complete, current or suitable for your purposes.',
    ],
    afterBullets: [
      'Content in our Thinking section and elsewhere is general information, not professional, legal, financial or business advice. You should get advice suited to your circumstances before acting on it. We may change, suspend or withdraw any part of the Website at any time without notice.',
    ],
  },
  {
    id: 'limitation-of-liability',
    title: '14. Limitation of liability',
    content: ['To the fullest extent permitted by law:'],
    bullets: [
      'we are not liable for any indirect, incidental, special, consequential or punitive loss, or for any loss of profits, revenue, business, goodwill, data or opportunity, arising from your use of, or inability to use, the Website, even if we were advised of the possibility;',
      'our total aggregate liability arising from or relating to the Website and these Terms is limited to INR [10,000].',
    ],
    afterBullets: [
      'This section does not limit liability that cannot be limited by law, such as liability for fraud, or for death or personal injury caused by negligence. Liability under a Project Agreement is governed by that agreement.',
    ],
  },
  {
    id: 'indemnity',
    title: '15. Indemnity',
    content: [
      'You agree to indemnify and hold harmless Qquench Media Pvt. Ltd., its directors, employees and contractors from claims, losses, liabilities and reasonable costs, including legal fees, arising from your breach of these Terms, your misuse of the Website, or any Submission that infringes the rights of another person.',
    ],
  },
  {
    id: 'privacy',
    title: '16. Privacy',
    content: [
      'Our Privacy Policy explains how we collect and use personal data through the Website, including cookies. It forms part of these Terms.',
    ],
  },
  {
    id: 'force-majeure',
    title: '17. Force majeure',
    content: [
      'We are not responsible for any delay or failure to perform caused by events beyond our reasonable control, including natural disasters, epidemics, war, civil unrest, government action, power or internet failures, or failures of hosting and other service providers.',
    ],
  },
  {
    id: 'governing-law-and-disputes',
    title: '18. Governing law and disputes',
    content: [
      'These Terms are governed by the laws of India.',
      'If a dispute arises from these Terms or the Website, both parties will first try to resolve it in good faith by written notice and discussion for 30 days. If it is not resolved, it will be referred to final and binding arbitration by a sole arbitrator appointed by mutual agreement, under the Arbitration and Conciliation Act, 1996. The seat and venue of arbitration will be Pune, Maharashtra, and the language will be English.',
      'Subject to arbitration, the courts at Pune, Maharashtra, have exclusive jurisdiction. Either party may seek urgent interim relief from a competent court. This section does not take away any mandatory consumer protection rights you have under the law where you live.',
    ],
  },
  {
    id: 'general',
    title: '19. General',
    content: [],
    bullets: [
      'Changes to these Terms. We may update these Terms from time to time. The updated version takes effect when posted on this page with a new "Last updated" date. Your continued use of the Website after that means you accept the changes.',
      'Severability. If any provision is found invalid or unenforceable, the rest of these Terms remains in effect.',
      'No waiver. Our failure to enforce any right is not a waiver of that right.',
      'Assignment. You may not transfer your rights under these Terms. We may assign them to an affiliate or successor.',
      'Entire agreement. These Terms and the Privacy Policy are the entire agreement between you and us about the Website. They do not replace any Project Agreement.',
      'Language. These Terms are written in English. Any translation is for convenience only, and the English version prevails.',
    ],
  },
  {
    id: 'grievances-and-contact',
    title: '20. Grievances and contact',
    callout: true,
    content: [
      'In line with the Information Technology Act, 2000 and the rules made under it, you can report a concern about content on the Website, or any other grievance, to our Grievance Officer:',
      'Grievance Officer\nQquench Media Pvt. Ltd.\n[Registered office address], Pune, Maharashtra [PIN], India\nEmail: [grievance@contagion-domain.com]',
      'We acknowledge grievances within 24 hours and aim to resolve them within 15 days.',
      'For general questions about these Terms, email [legal@contagion-domain.com].',
    ],
    link: {
      label: 'Read our Privacy Policy →',
      href: '/privacy',
    },
  },
]

export default function TermsContent() {
  const [activeId, setActiveId] = useState<string>(TERMS_SECTIONS[0].id)

  useEffect(() => {
    const handleScroll = () => {
      const offset = 160
      let currentId = TERMS_SECTIONS[0].id

      for (const section of TERMS_SECTIONS) {
        const el = document.getElementById(section.id)
        if (el) {
          const rect = el.getBoundingClientRect()
          if (rect.top <= offset) {
            currentId = section.id
          }
        }
      }
      setActiveId(currentId)
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    handleScroll()
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id)
    if (!el) return
    setActiveId(id)
    el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <section
      className="w-full bg-white text-black py-16 lg:py-24"
      aria-label="Terms and Conditions"
    >
      <div className="wrap">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          {/* Left Column: Section Titles */}
          <aside className="lg:col-span-4 lg:sticky lg:top-28">
            <p className="text-[16px] font-semibold text-black mb-4">On this page</p>
            <nav aria-label="Terms and Conditions sections" className="flex flex-col">
              {TERMS_SECTIONS.map((section) => {
                const isActive = activeId === section.id
                return (
                  <button
                    key={section.id}
                    type="button"
                    onClick={() => scrollToSection(section.id)}
                    className={`text-left py-1.5 text-[16px] text-black transition-colors ${
                      isActive ? 'font-medium' : 'font-light'
                    }`}
                  >
                    {section.title}
                  </button>
                )
              })}
            </nav>
          </aside>

          {/* Right Column: Scrollable Sections */}
          <div className="lg:col-span-8 space-y-[100px]">
            {TERMS_SECTIONS.map((section) => (
              <React.Fragment key={section.id}>
                <article
                  id={section.id}
                  className={`scroll-mt-28 ${
                    section.callout
                      ? 'bg-[#f2f2f2] border-l-4 border-[#ed6123] rounded-lg p-8'
                      : ''
                  }`}
                >
                  <h2 className="text-[36px] font-medium tracking-tight mb-5">{section.title}</h2>
                  <div className="space-y-4 text-[18px] font-light leading-relaxed text-black whitespace-pre-line">
                    {section.content.map((paragraph, idx) => (
                      <p key={idx}>{paragraph}</p>
                    ))}
                    {section.bullets && section.bullets.length > 0 && (
                      <ul className="list-disc pl-6 space-y-2">
                        {section.bullets.map((bullet, idx) => (
                          <li key={idx}>{bullet}</li>
                        ))}
                      </ul>
                    )}
                    {section.afterBullets?.map((paragraph, idx) => (
                      <p key={`after-${idx}`}>{paragraph}</p>
                    ))}
                  </div>
                </article>
                {section.link && (
                  <div className="!mt-8">
                    <Link
                      href={section.link.href}
                      className="inline-flex items-center text-[18px] font-normal text-[#ed1c79] hover:underline"
                    >
                      {section.link.label}
                    </Link>
                  </div>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
