import { MaintenancePreset } from './types'

export const MAINTENANCE_PRESETS: MaintenancePreset[] = [
  {
    id: 'coming_soon_dark',
    name: 'Coming Soon · Dark Studio',
    description: 'Full-page immersive midnight navy takeover with glowing yellow accent badge and admissions contact.',
    position: 'page',
    badge: 'Page Mode',
    htmlContent: `<div class="min-h-screen bg-midnight text-white flex flex-col items-center justify-center p-6 text-center selection:bg-yellow selection:text-ink">
  <div class="inline-flex items-center gap-2 bg-yellow/15 border border-yellow/30 px-3.5 py-1.5 rounded-full mb-6 shadow-sm">
    <span class="w-2 h-2 rounded-full bg-yellow animate-pulse shadow-[0_0_8px_#fffc6a]"></span>
    <span class="font-mono text-[11px] uppercase tracking-wider text-yellow font-bold">Cohort 1 Admissions • Launching Soon</span>
  </div>
  
  <h1 class="text-3xl sm:text-5xl md:text-6xl font-extrabold text-white mb-4 tracking-tight max-w-3xl leading-tight">
    The next era of AI Product Design is coming to Pune.
  </h1>
  
  <p class="text-sm sm:text-base text-midnight-muted max-w-xl mb-8 leading-relaxed">
    Studio Incubator's 12-week intensive programme in Shivajinagar. We are finalizing candidate onboarding and studio infrastructure.
  </p>
  
  <div class="flex flex-wrap items-center justify-center gap-3">
    <a href="mailto:hello@studioincubator.com" class="inline-flex items-center gap-2 bg-[var(--yellow)] text-ink font-bold text-xs sm:text-sm px-6 py-3 rounded-xl hover:brightness-95 transition-all shadow-sm">
      Contact Admissions Desk &rarr;
    </a>
    <a href="tel:+917030508811" class="inline-flex items-center gap-2 bg-white/10 hover:bg-white/15 border border-white/20 text-white font-semibold text-xs sm:text-sm px-6 py-3 rounded-xl transition-all">
      Call Studio (+91 70305 08811)
    </a>
  </div>
  
  <p class="mt-12 text-2xs text-midnight-muted/70 font-mono">
    Shivajinagar, Pune 411005 &bull; Studio Incubator &bull; Qquench Learning Studio
  </p>
</div>`,
  },
  {
    id: 'maintenance_clean',
    name: 'Scheduled Maintenance · Clean Studio',
    description: 'Full-page clean canvas notice with gear icon, direct founder contact, and status label.',
    position: 'page',
    badge: 'Page Mode',
    htmlContent: `<div class="min-h-screen bg-canvas text-ink flex flex-col items-center justify-center p-6 text-center">
  <div class="w-14 h-14 rounded-2xl bg-ink text-yellow flex items-center justify-center text-2xl mb-6 shadow-md">
    ⚙️
  </div>
  
  <div class="inline-flex items-center gap-2 bg-white border border-[var(--line-2)] px-3.5 py-1 rounded-full mb-4 shadow-3xs">
    <span class="font-mono text-2xs uppercase tracking-wider text-ink font-bold">Status • Scheduled Maintenance</span>
  </div>
  
  <h1 class="text-2xl sm:text-4xl font-extrabold text-ink mb-3 tracking-tight max-w-2xl leading-tight">
    We are upgrading our admissions & curriculum studio.
  </h1>
  
  <p class="text-xs sm:text-sm text-fg-2 max-w-lg mb-8 leading-relaxed">
    Studio Incubator is temporarily offline for scheduled infrastructure improvements. We will resume normal access shortly.
  </p>
  
  <div class="bg-white border border-[var(--line-2)] rounded-2xl p-5 max-w-md w-full shadow-2xs">
    <p class="text-2xs text-fg-3 mb-1.5 font-bold uppercase tracking-wider font-mono">Admissions Desk Direct Contact</p>
    <p class="text-xs sm:text-sm text-ink font-semibold">Juily & JB &bull; hello@studioincubator.com &bull; +91 70305 08811</p>
  </div>
</div>`,
  },
  {
    id: 'top_beta_glitch_notice',
    name: 'Beta Notice · WhatsApp Glitch',
    description: 'Top banner notifying visitors of beta testing with direct WhatsApp glitch reporting and dismissible button.',
    position: 'top',
    badge: 'Top Banner',
    htmlContent: `<div id="si-notice" role="region" aria-label="Site notice" class="relative w-full bg-[#132855] text-white">
  <div class="mx-auto flex min-h-[40px] max-w-7xl items-center justify-center gap-x-3 px-11 py-2 text-center text-[13.5px] leading-snug sm:text-[14px]">
    <span class="hidden shrink-0 rounded-full bg-[#fffc6a] px-2 py-0.5 text-[11px] font-bold uppercase tracking-[.08em] text-[#132855] sm:inline">Beta</span>
    <p class="m-0">
      <span class="font-semibold">Our new site is live, and we're still testing it.</span>
      <span class="hidden text-[#c9d2e3] md:inline"> A few things may not work as expected yet.</span>
      <a href="https://wa.me/917030508822?text=Hi%2C%20something%20on%20the%20new%20website%20isn%27t%20working%3A%20" target="_blank" rel="noopener noreferrer" class="ml-1 whitespace-nowrap font-semibold text-[#fffc6a] underline underline-offset-4">Spotted a glitch? Tell us &rarr;</a>
    </p>
  </div>
</div>`,
  },
  {
    id: 'top_announcement_bar',
    name: 'Top Announcement · Electric Yellow',
    description: 'Adaptive-height top strip with brand yellow background, monospace badge, and link.',
    position: 'top',
    badge: 'Top Banner',
    htmlContent: `<div class="w-full bg-[var(--yellow)] text-ink px-4 py-2.5 text-xs sm:text-sm font-semibold border-b border-ink/10 flex items-center justify-center gap-2.5 flex-wrap text-center shadow-3xs">
  <span class="bg-ink text-yellow text-3xs font-mono uppercase px-2 py-0.5 rounded-full font-bold tracking-wider">ANNOUNCEMENT</span>
  <span>Cohort 1 has only 4 seats remaining! Admissions interview bookings close this Saturday.</span>
  <a href="/apply" class="text-ink underline font-bold hover:opacity-80 transition-opacity">Apply for Cohort 1 &rarr;</a>
</div>`,
  },
  {
    id: 'top_urgent_alert',
    name: 'Top Alert · Midnight Navy',
    description: 'Adaptive-height dark top strip with yellow pulsing dot and urgent update notice.',
    position: 'top',
    badge: 'Top Banner',
    htmlContent: `<div class="w-full bg-midnight text-white px-4 py-2.5 text-xs font-medium border-b-2 border-yellow flex items-center justify-center gap-2.5 flex-wrap text-center">
  <span class="w-2 h-2 rounded-full bg-yellow animate-pulse shadow-[0_0_8px_#fffc6a]"></span>
  <span class="font-bold text-yellow font-mono text-2xs uppercase tracking-wider">MAINTENANCE NOTICE:</span>
  <span class="text-midnight-fg">Portal payments and assessment submissions will undergo scheduled maintenance from 2:00 AM to 4:00 AM IST.</span>
  <a href="/contact" class="text-yellow underline font-semibold text-xs hover:opacity-80 transition-opacity">Contact Desk &rarr;</a>
</div>`,
  },
  {
    id: 'bottom_floating_bar',
    name: 'Bottom Bar · Floating Studio Bar',
    description: 'Fixed bottom bar with dynamic height, action button, and subtle gradient border.',
    position: 'bottom',
    badge: 'Bottom Banner',
    htmlContent: `<div class="w-full bg-midnight text-white px-6 py-3.5 border-t-2 border-yellow flex items-center justify-between gap-4 flex-wrap shadow-2xl">
  <div class="flex items-center gap-2.5">
    <span class="w-2 h-2 rounded-full bg-yellow shadow-[0_0_8px_#fffc6a]"></span>
    <span class="text-xs sm:text-sm font-semibold text-white">Free Saturday Session: Experience our live physical studio in Shivajinagar, Pune.</span>
  </div>
  <div class="flex items-center gap-2">
    <a href="/book-a-session" class="bg-[var(--yellow)] text-ink text-xs font-bold px-4 py-2 rounded-xl hover:brightness-95 transition-all shadow-3xs inline-block">
      Book Studio Visit &rarr;
    </a>
  </div>
</div>`,
  },
  {
    id: 'blank_custom',
    name: 'Blank Custom HTML',
    description: 'Completely unstyled container ready for your own custom HTML markup and Tailwind classes.',
    position: 'page',
    badge: 'Custom',
    htmlContent: `<div class="p-8 text-center font-sans space-y-2">
  <h2 class="text-xl font-bold text-ink">Custom Announcement or Maintenance Message</h2>
  <p class="text-xs text-fg-2">Place any custom HTML, Tailwind classes, links, or styles here.</p>
</div>`,
  },
]
