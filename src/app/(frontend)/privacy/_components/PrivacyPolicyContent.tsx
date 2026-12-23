'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'

export interface PrivacySection {
  id: string
  title: string
  content: string[]
  callout?: boolean
  link?: { label: string; href: string }
  bullets?: string[]
  afterBullets?: string[]
  table?: {
    headers: string[]
    rows: string[][]
  }
  afterTable?: string[]
  blocks?: {
    subheading?: string
    paragraphs?: string[]
    bullets?: string[]
  }[]
}

const PRIVACY_SECTIONS: PrivacySection[] = [
  {
    id: 'who-we-are',
    title: '1. Who we are',
    content: [
      'CONTAGION is a brand design and video studio operated by Qquench Media Pvt. Ltd., a private limited company incorporated in India with its registered office at [registered office address], Pune, Maharashtra, India (CIN: U22220PN2015PTC157198). In this policy, "CONTAGION", "we", "us" and "our" mean Qquench Media Pvt. Ltd. acting under the CONTAGION brand.',
      'This policy explains how we collect, use, share and protect personal data when you visit [www.contagion-domain.com] (the "Website"), contact us, subscribe to our updates, apply to work with us, or work with us as a client, partner or supplier.',
      'For personal data covered by this policy, Qquench Media Pvt. Ltd. is the Data Fiduciary under India\'s Digital Personal Data Protection Act, 2023 ("DPDP Act") and the controller under the EU and UK General Data Protection Regulations ("GDPR"), where those laws apply.',
    ],
  },
  {
    id: 'scope',
    title: '2. Scope',
    content: [
      'This policy applies to personal data we handle for our own purposes. It does not apply to:',
    ],
    bullets: [
      'personal data we process on a client\'s behalf during a project, such as customer feedback, CRM records or research participant data. There, the client decides how the data is used and we act as its processor under the project agreement;',
      'third-party websites, platforms or social networks linked from the Website, which have their own privacy policies.',
    ],
  },
  {
    id: 'personal-data-we-collect',
    title: '3. Personal data we collect',
    content: [],
    blocks: [
      {
        subheading: 'Information you give us',
        bullets: [
          'Enquiries and project briefs: name, email address, phone number, company, job title, country, budget range, timelines and any details you choose to share about your project through the Start a Project form, email, phone or messaging apps.',
          'Newsletter and Thinking updates: email address, name and topic preferences.',
          'Job and internship applications: name, contact details, CV, portfolio links, work history, education, references, expected compensation and anything else you include.',
          'Clients, partners and suppliers: business contact details, billing and payment details, GST and tax identifiers, contract records, project communications and meeting notes.',
          'Events, workshops and interviews: registration details, dietary or accessibility needs you tell us about, and, with your consent, photographs, audio or video recordings.',
        ],
      },
      {
        subheading: 'Information collected automatically',
        bullets: [
          'Device and usage data: IP address, approximate location derived from it, browser type, device type, operating system, referring page, pages viewed, time spent and links clicked.',
          'Cookies and similar technologies: see section 9.',
        ],
      },
      {
        subheading: 'Information from other sources',
        bullets: [
          'Public professional profiles such as LinkedIn, company websites and business directories, when we research a prospective client or partner.',
          'Referrals from clients, partners or recruiters.',
          'Analytics and advertising partners, in aggregated or pseudonymised form.',
        ],
        paragraphs: [
          'We do not ask for sensitive data such as health, financial account passwords, biometric data, religious beliefs, caste or sexual orientation through the Website. Please do not send it to us. If it is needed for a specific purpose, such as an accessibility adjustment for an interview, we will ask for your explicit consent first.',
        ],
      },
    ],
  },
  {
    id: 'how-we-use-personal-data',
    title: '4. How we use your personal data and why',
    content: [],
    table: {
      headers: [
        'Purpose',
        'Data used',
        'Legal basis under the DPDP Act',
        'Legal basis under GDPR',
      ],
      rows: [
        [
          'Respond to enquiries and prepare proposals',
          'Enquiry and contact data',
          'Consent given when you submit the form, or a voluntarily provided legitimate use (section 7(a))',
          'Steps before entering a contract, legitimate interests',
        ],
        [
          'Deliver and manage projects, invoice and collect payment',
          'Client, contact, billing and project data',
          'Legitimate use for the purpose you provided the data',
          'Performance of a contract',
        ],
        [
          'Send newsletters, Thinking articles and event invitations',
          'Email, name, preferences',
          'Consent',
          'Consent',
        ],
        [
          'Run and secure the Website, prevent fraud and spam',
          'Device, usage and log data',
          'Legitimate use, and compliance with law',
          'Legitimate interests',
        ],
        [
          'Measure and improve the Website and our content',
          'Analytics cookie data',
          'Consent',
          'Consent',
        ],
        [
          'Assess job and internship applications',
          'Application data',
          'Consent',
          'Steps before entering a contract, legitimate interests',
        ],
        [
          'Show our work, with client approval',
          'Names, images and quotes in case studies',
          'Consent of the people featured',
          'Consent or legitimate interests',
        ],
        [
          'Meet legal, tax, accounting and regulatory duties',
          'Billing, contract and transaction records',
          'Compliance with law',
          'Legal obligation',
        ],
        [
          'Establish, exercise or defend legal claims',
          'Relevant records',
          'Compliance with law',
          'Legitimate interests',
        ],
      ],
    },
    afterTable: [
      'We will not use your personal data for a purpose that is materially different from the one stated here without telling you and, where the law requires, asking for your consent again.',
    ],
  },
  {
    id: 'consent-and-withdrawal',
    title: '5. Consent and how to withdraw it',
    content: [
      'Where we rely on your consent, we ask for it in clear language, separately for each purpose, through an unticked checkbox or an equivalent clear action. You can withdraw consent at any time, as easily as you gave it, by:',
    ],
    bullets: [
      'clicking "unsubscribe" in any email we send;',
      'changing your choices in the cookie settings link in the Website footer; or',
      'writing to [privacy@contagion-domain.com].',
    ],
    afterBullets: [
      'Withdrawing consent does not affect processing that happened before you withdrew it. We will stop processing, and ask our processors to stop, within a reasonable time, unless the law requires or permits us to keep the data.',
    ],
  },
  {
    id: 'artificial-intelligence-tools',
    title: '6. Artificial intelligence tools',
    content: [
      'We use AI-assisted tools in some creative, research and production work, always with human direction and review. We do not use your personal data to make decisions about you that have legal or similarly significant effects based solely on automated processing.',
      'We do not upload enquiry, applicant or client personal data to AI tools that use inputs to train their public models. Any use of AI tools on client data is agreed with the client in the project scope.',
    ],
  },
  {
    id: 'who-we-share-personal-data-with',
    title: '7. Who we share personal data with',
    content: [
      'We do not sell your personal data, and we do not share it for cross-context behavioural advertising. We share it only as follows:',
    ],
    bullets: [
      'Group company: Qquench Media Pvt. Ltd. teams that support CONTAGION, such as finance, administration and technology.',
      'Service providers acting on our instructions: website hosting and content management, email and newsletter platforms, form and CRM tools, cloud storage, video conferencing, analytics, accounting and payment processors, and recruitment platforms. We bind them by contract to process data only for our stated purposes and to keep it secure.',
      'Creative and production partners: freelancers, photographers, film crews, printers or packaging vendors, only where needed to deliver your project and under confidentiality obligations.',
      'Professional advisers: lawyers, auditors, accountants and insurers.',
      'Authorities: courts, regulators, law enforcement or government bodies, when the law requires or to protect our rights, our people or others.',
      'Business transfers: a buyer, investor or successor if we are involved in a merger, acquisition, restructuring or sale of assets, subject to this policy.',
    ],
    afterBullets: ['A current list of our main service providers is available on request.'],
  },
  {
    id: 'international-transfers',
    title: '8. International transfers',
    content: [
      'We are based in India, and some service providers store or process data in other countries, including the United States, the European Union and Singapore. Under the DPDP Act, we transfer personal data outside India only to countries the Government of India has not restricted.',
      "When we receive personal data from the EU, EEA, UK or Switzerland, we protect transfers to India and other countries with appropriate safeguards, such as the European Commission's Standard Contractual Clauses or the UK International Data Transfer Addendum, together with supplementary security measures. You can ask for a copy of the relevant safeguards.",
    ],
  },
  {
    id: 'cookies-and-similar-technologies',
    title: '9. Cookies and similar technologies',
    content: ['Cookies are small files placed on your device. We use:'],
    table: {
      headers: ['Type', 'What it does', 'Needs your consent'],
      rows: [
        [
          'Strictly necessary',
          'Keeps the Website secure, remembers cookie choices, loads pages correctly and blocks spam',
          'No',
        ],
        [
          'Analytics',
          'Counts visits and shows how pages perform, through [analytics provider, e.g. Google Analytics 4], with IP addresses shortened where available',
          'Yes',
        ],
        [
          'Functional',
          'Remembers preferences and plays embedded video from [e.g. Vimeo or YouTube]',
          'Yes',
        ],
        [
          'Marketing',
          'Measures campaigns and shows relevant ads on platforms such as [e.g. LinkedIn or Meta]',
          'Yes',
        ],
      ],
    },
    afterTable: [
      'Non-essential cookies are switched off until you accept them in our cookie banner. You can change your choice at any time through "Cookie settings" in the footer, or block cookies in your browser settings. Blocking some cookies can affect how parts of the Website work. Where your browser sends a Global Privacy Control signal, we treat it as an opt-out of marketing cookies.',
    ],
  },
  {
    id: 'how-long-we-keep-personal-data',
    title: '10. How long we keep personal data',
    content: [
      'We keep personal data only as long as the purpose needs it or the law requires, and then delete or anonymise it.',
    ],
    table: {
      headers: ['Data', 'How long we keep it'],
      rows: [
        ['Enquiries that do not become projects', '24 months from our last contact'],
        [
          'Client, contract and project records',
          'Duration of the relationship plus 8 years, for tax, accounting and limitation periods',
        ],
        [
          'Invoices and financial records',
          'At least 8 years, as Indian tax and company law requires',
        ],
        [
          'Newsletter subscriptions',
          'Until you unsubscribe, then a suppression record so we do not email you again',
        ],
        [
          'Unsuccessful job applications',
          '12 months, unless you agree to a longer period for future roles',
        ],
        ['Website analytics data', '14 months'],
        [
          'Server and security logs',
          'At least 1 year from the date of processing, as the DPDP Rules require',
        ],
      ],
    },
    afterTable: [
      'Where we plan to erase data that you gave us on the basis of consent because its purpose has ended, and the law allows, we will notify you at least 48 hours before we do so, so you can contact us if you want it kept.',
    ],
  },
  {
    id: 'how-we-protect-personal-data',
    title: '11. How we protect personal data',
    content: [
      'We use reasonable security safeguards suited to the nature of the data, including encryption in transit and at rest where available, access controls based on role and need, multi-factor authentication on key systems, regular backups, access logging and monitoring, and confidentiality obligations for staff and contractors.',
      'No method of transmission or storage is completely secure. If a personal data breach affects you, we will tell you without undue delay, in plain language, what happened, its likely consequences, what we are doing and what you can do. We will also report it to the Data Protection Board of India and, where GDPR applies, to the relevant supervisory authority within the time the law requires.',
    ],
  },
  {
    id: 'your-rights',
    title: '12. Your rights',
    content: ['Depending on where you live, you have the right to:'],
    bullets: [
      'Access a summary of the personal data we process about you, the processing activities and the parties we have shared it with;',
      'Correct inaccurate or misleading data and complete or update it;',
      'Erase data we no longer need, or that you no longer consent to us processing;',
      'Withdraw consent at any time;',
      'Nominate another person to exercise your rights if you die or become incapable, as the DPDP Act allows;',
      'Grievance redressal through our Grievance Officer, and then through the Data Protection Board of India;',
      'under GDPR, also restrict or object to processing, including to direct marketing at any time, and receive your data in a portable format;',
      'under US state privacy laws, where they apply, know, delete and correct your data, and opt out of sale, sharing or targeted advertising. We do not sell or share personal data in that sense.',
    ],
    afterBullets: [
      'To use any right, email [privacy@contagion-domain.com] with the subject "Privacy request". We may need to verify your identity before acting. We respond within 30 days and in any case within the period the applicable law sets, which is 90 days at most under the DPDP Rules. We will not treat you differently for using your rights.',
    ],
  },
  {
    id: 'grievance-officer-and-complaints',
    title: '13. Grievance Officer and complaints',
    callout: true,
    content: [
      'You can raise any concern about how we handle personal data with our Grievance Officer, who is also our contact for data protection questions:',
      'Grievance Officer\nQquench Media Pvt. Ltd.\n[Registered office address], Pune, Maharashtra [PIN], India\nEmail: [grievance@contagion-domain.com]\nPhone: [+91 XXXXX XXXXX], [Monday to Friday, 10:00 to 18:00 IST]',
      'We acknowledge grievances within 48 hours and aim to resolve them within 30 days. If you are not satisfied, you can complain to the Data Protection Board of India. If you are in the EU, EEA or UK, you can also complain to your local data protection authority.',
    ],
  },
  {
    id: 'children',
    title: '14. Children',
    content: [
      'The Website and our services are for businesses and adults. We do not knowingly collect personal data from anyone under 18. If we learn that we have, we will delete it unless a parent or lawful guardian has given verifiable consent. Where a client project involves minors, such as in a film or campaign, we work only with documented consent from a parent or guardian, and never use that data for tracking, behavioural monitoring or targeted advertising.',
    ],
  },
  {
    id: 'third-party-links-and-embedded-content',
    title: '15. Third-party links and embedded content',
    content: [
      'The Website may link to or embed content from other sites, such as video players, social networks and client websites. Those sites may collect data about you under their own policies. We are not responsible for their practices.',
    ],
  },
  {
    id: 'changes-to-this-policy',
    title: '16. Changes to this policy',
    content: [
      'We may update this policy when our practices or the law change. We will post the new version on this page with a new "Last updated" date. If a change is significant, we will tell you by email or a notice on the Website, and ask for fresh consent where the law requires.',
    ],
  },
  {
    id: 'contact-us',
    title: '17. Contact us',
    content: [
      'For any question about this policy, email [privacy@contagion-domain.com] or write to Qquench Media Pvt. Ltd., [registered office address], Pune, Maharashtra [PIN], India.',
      'You can ask for this policy in English or in any language listed in the Eighth Schedule to the Constitution of India.',
    ],
    link: {
      label: 'Read our Terms and Conditions →',
      href: '/terms',
    },
  },
]

