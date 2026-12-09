import React from 'react'
import Image from 'next/image'
import { cdnAsset } from '@/lib/cdn'

export const AiNativeLivingSystemsSection: React.FC = () => {
  return (
    <section
      className="w-full bg-white pt-[20px] pb-[60px]"
      aria-label="Living brand systems and automation"
    >
      <div className="wrap">
        <div className="grid grid-cols-1 lg:grid-cols-12 border border-black/10 bg-white overflow-hidden">
          <div className="lg:col-span-6 relative min-h-[320px] lg:min-h-[460px] bg-surface">
            <Image
              src={cdnAsset('/images/homepage-cards-stack-1.webp')}
              alt="Living brand systems and automation"
              fill
              sizes="(max-width: 1023px) 100vw, 50vw"
              className="object-cover object-center"
            />
          </div>

          <div className="lg:col-span-6 flex flex-col justify-center p-8 md:p-12 lg:p-16">
            <h2 className="d1 !font-medium text-black mb-5">
              Living brand systems
              <br />
              and automation
            </h2>
            <p className="txt max-w-md">
              Connect brand guidance, approved assets and content operations. Over time, this can
              reduce repetitive production and support consistent work across teams. Scope depends
              on the client technology, governance and integration needs.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

export default AiNativeLivingSystemsSection
