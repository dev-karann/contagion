# Studio Incubator — Workspace Agent Guidelines & Design System

This document outlines the architecture, design tokens, form styling rules, and development conventions for the Studio Incubator project. Both the Antigravity pair programmer and Antigravity IDE strictly adhere to these rules.

---

## 1. Design System Tokens & Color Rules

All colors must be derived from CSS variables and theme tokens defined in `styles.css` and `tailwind.config.ts`. **Do not hardcode arbitrary hex values** in TSX components or CSS rules.

### Brand Color Tokens
| Token | Variable | Tailwind Class | Role |
| :--- | :--- | :--- | :--- |
| **Primary Accent** | `var(--yellow)` (`#fffc6a`) | `bg-yellow`, `border-yellow`, `text-yellow` | Primary brand yellow, interactive buttons, single focus borders |
| **Yellow Glow** | `var(--yellow-ring)` | — | Concentric indicator dot halo |
| **Deep Ink** | `var(--ink)` (`#132855`) | `text-ink`, `bg-ink`, `accent-[var(--ink)]` | Dark text, dark headings, primary buttons |
| **Foreground 2** | `var(--fg-2)` (`#4d5670`) | `text-fg-2` | Secondary body text, neutral pill text |
| **Foreground 3** | `var(--fg-3)` (`#5a6178`) | `text-fg-3` | Tertiary microcopy, form field helper text |
| **Dim / Placeholder** | `var(--dim)` (`#7f8699`) | `text-dim`, `placeholder:text-[var(--dim)]` | Form placeholders (opacity 0.8), disabled items |
| **Canvas** | `var(--bg)` (`#f4f4f4`) | `bg-canvas`, `bg-[var(--bg)]` | Application background |
| **Canvas Subtle** | `#f1f3f8` | `bg-canvas-subtle` | Input prefix badges (`+91`), light panels |
| **Line 1 & 2** | `var(--line)`, `var(--line-2)` | `border-[var(--line-2)]` | Card borders, input borders, divider lines |
| **Blue Link** | `var(--blue-link)` (`#226cc5`) | `text-blue-link` | Interactive hover text & underline on inline buttons |
| **Midnight** | `#081330` | `bg-midnight`, `text-midnight-fg`, `text-midnight-muted` | Dark sections and footer |

---

## 2. Form Inputs, Placeholders & Focus State

Strictly adhere to the following rules for all interactive form inputs (`<input>`, `<select>`, `<textarea>`):

1. **Single Border on Focus**:
   - Focus state must show **strictly one single border** using `var(--yellow)`.
   - Never apply `focus:ring-1`, `focus:ring-2`, or `box-shadow` rings (causes double concentric borders).
   - Global rule enforced in `styles.css`:
     ```css
     input:focus, select:focus, textarea:focus {
       outline: none !important;
       border-color: var(--yellow) !important;
       box-shadow: none !important;
     }
     ```
2. **Focus State on Validation Errors**:
   - Invalid fields show `#c2410c` when blurred (`:user-invalid:not(:focus)`), but must immediately transition to `var(--yellow)` when focused by the user.
3. **Placeholders**:
   - Always style placeholders using `var(--dim)` (`placeholder:text-[var(--dim)]`).
   - **Never use prefilled-looking fake names** (e.g. `placeholder="Rohan"` or `placeholder="Deshmukh"`). Leave name fields without placeholders, or use clear format hints (`placeholder="you@example.com"`, `placeholder="98XXXXXXXX"`).

---

## 3. Typography & Micro-Scale

Studio Incubator uses **DM Mono** for uppercase badges, chips, and timestamps, and **Manrope** for primary text and headings.

### Half-Pixel Typography Scale (in `tailwind.config.ts`)
| Class | Size | Line Height | Usage |
| :--- | :--- | :--- | :--- |
| `text-2xs` | `10.5px` | `1.2` | Monospace tags (`.open`), legal notices, badges |
| `text-xs-plus` | `12.5px` | `1.4` | Form footnotes, subtext |
| `text-sm-minus` | `13.5px` | `1.3` | Compact button labels (`.btn-sm`) |
| `text-sm-plus` | `14.5px` | `1.5` | Navbar menu links, SIA assistant messages |
| `text-base-minus` | `15.5px` | `1.4` | Form input and select field text |
| `text-2xl-minus` | `26px` | `1.1` | Form titles ("Request access", "Welcome back") |

---

## 4. Reusable Primitives

Always reuse existing primitives rather than duplicating markup:

- **`<Badge>` & `<NewBadge>`** (`@/components/ui/Badge`):
  - Used for `.new-badge` pills with electric yellow background, dark text, and optional blinking dot.
  - Dot and uppercase text are optically centered (`transform: translateY(0.5px)` on text).
