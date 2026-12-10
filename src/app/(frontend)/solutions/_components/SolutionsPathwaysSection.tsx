import React from 'react'
import SecondaryButton from '@/components/ui/SecondaryButton'

const PATHWAY_ITEMS = [
  {
    title: 'An ambitious beginning',
    description:
      'You may have a viable idea and even early customer interest, but the brand needs a shared position before the website, logo, packaging and pitch pull in different directions.',
    href: '/solutions/launch-a-brand',
  },
  {
    title: 'Change with intention',
    description:
      'A rebrand can solve a genuine market problem or destroy recognition that took years to earn. The first task is to understand which parts of the existing identity still work.',
    href: '/solutions/reinvent-a-brand',
  },
  {
    title: 'A product deserves more than a launch date',
    description:
      'Product teams often coordinate ingredients, manufacturing, pricing and distribution well before agreeing on the story a customer will see. Packaging and campaigns then become disconnected tasks.',
    href: '/solutions/launch-a-product',
  },
  {
    title: 'Grow without becoming a visual jumble',
    description:
      'Adding variants or sub-brands creates pressure on hierarchy. Without a system, each new product becomes a fresh design exercise and the range stops feeling related.',
    href: '/solutions/expand-a-product-range',
  },
  {
    title: 'Be recognizable somewhere new',
    description:
      'A brand entering a new geography must balance familiar equity with differences in language, context, purchase habits and compliance. Literal translation rarely does the whole job.',
    href: '/solutions/enter-a-new-market',
  },
  {
    title: 'Make the first click count',
    description:
      'A digital presence must communicate legitimacy, useful information and an easy next action. Decorative originality does not compensate for unclear navigation or poor performance.',
    href: '/solutions/build-a-digital-presence',
  },
  {
    title: 'Make consistency do more work',
    description:
      'After a brand launches, teams often request isolated assets faster than they can learn from their previous work. Quality and recognition suffer as volume rises.',
    href: '/solutions/grow-my-brand',
  },
  {
    title: 'The right conversation, when it matters',
    description:
      'Customers expect useful answers, not another confusing menu. Businesses need to respond consistently without pretending that automation can safely handle every situation.',
    href: '/solutions/automate-customer-engagement',
  },
]

export const SolutionsPathwaysSection: React.FC = () => {
  return (
    <section
      data-nav-theme="dark"
      className="w-full bg-black text-white pt-[100px] pb-[100px]"
      aria-label="Explore the pathways"
    >
      <div className="wrap">
        <h2 className="d1 text-white mb-14 md:mb-16">
          Explore the
          <br />
          pathways
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 lg:gap-x-16 gap-y-10 items-start">
          {PATHWAY_ITEMS.map((item) => (
            <article key={item.title} className="border-b border-[#636363] pb-8 flex flex-col">
              <h3 className="text-[20px] font-medium text-white leading-snug mb-3">
                {item.title}
              </h3>

              <p className="txt !text-white mb-5">
                {item.description}
              </p>

              <div>
                <SecondaryButton href={item.href} className="!text-white">
                  Explore Case Study
                </SecondaryButton>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

export default SolutionsPathwaysSection
