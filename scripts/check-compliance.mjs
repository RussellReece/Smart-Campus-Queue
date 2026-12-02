import fs from 'node:fs'
import path from 'node:path'

function walk(dir, exts) {
  let out = []
  if (!fs.existsSync(dir)) return out
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      if (entry.name === '__tests__') continue
      out = out.concat(walk(full, exts))
    } else if (exts.includes(path.extname(entry.name))) {
      out.push(full)
    }
  }
  return out
}

// Named allowlist counted per SELECTOR from docs/STYLE_GUIDE.md Section 1 + AGENTS.md Section 6
const NAMED_PX_ALLOWLIST_BY_SELECTOR = [
  { file: 'global.css', selector: 'body', patterns: [/min-width:\s*320px/] },
  {
    file: 'components.css',
    selector: '.ticket-card',
    patterns: [/--tk-cut:\s*128px/, /max-width:\s*340px/, /circle\s+11px/],
  },
  { file: 'components.css', selector: '.ticket-head', patterns: [/padding:\s*10px\s+var\(--space-5\)/] },
  { file: 'components.css', selector: '.ticket-divider', patterns: [/margin:\s*0\s+14px/] },
  { file: 'components.css', selector: '.ticket-body', patterns: [/padding:\s*14px\s+var\(--space-5\)\s+18px/] },
  { file: 'components.css', selector: '.board-row', patterns: [/minmax\(80px,\s*140px\)/] },
  {
    file: 'components.css',
    selector: '.flap span',
    patterns: [/clamp\(24px,\s*7vw,\s*34px\)/, /clamp\(40px,\s*10vw,\s*52px\)/],
  },
  { file: 'components.css', selector: '.slot-chip-btn', patterns: [/min-width:\s*84px/] },
  {
    file: 'components.css',
    selector: '.slot-chip-btn[aria-disabled="true"]',
    patterns: [/transparent\s+0\s+6px,\s*var\(--color-line\)\s+6px\s+7px/],
  },
  { file: 'components.css', selector: '.status-badge svg', patterns: [/width:\s*14px;\s*height:\s*14px/] },
  { file: 'components.css', selector: '.sheet-panel', patterns: [/width:\s*min\(320px,\s*88vw\)/] },
  { file: 'components.css', selector: '.sc-search-wrap', patterns: [/min-width:\s*220px/] },
  { file: 'components.css', selector: '.sc-modal', patterns: [/width:\s*min\(520px,\s*100%\)/] },
  { file: 'public.css', selector: '.service-grid', patterns: [/minmax\(min\(100%,\s*280px\),\s*1fr\)/] },
  { file: 'public.css', selector: '.services-pair-grid', patterns: [/minmax\(min\(100%,\s*280px\),\s*1fr\)/] },
  { file: 'public.css', selector: '.track-result-grid', patterns: [/minmax\(min\(100%,\s*280px\),\s*1fr\)/] },
  { file: 'public.css', selector: '.queue-form', patterns: [/width:\s*min\(760px,\s*100%\)/] },
  { file: 'public.css', selector: '.ticket-result-wrap', patterns: [/width:\s*min\(640px,\s*100%\)/] },
  { file: 'public.css', selector: '.ticket-confirmation', patterns: [/width:\s*min\(640px,\s*100%\)/] },
  { file: 'public.css', selector: '.track-result', patterns: [/max-width:\s*680px/] },
  { file: 'public.css', selector: '.login-form-wrap', patterns: [/width:\s*min\(400px,\s*100%\)/] },
  {
    file: 'public.css',
    selector: '.lobby-board-full .flap span',
    patterns: [/clamp\(36px,\s*5vw,\s*72px\)/, /clamp\(56px,\s*8vw,\s*96px\)/, /clamp\(32px,\s*5vw,\s*68px\)/],
  },
  {
    file: 'public.css',
    selector: '.lobby-board-full .board-row',
    patterns: [/minmax\(140px,\s*260px\)/],
  },
  {
    file: 'dashboard.css',
    selector: '.portal-sidebar',
    patterns: [/width:\s*240px/, /flex:\s*0\s+0\s+240px/],
  },
  {
    file: 'dashboard.css',
    selector: '.notif-popover',
    patterns: [/width:\s*min\(340px,\s*88vw\)/, /max-height:\s*380px/],
  },
  { file: 'dashboard.css', selector: '.dashboard-stats', patterns: [/minmax\(min\(100%,\s*220px\),\s*1fr\)/] },
  { file: 'dashboard.css', selector: '.admin-queue-summary', patterns: [/minmax\(min\(100%,\s*220px\),\s*1fr\)/] },
  { file: 'dashboard.css', selector: '.booking-layout', patterns: [/grid-template-columns:\s*1fr\s+300px/] },
  { file: 'dashboard.css', selector: '.booking-date-label', patterns: [/max-width:\s*240px/] },
  {
    file: 'responsive.css',
    selector: '@media',
    patterns: [/@media\s*\((min|max)-width:\s*(639|640|899|900|1023|1024)px\)/],
  },
  {
    file: 'responsive.css',
    selector: '.portal-sidebar',
    patterns: [/width:\s*64px/, /flex:\s*0\s+0\s+64px/],
  },
]

