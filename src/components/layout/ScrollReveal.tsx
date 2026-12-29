'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'

export const ScrollReveal = () => {
  const pathname = usePathname()

  useEffect(() => {
    if (typeof window === 'undefined') return

    const prefersReducedMotion =
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (prefersReducedMotion) return

    const io = 'IntersectionObserver' in window
    if (!io) return

    const sel =
      'section .wrap > *, main .sh, main .card, main .steps li, main .stat, main .flow .stage, main [data-accordion-item], main figure.vid, main .answer, main .facts-table, main .glass, main .tgroup, main .addon, main .alum, main .acform, main .locked, footer .wrap > *'

    const cleanupFns: (() => void)[] = []

    // Short timeout to ensure Next.js route has mounted DOM elements
    const timer = setTimeout(() => {
      const H = window.innerHeight
      const rawEls = Array.from(document.querySelectorAll<HTMLElement>(sel))
      const els = rawEls.filter(
        (e) => !e.closest('.float-rail') && !e.classList.contains('in')
      )

      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((en) => {
            if (en.isIntersecting) {
              const t = en.target as HTMLElement
              t.classList.add('in')
              observer.unobserve(t)
              setTimeout(() => {
                t.classList.remove('rv')
              }, 2000)
            }
          })
        },
        { rootMargin: '0px 0px -12% 0px' }
      )
      cleanupFns.push(() => observer.disconnect())

      els.forEach((e) => {
        const sibs = e.parentElement ? Array.from(e.parentElement.children) : []
        const i = Math.max(0, sibs.indexOf(e))
        e.style.setProperty('--d', `${Math.min(i * 0.12, 0.6)}s`)
        e.classList.add('rv')

        const rect = e.getBoundingClientRect()
        // If element is already in the viewport on page mount, trigger smooth entry immediately
        if (rect.top <= H * 0.85 && rect.bottom >= 0) {
          setTimeout(() => {
            requestAnimationFrame(() => {
              e.classList.add('in')
              setTimeout(() => {
                e.classList.remove('rv')
              }, 2000)
            })
          }, 120)
        } else {
          // Observe below-the-fold elements on scroll
          observer.observe(e)
        }
      })

      // Fee meter interactive width expansion
      const meters = Array.from(document.querySelectorAll<HTMLElement>('[data-meter]'))
      meters.forEach((m) => {
        const segs = Array.from(m.querySelectorAll<HTMLElement>('.seg'))
        if (segs.length >= 2) {
          const finals = segs.map((s) => s.style.width)
          segs[0].style.width = '100%'
          segs[1].style.width = '0%'
          const meterObs = new IntersectionObserver(
            (entries) => {
              if (entries[0]?.isIntersecting) {
                setTimeout(() => {
                  segs.forEach((s, idx) => {
                    s.style.transition = 'width 0.8s cubic-bezier(0.16, 1, 0.3, 1)'
                    s.style.width = finals[idx]
                  })
                }, 200)
                meterObs.disconnect()
              }
            },
            { threshold: 0.5 }
          )
          meterObs.observe(m)
          cleanupFns.push(() => meterObs.disconnect())
        }
      })
    }, 60)

    return () => {
      clearTimeout(timer)
      cleanupFns.forEach((fn) => fn())
    }
  }, [pathname])

  return null
}

export default ScrollReveal
