import React from 'react'
import PrimaryButton from '@/components/ui/PrimaryButton'
import DownIndicator from '@/components/ui/DownIndicator'

export const ConnectTribesSection: React.FC = () => {
  return (
    <section className="w-full bg-white pt-[60px] pb-[100px]" aria-label="Connect to your tribes">
      <div className="wrap">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left: Spreaded Eyebrow */}
          <div className="lg:col-span-6">
            <p className="spread flex items-center gap-3 text-black">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-black shrink-0" aria-hidden="true" />
              <span>CONNECT TO YOUR TRIBES</span>
            </p>
          </div>

          {/* Right: Statement + CTA */}
          <div className="lg:col-span-6 space-y-6">
            <h2 className="text-[30px] sm:text-[36px] lg:text-[40px] font-light leading-[1.18] tracking-[-0.02em] text-black">
              Your tribes could be your{' '}
              <strong className="font-medium">
                fellow employees, or customers, or investors, or users,
              </strong>{' '}
              just waiting for you to connect with each other.
            </h2>

            <p className="txt">
              We find the wild tribes that make ideas contagious.
            </p>

            <div className="pt-2">
              <PrimaryButton href="/contact" showLeftChevrons={false}>
                Lets connect
              </PrimaryButton>
            </div>
          </div>
        </div>

        {/* Bottom Centered Visual Down Indicator */}
        <div className="mt-16 md:mt-20 flex justify-center">
          <DownIndicator />
        </div>
      </div>
    </section>
  )
}

export default ConnectTribesSection