function normalizeSelector(raw) {
  return raw.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ').trim()
}

function selectorMatches(activeSelector, allowSelector) {
  if (allowSelector === '@media') return activeSelector.startsWith('@media')
  const parts = activeSelector.split(',').map((s) => s.trim())
  return parts.includes(allowSelector)
}

function checkCssPxBySelector(filePath) {
  const base = path.basename(filePath)
  if (base === 'tokens.css') return []
  const violations = []
  const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/)

  const stack = []
  let headerBuf = ''

  lines.forEach((line, idx) => {
    const trimmed = line.trim()
    if (/^\/\*/.test(trimmed) && /\*\/$/.test(trimmed)) return

    // Check @media lines directly
    const isMediaLine = /^\s*@media\b/.test(line)
    const activeSelector = isMediaLine
      ? normalizeSelector(line.split('{')[0])
      : stack.length > 0
        ? stack[stack.length - 1]
        : normalizeSelector(line.split('{')[0])

    if (/\d+px\b/.test(line)) {
      const matches = [...line.matchAll(/(-?\d+(?:\.\d+)?)px\b/g)]
      const allMicro = matches.every((m) => m[1] === '0' || m[1] === '1' || m[1] === '-1')
      if (!allMicro) {
        const lineSel = line.includes('{') ? normalizeSelector(line.split('{')[0]) : activeSelector
        const allowed = NAMED_PX_ALLOWLIST_BY_SELECTOR.some(
          (entry) =>
            entry.file === base &&
            selectorMatches(lineSel, entry.selector) &&
            entry.patterns.some((p) => p.test(line)),
        )
        if (!allowed) {
          violations.push(`[PX] ${filePath}:${idx + 1} (${lineSel || 'root'}): ${trimmed}`)
        }
      }
    }

    // Update selector stack
    const opens = (line.match(/\{/g) || []).length
    const closes = (line.match(/\}/g) || []).length
    if (opens > 0) {
      const beforeBrace = normalizeSelector(`${headerBuf} ${line.split('{')[0]}`)
      for (let i = 0; i < opens; i++) stack.push(beforeBrace)
      headerBuf = ''
    } else if (closes === 0 && trimmed && !trimmed.endsWith(';') && !trimmed.startsWith('/*')) {
      headerBuf = `${headerBuf} ${trimmed}`
    }
    if (closes > 0) {
      for (let i = 0; i < closes; i++) stack.pop()
      headerBuf = ''
    }
  })

  return violations
}

const errors = []

// 1. Check hex outside tokens.css
const codeFiles = walk('src', ['.css', '.js', '.jsx'])
for (const file of codeFiles) {
  if (path.basename(file) === 'tokens.css') continue
  const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/)
  lines.forEach((line, idx) => {
    if (/#[0-9a-fA-F]{3,8}\b/.test(line)) {
      errors.push(`[HEX] ${file}:${idx + 1}: ${line.trim()}`)
    }
  })
}

// 2. Check px outside selector-based allowlist in CSS files
const cssFiles = walk('src/styles', ['.css'])
for (const file of cssFiles) {
  errors.push(...checkCssPxBySelector(file))
}

