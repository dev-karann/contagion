import React from 'react'
import VideoCard from '@/components/ui/VideoCard'

export const StudioVideosSection: React.FC = () => {
  return (
    <div className="mt-[18px] grid gap-[18px] md:grid-cols-2">
      {/* Video 1: A studio session in 90 seconds */}
      <VideoCard
        tag="Inside the studio"
        tagVariant="light-yellow"
        title="A studio session in 90 seconds"
        description={<>Plan, build, critique, close.</>}
        duration="[1:30]"
        ariaLabel="Video: A studio session in 90 seconds (coming soon)"
      />

      {/* Video 2: What a board defence looks like */}
      <VideoCard
        tag="Capstone"
        tagVariant="light-yellow"
        title="What a board defence looks like"
        description={<>A learner demonstrates their agent live and answers the panel.</>}
        duration="[2:00]"
        ariaLabel="Video: What a board defence looks like (coming soon)"
      />
    </div>
  )
}

export default StudioVideosSection