- **`<Label>`** (`@/components/ui/Label`):
  - Used for `.lbl` (11px DM Mono) and `.open` (10.5px DM Mono) status markers.
  - Supports `dot`, `dotVariant` (`yellow`, `ink`, `blue`, `green`), `dotSize`, and `dotGlow`.
- **`<Chip>`** (`@/components/ui/Chip`):
  - Used for category and location pills (`variant="yellow" | "neutral"`).
- **`<Button>`** (`@/components/ui/Button`):
  - Standard action buttons (`variant="primary"` with animated pixel arrow, `variant="ghost"` with symmetric padding and no arrow).
- **`<AuthTabs>`** (`@/components/auth/AuthTabs`):
  - Tab switcher for authentication pages (`create-account` vs `log-in`).

---

## 5. Analytics & GTM Tracking

Every interactive form must maintain Google Tag Manager (GTM) compliance:
- Form elements must carry semantic IDs: `id="create-account-form"`, `id="login-form"`, `id="sia-chat-form"`.
- Form inputs must carry semantic IDs: `id="create-account-email"`, `id="login-password"`, etc.
- Form submissions must check validity and push to `window.dataLayer`:
  ```ts
  if (typeof window !== 'undefined') {
    const win = window as unknown as { dataLayer?: Record<string, unknown>[] }
    win.dataLayer = win.dataLayer || []
    win.dataLayer.push({
      event: 'form_submission',
      form_id: '...',
      form_name: '...',
    })
  }
  ```

---

## 6. Component Hierarchy & Modular Page Architecture

To keep the codebase clean, organized, and maintainable, strictly follow this 4-tier component architecture:

### Tier 1: Global UI Primitives (`src/components/ui/`)
- Atomic, stateless, highly reusable UI components used across the entire application:
  - `<Button>` & `<PixelArrow>`: Primary yellow actions and ghost buttons with animated 5x5 pixel arrows.
  - `<Badge>` & `<NewBadge>`: Electric yellow pills with optional blinking indicator dots.
  - `<Label>`: Monospace uppercase status tags (`.lbl`, `.open`) with glowing indicator dots (`yellow`, `ink`, `blue`, `green`).
  - `<Chip>`: Category and metadata pills (`variant="yellow" | "neutral"`).
  - `<Breadcrumbs>`: Semantic path navigation.
  - `<Marquee>`: Infinite scrolling tickers.

### Tier 2: Global Layout & Persistent Chrome (`src/components/layout/`)
- Site-wide wrapper and layout components rendered across all pages in `layout.tsx`:
  - `<Navbar>`: Sticky header with public vs student-account variants, mobile drawer, and credit counter.
  - `<Footer>`: Site-wide midnight navy footer with institute credentials, maps, and links.
  - `<SiaAssistant>`: Global floating AI chat launcher (`.fab`) and popup modal panel.

### Tier 3: Shared Domain Components (`src/components/[domain]/`)
- Multi-page components shared within a specific functional area (not generic enough for `ui/`):
  - `src/components/auth/AuthTabs.tsx`: Tab switcher between Create Account & Log In.
  - `src/components/auth/AccessTimeline.tsx`: Verification workflow step indicator.
  - `src/components/auth/AnswerCard.tsx`: Auth informational callout cards.
  - `src/components/curriculum/`: Shared module accordions or course preview widgets.

### Tier 4: Route-Private Section Components (`src/app/(frontend)/[route]/_components/`)
- Page-specific sections that belong exclusively to one route.
- **Rule**: Never build monolithic 1,000+ line `page.tsx` files. The `page.tsx` file must strictly act as a clean orchestrator importing and rendering sections from its co-located `_components/` folder:
  - **Home (`/`)**:
    - `src/app/(frontend)/page.tsx` (orchestrator)
    - `src/app/(frontend)/_components/HeroSection.tsx` (with `HeroFaces.tsx`, `HeroDateSelector.tsx`)
    - `src/app/(frontend)/_components/TickerMarquee.tsx`
    - `src/app/(frontend)/_components/PersonaRailSection.tsx`
    - `src/app/(frontend)/_components/CurriculumSection.tsx`
    - `src/app/(frontend)/_components/FacultySection.tsx`
    - `src/app/(frontend)/_components/FaqSection.tsx`
  - **Create Account (`/create-account`)**:
    - `src/app/(frontend)/create-account/page.tsx`
    - `src/app/(frontend)/create-account/_components/CreateAccountForm.tsx`
  - **Log In (`/log-in`)**:
    - `src/app/(frontend)/log-in/page.tsx`
    - `src/app/(frontend)/log-in/_components/LoginForm.tsx`

