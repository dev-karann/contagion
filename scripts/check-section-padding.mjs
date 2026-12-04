#!/usr/bin/env node
import fs from 'node:fs'
import path from 'node:path'

const ROOT = process.cwd()
const FRONTEND_DIR = path.join(ROOT, 'src/app/(frontend)')

function findPages(dir) {
  const results = []
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      results.push(...findPages(full))
    } else if (entry.name === 'page.tsx') {
      results.push(full)
    }
  }
  return results
}

function resolveImportPath(pageFile, importSpec) {
  let base
  if (importSpec.startsWith('@/')) {
    base = path.join(ROOT, 'src', importSpec.slice(2))
  } else if (importSpec.startsWith('.')) {
    base = path.resolve(path.dirname(pageFile), importSpec)
  } else {
    return null
  }

  for (const ext of ['.tsx', '.ts', '/index.tsx', '/index.ts']) {
    const candidate = base + ext
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
      return candidate
    }
  }
  return null
}

function resolveBarrelExport(indexFile, symbolName) {
  const content = fs.readFileSync(indexFile, 'utf8')
  const re = new RegExp(`export\\s+\\{[^}]*\\b${symbolName}\\b[^}]*\\}\\s+from\\s+['"]([^'"]+)['"]`)
  const m = content.match(re)
  if (m) return resolveImportPath(indexFile, m[1]) || indexFile

  // Fallback: check for `export { default as Symbol } from './Symbol'` or `export * from './Symbol'`
  const starMatches = [...content.matchAll(/export\s+\*\s+from\s+['"]([^'"]+)['"]/g)]
  for (const sm of starMatches) {
    const candidate = resolveImportPath(indexFile, sm[1])
    if (candidate && path.basename(candidate, path.extname(candidate)) === symbolName) {
      return candidate
    }
  }
  return indexFile
}

function parseImports(pageFile, content) {
  const map = new Map()
  const importRegex = /import\s+([\s\S]*?)\s+from\s+['"]([^'"]+)['"]/g
  let m
  while ((m = importRegex.exec(content)) !== null) {
    const clause = m[1].trim()
    const spec = m[2]
    const resolved = resolveImportPath(pageFile, spec)
    if (!resolved) continue
    const isBarrel = /\/index\.(ts|tsx)$/.test(resolved)

    if (clause.startsWith('{')) {
      const names = clause
        .slice(1, -1)
        .split(',')
        .map((s) => s.trim().split(/\s+as\s+/).pop().trim())
        .filter(Boolean)
      for (const name of names) {
        map.set(name, isBarrel ? resolveBarrelExport(resolved, name) : resolved)
      }
    } else if (clause.includes('{')) {
      const [defPart, namedPart] = clause.split('{')
      const defName = defPart.replace(',', '').trim()
      if (defName) map.set(defName, resolved)
      const names = namedPart
        .replace('}', '')
        .split(',')
        .map((s) => s.trim().split(/\s+as\s+/).pop().trim())
        .filter(Boolean)
      for (const name of names) {
        map.set(name, isBarrel ? resolveBarrelExport(resolved, name) : resolved)
      }
    } else {
      map.set(clause, resolved)
    }
  }
  return map
}

const SKIP_SECTIONS = new Set(['LogoCarousel'])

function parsePaddingFromClass(className) {
  const ptMatch = className.match(/(?:^|\s)pt-(\[[^\]]+\]|\d+)(?=\s|$)/)
  const pbMatch = className.match(/(?:^|\s)pb-(\[[^\]]+\]|\d+)(?=\s|$)/)
  const pyMatch = className.match(/(?:^|\s)py-(\[[^\]]+\]|\d+)(?=\s|$)/)
  return {
    pt: ptMatch ? ptMatch[1] : pyMatch ? pyMatch[1] : null,
    pb: pbMatch ? pbMatch[1] : pyMatch ? pyMatch[1] : null,
  }
}