export default function PrivacyPolicyContent() {
  const [activeId, setActiveId] = useState<string>(PRIVACY_SECTIONS[0].id)

  useEffect(() => {
    const handleScroll = () => {
      const offset = 160
      let currentId = PRIVACY_SECTIONS[0].id

      for (const section of PRIVACY_SECTIONS) {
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
    <section className="w-full bg-white text-black py-16 lg:py-24" aria-label="Privacy Policy">
      <div className="wrap">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          {/* Left Column: Section Titles */}
          <aside className="lg:col-span-4 lg:sticky lg:top-28">
            <p className="text-[16px] font-semibold text-black mb-4">On this page</p>
            <nav aria-label="Privacy Policy sections" className="flex flex-col">
              {PRIVACY_SECTIONS.map((section) => {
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
            {PRIVACY_SECTIONS.map((section) => (
              <article
                key={section.id}
                id={section.id}
                className={`scroll-mt-28 ${
                  section.callout
                    ? 'bg-[#f2f2f2] border-l-4 border-[#ed6123] rounded-lg p-8'
                    : ''
                }`}
              >
                <h2 className="text-[36px] font-medium tracking-tight mb-5">
                  {section.title}
                </h2>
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
                  {section.blocks?.map((block, bIdx) => (
                    <div key={`block-${bIdx}`} className="space-y-3 pt-2">
                      {block.subheading && (
                        <h3 className="text-[20px] font-medium text-black">{block.subheading}</h3>
                      )}
                      {block.bullets && block.bullets.length > 0 && (
                        <ul className="list-disc pl-6 space-y-2">
                          {block.bullets.map((bullet, idx) => (
                            <li key={idx}>{bullet}</li>
                          ))}
                        </ul>
                      )}
                      {block.paragraphs?.map((paragraph, idx) => (
                        <p key={idx}>{paragraph}</p>
                      ))}
                    </div>
                  ))}
                  {section.table && (
                    <div className="overflow-x-auto pt-2">
                      <table className="w-full border-collapse border border-neutral-200 text-left text-[15px]">
                        <thead>
                          <tr className="bg-neutral-50">
                            {section.table.headers.map((header, hIdx) => (
                              <th
                                key={hIdx}
                                className="border border-neutral-200 px-4 py-3 font-medium text-black"
                              >
                                {header}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {section.table.rows.map((row, rIdx) => (
                            <tr key={rIdx}>
                              {row.map((cell, cIdx) => (
                                <td
                                  key={cIdx}
                                  className="border border-neutral-200 px-4 py-3 align-top"
                                >
                                  {cell}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                  {section.afterTable?.map((paragraph, idx) => (
                    <p key={`after-table-${idx}`}>{paragraph}</p>
                  ))}
                  {section.link && (
                    <div className="pt-2">
                      <Link
                        href={section.link.href}
                        className="inline-flex items-center text-[18px] font-normal text-[#ed1c79] hover:underline"
                      >
                        {section.link.label}
                      </Link>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