---

## 7. CSS Conflict Prevention & `styles.css` Boundaries

When multiple agents or developers work on different pages in parallel:
1. **`styles.css` is Reserved Strictly for Global Tokens**:
   - Do NOT add page-specific or route-specific classes to `styles.css`.
   - `styles.css` is restricted to:
     - Root design tokens (`:root { --yellow: ... }`).
     - Base resets (`html`, `body`, inputs focus rule).
     - Global primitives already defined (`.btn`, `.card`, `.glass`, `.lbl`, `.new-badge`, `.chip`).
2. **Tailwind-First for Page Sections**:
   - Section components in `_components/` should use Tailwind utility classes directly in TSX. Because each agent edits different TSX files (e.g. Home sections vs Fees sections), there are zero git collisions.
3. **Co-located CSS Modules for Complex CSS**:
   - If a section needs complex animations or keyframes (e.g. `@keyframes sway`), use a co-located CSS Module (e.g. `src/app/(frontend)/[route]/_components/SectionName.module.css`) rather than editing `styles.css`.
4. **Clean Commits Before Switching Contexts**:
   - Always commit working changes before switching between agents or starting a new section.

---

## 8. Verification & Git Workflow

1. Always run `npx tsc --noEmit` before committing to ensure type safety.
2. Commit message standard: Conventional Commits (`feat(...)`, `fix(...)`, `refactor(...)`).
3. On Windows host, Git write commands (`git add`, `git commit`) require manual elevation if `.git/index.lock` permission checks trigger.

---

## 9. File Size Limits, Monolith Prevention & Modular Decomposition

To preserve codebase maintainability, eliminate merge conflicts, and prevent memory/context degradation during agent pair programming:

### Strict Size Constraints
1. **Hard Upper Bound**: No `.ts` or `.tsx` file may exceed **1,000 lines of code**.
2. **Optimal Subcomponent Target**: Modular subcomponents should ideally stay between **150 and 600 lines**.
3. **Early Decomposition Threshold**: When any file approaches **~800 lines** during feature development, it must be proactively refactored and decomposed into subcomponents before adding further logic.

### Standard Subcomponent Directory Structure
For any non-trivial dashboard screen, editor, or complex multi-step workflow, follow this co-located directory convention:
```
_components/
  ├── OrchestratorClient.tsx   # Thin coordinator (200–500 lines) managing state, modals & transitions
  ├── types.ts                 # Shared interfaces, contracts, prop types (< 150 lines)
  ├── constants.ts             # Static lookup tables, default configs, presets
  ├── tabs/                    # Individual tab view subcomponents (150–500 lines each)
  │     ├── GeneralTab.tsx
  │     └── SettingsTab.tsx
  └── modals/                  # Dialogs, drawers, and confirmation modals (100–400 lines each)
        ├── AddItemModal.tsx
        └── ConfirmModal.tsx
```

---

## 10. Modular Decomposition Backlog (Files > 1,000 Lines)

The following files exceed 1,000 lines and are queued for systematic decomposition into modular subcomponents:

