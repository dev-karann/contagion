import React from 'react'

export const UsefulDetailsSection: React.FC = () => {
  return (
    <section
      className="w-full bg-white pt-[100px] pb-[60px]"
      aria-label="Useful details to share"
    >
      <div className="wrap">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-start">
          <div className="lg:col-span-5">
            <p className="spread flex items-center gap-3 text-black">
              <span
                className="inline-block h-1.5 w-1.5 rounded-full bg-black shrink-0"
                aria-hidden="true"
              />
              <span>USEFUL DETAILS TO SHARE</span>
            </p>
          </div>

          <div className="lg:col-span-7">
            <p className="text-[22px] md:text-[26px] font-light text-black leading-snug">
              Your organization and website; target audience and markets; services of interest;
              available research and creative assets; desired launch timing; relevant
              decision-makers; approximate budget band; and any legal or production constraints. You
              may omit confidential information until a suitable agreement is in place.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

export default UsefulDetailsSection
