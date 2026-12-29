# Case Study Sections Registry

This directory powers the **100% dynamic, section-based Case Studies CMS** (`/admin/case-studies/[id]` → `/case-study/[slug]` & `/case-study/preview/[uuid]`).

---

## Folder Architecture

- `types.ts` — Declarative field schema (`SectionFieldType`, `CaseStudySectionBlueprint`, `CaseStudyStarterPreset`).
- `catalog.ts` — Client-safe registry of all available section blueprints (`CASE_STUDY_SECTION_CATALOG`). **Never import server/DB modules here.**
- `presets.ts` — Starter presets (`Full Case Study Starter`, `Visual Showcase Starter`, `Blank Canvas`) used when creating a new case study.
- `items/*.tsx` — Bespoke React section components for case studies.
- `CaseStudySectionsRenderer.tsx` — Server-side renderer for live `/case-study/[slug]` and `/case-study/preview/[uuid]`.
- `CaseStudySectionsPreview.tsx` — Client-side interactive renderer for the Admin split-pane live preview.

---

## How to Register a New Section Component (3 Steps)

1. **Create the React component** in `src/components/case-study/sections/items/MyNewSection.tsx`:
   - Accept `{ data: Record<string, unknown> }` (and optionally `caseStudy` if needed).
   - Use Contagion CSS variables (`var(--bg)`, `var(--ink)`, `var(--yellow)`, `var(--fg-2)`, `var(--line-2)`) — no hardcoded hex colors.
   - Always wrap image paths with `cdnAsset()` from `@/lib/cdn`.
   - Keep the file under 600 lines.

2. **Register its blueprint** in `catalog.ts` inside `CASE_STUDY_SECTION_CATALOG`:
   ```ts
   {
     type: 'my_new_section',
     name: 'My New Section',
     description: 'Short description shown in the Admin + Add Section picker.',
     category: 'core', // 'core' | 'shared' | 'custom'
     icon: 'Sparkles',
     fields: [
       { name: 'heading', label: 'Heading', type: 'text', required: true },
       { name: 'body', label: 'Body', type: 'textarea' },
       { name: 'imageSrc', label: 'Image', type: 'image' },
     ],
     defaultData: {
       heading: 'Default heading',
       body: '',
       imageSrc: '/images/Home_Banner.webp',
     },
   }
   ```

3. **Map its `type`** in **both** renderers:
   - `CaseStudySectionsRenderer.tsx` (`switch (section.type)`)
   - `CaseStudySectionsPreview.tsx` (`switch (section.type)`)

Once registered, `/admin/case-studies/[id]` automatically displays it in **+ Add Section** with visibility toggles, drag-and-drop ordering, and auto-generated inspector forms.

---

## Supported `SectionFieldType` Values

| Type | Admin Control | Stored Value |
| :--- | :--- | :--- |
| `text` | Single-line text input | `string` |
| `textarea` | Multi-line textarea | `string` |
| `number` | Number input | `number` |
| `switch` | Checkbox toggle | `boolean` |
| `select` | `CustomSelect` dropdown (`options` required) | `string` |
| `image` | URL input + `MediaPickerModal` button | `string` |
| `video` | URL input + `MediaPickerModal` button | `string` |
| `string_rows` | Comma-separated lines | `string[][]` |
| `repeater` | Reorderable array of nested `fields` | `Record<string, unknown>[]` |
| `reusable_block_slug` | Dropdown of Admin Editorial Components | `string` |
| `code_html` | `CodeEditor` (HTML/Tailwind) | `string` |

---

## Custom HTML / Tailwind Security & Compilation

- `custom_html` sections render in an isolated `sandbox="allow-scripts"` Tailwind CDN `<iframe>` inside the **Admin Live Preview** (`CustomHtmlSection.tsx`) for instant feedback while typing.
- On save (`saveCaseStudyFullAction`), `sanitizeCustomHtml()` strips dangerous tags/handlers and `compileTailwindUtilitiesForHtml()` compiles the exact Tailwind utilities into `section.data.compiledCss`.
- On live `/case-study/[slug]` and `/case-study/preview/[uuid]` pages, `CaseStudySectionsRenderer.tsx` outputs **100% native DOM** (`<style>` + sanitized `<div>`, zero `<iframe>`).