function extractSectionInfo(filePath) {
  const content = fs.readFileSync(filePath, 'utf8')
  const sectionMatch = content.match(/<section\b([\s\S]*?)>/)
  if (!sectionMatch) return null

  const attrs = sectionMatch[1]
  const classMatch = attrs.match(/className=(?:\{`([^`]+)`\}|"([^"]+)"|'([^']+)')/)
  const className = classMatch ? (classMatch[1] || classMatch[2] || classMatch[3] || '') : ''

  const hasWhiteBg = /\bbg-white\b/.test(className)
  const hasBlackBg = /\bbg-black\b/.test(className)

  const bgType = hasWhiteBg ? 'white' : hasBlackBg ? 'black' : null
  const { pt, pb } = parsePaddingFromClass(className)

  return { filePath, className, bgType, pt, pb }
}

function extractOrderedSections(pageFile) {
  const content = fs.readFileSync(pageFile, 'utf8')
  const imports = parseImports(pageFile, content)
  const sections = []

  // Match <section ...> or <ComponentName ... /> in JSX order
  const jsxRegex = /<(section|[A-Z][A-Za-z0-9]*)\b([\s\S]*?)(?:\/>|>)/g
  let m
  while ((m = jsxRegex.exec(content)) !== null) {
    const tag = m[1]
    if (SKIP_SECTIONS.has(tag)) continue

    if (tag === 'section') {
      const attrs = m[2]
      const classMatch = attrs.match(/className=(?:\{`([^`]+)`\}|"([^"]+)"|'([^']+)')/)
      const className = classMatch ? (classMatch[1] || classMatch[2] || classMatch[3] || '') : ''
      const { pt, pb } = parsePaddingFromClass(className)
      const hasWhiteBg = /\bbg-white\b/.test(className)
      const hasBlackBg = /\bbg-black\b/.test(className)
      sections.push({
        name: '<section> (inline)',
        filePath: pageFile,
        bgType: hasWhiteBg ? 'white' : hasBlackBg ? 'black' : null,
        pt,
        pb,
        isInlineHero: /min-h-/.test(className),
      })
    } else if (imports.has(tag)) {
      const targetFile = imports.get(tag)
      const info = extractSectionInfo(targetFile)
      if (info) {
        sections.push({ name: tag, ...info, isInlineHero: false })
      }
    }
  }
  return sections
}

function checkPage(pageFile) {
  const relPage = path.relative(ROOT, pageFile)
  const sections = extractOrderedSections(pageFile)
  if (sections.length === 0) return 0

  let issues = 0
  console.log(`\n📄 ${relPage}`)

  for (let i = 0; i < sections.length; i++) {
    const curr = sections[i]
    if (curr.isInlineHero) {
      console.log(`  - ${curr.name}: skipped (hero)`)
      continue
    }
    if (!curr.bgType) {
      console.log(`  - ${curr.name}: skipped (non-white/black bg)`)
      continue
    }

    const prev = sections[i - 1]
    const next = sections[i + 1]

    let expectedPt = '[100px]'
    let expectedPb = '[100px]'

    if (curr.bgType === 'white') {
      if (prev && prev.bgType === 'white') expectedPt = '[60px]'
      if (next && next.bgType === 'white') expectedPb = '[60px]'
    }

    const ptOk = curr.pt === expectedPt
    const pbOk = curr.pb === expectedPb

    if (ptOk && pbOk) {
      console.log(`  ✅ ${curr.name} (${curr.bgType}): pt-${curr.pt} pb-${curr.pb}`)
    } else {
      issues++
      console.log(
        `  ❌ ${curr.name} (${curr.bgType}): found pt-${curr.pt ?? 'none'} pb-${curr.pb ?? 'none'} | expected pt-${expectedPt} pb-${expectedPb}`
      )
    }
  }

  return issues
}

const targetArg = process.argv[2]
const pages = targetArg
  ? [path.resolve(ROOT, targetArg)]
  : findPages(FRONTEND_DIR).sort()

let totalIssues = 0
for (const page of pages) {
  totalIssues += checkPage(page)
}

console.log(`\nDone. ${totalIssues === 0 ? 'All sections match!' : `${totalIssues} section(s) need attention.`}`)
process.exit(totalIssues > 0 ? 1 : 0)
