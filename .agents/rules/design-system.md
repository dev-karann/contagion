---
trigger: always_on
description: Studio Incubator design system tokens, single-border focus states, typography scale, modular architecture, and file size limits.
---

# Design System & UI Constraints

1. **Tokens Over Hardcoded Hexes**:
   - Primary yellow: `var(--yellow)` (`#fffc6a`)
   - Primary ink/navy: `var(--ink)` (`#132855`)
   - Dim/Placeholder: `var(--dim)` (`#7f8699`)
   - Neutral borders: `var(--line)` and `var(--line-2)`
   - Blue link hover: `var(--blue-link)` (`#226cc5`)
   - Surfaces: `var(--bg)` (`#f4f4f4`), `canvas-subtle` (`#f1f3f8`)
   - Midnight: `bg-midnight` (`#081330`), `text-midnight-fg` (`#c9d2e3`), `text-midnight-muted` (`#9fb0cc`)

2. **Form Input Focus Rules**:
   - Single border in `var(--yellow)` on focus (`outline: none !important; border-color: var(--yellow) !important; box-shadow: none !important;`).
   - Do not use Tailwind rings (`ring-1`, `ring-2`, `box-shadow`) on inputs to prevent double concentric borders.
   - Placeholders must use `var(--dim)` with 0.8 opacity. Do not use fake name placeholders.

3. **Typography Scale**:
   - Use the standardized tokens in `tailwind.config.ts`: `text-2xs` (10.5px), `text-xs-plus` (12.5px), `text-sm-minus` (13.5px), `text-sm-plus` (14.5px), `text-base-minus` (15.5px), `text-2xl-minus` (26px).

4. **Component Hierarchy**:
   - **Global UI Primitives (`@/components/ui/`)**: Reusable atomic elements (`Button`, `Badge`, `NewBadge`, `Label`, `Chip`, `PixelArrow`, `Breadcrumbs`).
   - **Global Layout (`@/components/layout/`)**: Site-wide chrome in `layout.tsx` (`Navbar`, `Footer`, `SiaAssistant`).
   - **Shared Domain Widgets (`@/components/[domain]/`)**: Multi-page components shared in a feature (e.g. `@/components/auth/AuthTabs`, `AccessTimeline`, `AnswerCard`).
   - **Route-Private Sections (`@/app/(frontend)/[route]/_components/`)**: Co-located sections used exclusively on that route.

5. **Modular Page Architecture & Orchestrator Pattern**:
   - Never build monolithic `page.tsx` or client files. Keep `page.tsx` strictly as a clean orchestrator importing sections.
   - Every page section must live in its route's co-located `_components/` directory.

6. **GTM Tracking**:
   - Maintain unique element IDs (`id="..."`, `data-gtm-form="..."`) and dataLayer push structures on all form submissions.

7. **CSS Conflict Avoidance & `styles.css` Boundary**:
   - `styles.css` is strictly for global tokens, base resets, and universal primitives. Do NOT append page-specific classes to `styles.css`.
   - Prefer Tailwind classes in TSX. For complex animations/keyframes, use co-located CSS modules (`_components/Name.module.css`).

8. **File Size Limits & Monolith Prevention**:
   - **Hard Upper Bound**: No `.ts` or `.tsx` file may exceed **1,000 lines of code**.
   - **Optimal Subcomponent Size**: Target **150 to 600 lines** per modular subcomponent.
   - **Early Decomposition Threshold**: Proactively decompose files reaching **~800 lines** into `_components/tabs/`, `_components/modals/`, and `_components/types.ts`.