| # | File Path | Lines | Primary Domain / Purpose | Recommended Decomposition Plan |
| :-: | :--- | :-: | :--- | :--- |
| **1** | `src/app/(admin)/admin/(dashboard)/email-templates/_components/JourneyTriggersManager.tsx` | **1,545** | Lifecycle journey triggers & automated dispatch rules | Extract `TriggerCardRow.tsx`, `TriggerFilterBar.tsx`, `TriggerConditionEditor.tsx`, `TriggerPayloadPreview.tsx`, and `types.ts`. |
| **2** | `src/app/(admin)/admin/(dashboard)/blogs/components/_components/ComponentManagerClient.tsx` | **1,485** | Reusable editorial block components studio | Extract `BlockGalleryGrid.tsx`, `BlockVisualEditor.tsx`, `BlockPreviewDrawer.tsx`, `BlockCodeEditor.tsx`, and `types.ts`. |
| **3** | `src/app/(admin)/admin/(dashboard)/blogs/_components/BlogEditorModal.tsx` | **1,399** | Legacy blog editor popup | Deprecate or align with modular `tabs/` architecture (`ContentTab`, `MetaTab`, `ImagesTab`, `FaqsTab`, `SeoTab`). |
| **4** | `src/app/(admin)/admin/(dashboard)/email-templates/_components/WorkflowSandboxView.tsx` | **1,385** | Visual workflow canvas & interactive sandbox | Extract `SandboxCanvas.tsx`, `NodePalette.tsx`, `NodeInspectorDrawer.tsx`, `ExecutionLogViewer.tsx`. |
| **5** | `src/app/(admin)/admin/(dashboard)/students/[id]/_components/EvaluationControlRoom.tsx` | **1,231** | Candidate evaluation & dossier assessment | Extract `AssessmentScoreCard.tsx`, `StageTimelineRail.tsx`, `InterviewSchedulerCard.tsx`, `DecisionActionBar.tsx`. |
| **6** | `src/app/(admin)/_actions/mediaActions.ts` | **1,197** | Media upload, folders, Cloudflare R2 migration actions | Split into `mediaUploadActions.ts`, `mediaFolderActions.ts`, `mediaMigrationActions.ts`, `mediaMetadataActions.ts`. |
| **7** | `src/app/(admin)/admin/(dashboard)/leads/[id]/_components/tabs/schema/FieldCardRow.tsx` | **1,128** | Schema field property inspector & choice builder | Extract `FieldBasicSettings.tsx`, `FieldValidationSettings.tsx`, `FieldChoiceSettings.tsx`, `FieldConditionalLogic.tsx`. |
| **8** | `src/app/(admin)/admin/(dashboard)/users/_components/UserManagerClient.tsx` | **1,121** | Administrative user management & RBAC | Extract `UserTable.tsx`, `UserInviteModal.tsx`, `RolePermissionsDrawer.tsx`, `UserFilterBar.tsx`. |
| **9** | `src/app/(admin)/admin/(dashboard)/seo/_components/AeoAiSearchSection.tsx` | **1,054** | AI search engine optimization & structured data | Extract `AeoAuditCard.tsx`, `AiEngineVisibilityGrid.tsx`, `SchemaJsonLdPreview.tsx`, `AeoRecommendationList.tsx`. |
| **10** | `src/app/(admin)/admin/_actions/workflowTestActions.ts` | **1,012** | Workflow automation test actions | Split into `triggerTestActions.ts`, `smtpTestActions.ts`, `webhookTestActions.ts`. |

*Note: Large files (`DynamicForm.tsx` [692 lines], `FormDetailClient.tsx`, `CampusSettingsClient.tsx`, `BlogEditorClient.tsx`) have already been decomposed and verified under 750 lines.*

---

## 11. Case Study Creation Guidelines

Case studies are **100% dynamic, section-based pages** managed in **Admin → Case Studies** (`/admin/case-studies` and `/admin/case-studies/[id]`) and rendered at `/case-study/<slug>` (with secret draft previews at `/case-study/preview/<uuid>`). See [sections/README.md](file:///d:/contagion/src/components/case-study/sections/README.md) for the full schema and field-type reference.

To add a new **reusable section type** in code:
1. Create a React section component under `src/components/case-study/sections/items/` (use `cdnAsset()` for images and Contagion CSS variables).
2. Register its declarative blueprint (`fields` schema + `defaultData`) in `src/components/case-study/sections/catalog.ts` (keep `catalog.ts` 100% client-safe).
3. Map its `type` in **both** `src/components/case-study/sections/CaseStudySectionsRenderer.tsx` (live/preview) and `src/components/case-study/sections/CaseStudySectionsPreview.tsx` (Admin split-pane live preview).

Once registered, the Admin Section Composer (`/admin/case-studies/[id]`) automatically renders its picker card, visibility toggle, drag-and-drop/in-between insertion, and inspector form.

- **Custom HTML / Tailwind (`custom_html`):** Sanitized via `sanitizeCustomHtml()`. Uses an isolated `sandbox="allow-scripts"` Tailwind CDN `<iframe>` in the Admin Live Preview, and compiles Tailwind utilities on save (`compileTailwindUtilitiesForHtml()`) to render **100% native DOM (zero `<iframe>`)** on live Case Study and Blog pages.
- **SEO & Indexing:** Managed in **Admin → SEO → Pages & Audit** (filter: **Case Studies**) and `/case-study-sitemap.xml`.

## 12. Images & CDN Asset Usage

- Store static site images in `public/images/` (or subdirectories like `public/images/logos/`).
- Always resolve image paths in components using `cdnAsset('/images/...')` from `@/lib/cdn` — never hardcode R2 domains.
- How `cdnAsset()` resolves paths based on **Primary Storage Driver** in Admin Settings:
  - **`local`**: `/images/...` serves directly from `public/images/...`.
  - **`r2`**: `/images/...` (including subdirectories like `/images/logos/...`) maps to `${cdnBase}/site-assets/<filename>` (with spaces replaced by `_`).
- Whenever new static images are added to `public/images/` while `r2` is enabled, run **Admin → Settings → Migrate to Cloudflare R2** so they are uploaded to `site-assets/` in R2.
- For server-only contexts that need fresh DB settings, use `resolveServerAsset()` from `@/lib/cdn`.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