// 3. Check undefined var(--x) across src/
const definedTokens = new Set()
const usedTokens = new Map()
for (const file of codeFiles) {
  const txt = fs.readFileSync(file, 'utf8')
  for (const m of txt.matchAll(/(--[a-zA-Z0-9_-]+)\s*:/g)) {
    definedTokens.add(m[1])
  }
  txt.split(/\r?\n/).forEach((line, idx) => {
    for (const m of line.matchAll(/var\(\s*(--[a-zA-Z0-9_-]+)/g)) {
      const name = m[1]
      if (!usedTokens.has(name)) usedTokens.set(name, [])
      usedTokens.get(name).push(`${file}:${idx + 1}`)
    }
  })
}
for (const [name, locs] of usedTokens.entries()) {
  if (!definedTokens.has(name)) {
    errors.push(`[UNDEFINED_TOKEN] ${name} in ${locs.join(', ')}`)
  }
}

// 4. Check localStorage, fetch(, new Date(, Date.now( in src/pages and src/components
const uiFiles = [...walk('src/pages', ['.js', '.jsx']), ...walk('src/components', ['.js', '.jsx'])]
for (const file of uiFiles) {
  const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/)
  lines.forEach((line, idx) => {
    if (/\blocalStorage\b|\bfetch\s*\(|\bnew\s+Date\s*\(|\bDate\.now\s*\(/.test(line)) {
      errors.push(`[FORBIDDEN_API] ${file}:${idx + 1}: ${line.trim()}`)
    }
  })
}

// 5. Check Terima/Tolak in src/pages/lecturer
const lecturerFiles = walk('src/pages/lecturer', ['.js', '.jsx'])
for (const file of lecturerFiles) {
  const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/)
  lines.forEach((line, idx) => {
    if (/\b(Terima|Tolak)\b/.test(line)) {
      errors.push(`[LECTURER_ACCEPT_REJECT] ${file}:${idx + 1}: ${line.trim()}`)
    }
  })
}

// 6. Check forbidden decorative classes across src/
const forbiddenClasses = /\b(stat-violet|stat-peach|welcome-art|welcome-sun|floating-card|hero-orbit)\b/
for (const file of codeFiles) {
  const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/)
  lines.forEach((line, idx) => {
    if (forbiddenClasses.test(line)) {
      errors.push(`[DECORATIVE_CLASS] ${file}:${idx + 1}: ${line.trim()}`)
    }
  })
}

// 7. Check no white-space: nowrap or fixed height on .button* controls (P1-1)
for (const file of cssFiles) {
  const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/)
  const stack = []
  let headerBuf = ''
  lines.forEach((line, idx) => {
    const trimmed = line.trim()
    const currentSel = line.includes('{')
      ? normalizeSelector(`${headerBuf} ${line.split('{')[0]}`)
      : stack.length > 0
        ? stack[stack.length - 1]
        : ''

    const isButtonControl =
      currentSel
        .replace(/:not\([^)]*\)/g, '')
        .split(',')
        .some((s) => /\.button(?![a-z0-9_-]*spinner)\b/.test(s.trim()))

    if (isButtonControl) {
      if (/white-space\s*:\s*nowrap/i.test(line)) {
        errors.push(`[BUTTON_OVERFLOW] ${file}:${idx + 1} (${currentSel}): forbidden white-space: nowrap`)
      }
      const heightMatch = line.match(/(?<![a-z-])height\s*:\s*([^;]+)/i)
      if (heightMatch && heightMatch[1].trim().toLowerCase() !== 'auto') {
        errors.push(`[BUTTON_OVERFLOW] ${file}:${idx + 1} (${currentSel}): forbidden fixed height on .button*`)
      }
    }

    const opens = (line.match(/\{/g) || []).length
    const closes = (line.match(/\}/g) || []).length
    if (opens > 0) {
      const beforeBrace = normalizeSelector(`${headerBuf} ${line.split('{')[0]}`)
      for (let i = 0; i < opens; i++) stack.push(beforeBrace)
      headerBuf = ''
    } else if (closes === 0 && trimmed && !trimmed.endsWith(';') && !trimmed.startsWith('/*')) {
      headerBuf = `${headerBuf} ${trimmed}`
    }
    if (closes > 0) {
      for (let i = 0; i < closes; i++) stack.pop()
      headerBuf = ''
    }
  })
}

const uniqueSelectorCount = new Set(
  NAMED_PX_ALLOWLIST_BY_SELECTOR.map((e) => `${e.file}::${e.selector}`),
).size

console.log('=== SMART CAMPUS FRONTEND COMPLIANCE CHECK ===')
console.log(`Checked ${codeFiles.length} source files (${cssFiles.length} CSS, ${uiFiles.length} UI components/pages)`)
console.log(`Named px allowlist selectors: ${uniqueSelectorCount}`)
console.log(`Defined CSS custom properties: ${definedTokens.size}`)
console.log(`Referenced var(--*) tokens: ${usedTokens.size}`)

if (errors.length > 0) {
  console.error(`\nFAILED with ${errors.length} violation(s):`)
  for (const err of errors) console.error(`  - ${err}`)
  process.exit(1)
} else {
  console.log('PASSED: 0 hex violations, 0 unlisted px, 0 undefined tokens, 0 forbidden UI APIs, 0 lecturer accept/reject, 0 decorative classes, 0 button overflow rules.')
}
