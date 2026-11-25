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

// Named allowlist from docs/STYLE_GUIDE.md Section 1 + AGENTS.md Section 6
const NAMED_PX_ALLOWLIST = [
  { file: 'global.css', pattern: /min-width:\s*320px/ },
  { file: 'components.css', pattern: /--tk-cut:\s*128px/ },
  { file: 'components.css', pattern: /max-width:\s*340px/ },
  { file: 'components.css', pattern: /circle\s+11px/ },
  { file: 'components.css', pattern: /padding:\s*10px\s+var\(--space-5\)/ },
  { file: 'components.css', pattern: /margin:\s*0\s+14px/ },
  { file: 'components.css', pattern: /padding:\s*14px\s+var\(--space-5\)\s+18px/ },
  { file: 'components.css', pattern: /minmax\(80px,\s*140px\)/ },
  { file: 'components.css', pattern: /clamp\(24px,\s*7vw,\s*34px\)/ },
  { file: 'components.css', pattern: /clamp\(40px,\s*10vw,\s*52px\)/ },
  { file: 'components.css', pattern: /min-width:\s*84px/ },
  { file: 'components.css', pattern: /transparent\s+0\s+6px,\s*var\(--color-line\)\s+6px\s+7px/ },
  { file: 'components.css', pattern: /width:\s*14px;\s*height:\s*14px/ },
  { file: 'components.css', pattern: /width:\s*min\(320px,\s*88vw\)/ },
  { file: 'components.css', pattern: /min-width:\s*220px/ },
  { file: 'components.css', pattern: /width:\s*min\(520px,\s*100%\)/ },
  { file: 'public.css', pattern: /minmax\(min\(100%,\s*140px\),\s*1fr\)/ },
  { file: 'public.css', pattern: /minmax\(min\(100%,\s*280px\),\s*1fr\)/ },
  { file: 'public.css', pattern: /width:\s*min\(760px,\s*100%\)/ },
  { file: 'public.css', pattern: /width:\s*min\(640px,\s*100%\)/ },
  { file: 'public.css', pattern: /max-width:\s*680px/ },
  { file: 'public.css', pattern: /width:\s*min\(400px,\s*100%\)/ },
  { file: 'public.css', pattern: /clamp\(36px,\s*5vw,\s*72px\)/ },
  { file: 'public.css', pattern: /clamp\(56px,\s*8vw,\s*96px\)/ },
  { file: 'public.css', pattern: /clamp\(32px,\s*5vw,\s*68px\)/ },
  { file: 'public.css', pattern: /minmax\(140px,\s*260px\)/ },
  { file: 'dashboard.css', pattern: /width:\s*240px/ },
  { file: 'dashboard.css', pattern: /flex:\s*0\s+0\s+240px/ },
  { file: 'dashboard.css', pattern: /width:\s*min\(340px,\s*88vw\)/ },
  { file: 'dashboard.css', pattern: /max-height:\s*380px/ },
  { file: 'dashboard.css', pattern: /minmax\(min\(100%,\s*220px\),\s*1fr\)/ },
  { file: 'dashboard.css', pattern: /grid-template-columns:\s*1fr\s+300px/ },
  { file: 'dashboard.css', pattern: /max-width:\s*240px/ },
  { file: 'responsive.css', pattern: /@media\s*\((min|max)-width:\s*(639|640|899|900|1023|1024)px\)/ },
  { file: 'responsive.css', pattern: /width:\s*64px/ },
  { file: 'responsive.css', pattern: /flex:\s*0\s+0\s+64px/ },
]

function isAllowedPxLine(filePath, line) {
  const base = path.basename(filePath)
  if (base === 'tokens.css') return true
  if (/^\s*\/\*/.test(line)) return true // CSS comment

  // Find all <number>px occurrences on the line
  const matches = [...line.matchAll(/(-?\d+(?:\.\d+)?)px\b/g)]
  if (matches.length === 0) return true

  // Check if all matches are 0px, 1px, or -1px (AGENTS.md Section 6)
  const allMicro = matches.every((m) => m[1] === '0' || m[1] === '1' || m[1] === '-1')
  if (allMicro) return true

  // Otherwise check named allowlist for this file
  return NAMED_PX_ALLOWLIST.some((rule) => rule.file === base && rule.pattern.test(line))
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

// 2. Check px outside allowlist in CSS files
const cssFiles = walk('src/styles', ['.css'])
for (const file of cssFiles) {
  if (path.basename(file) === 'tokens.css') continue
  const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/)
  lines.forEach((line, idx) => {
    if (/\d+px\b/.test(line) && !isAllowedPxLine(file, line)) {
      errors.push(`[PX] ${file}:${idx + 1}: ${line.trim()}`)
    }
  })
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

console.log('=== SMART CAMPUS FRONTEND COMPLIANCE CHECK ===')
console.log(`Checked ${codeFiles.length} source files (${cssFiles.length} CSS, ${uiFiles.length} UI components/pages)`)
console.log(`Defined CSS custom properties: ${definedTokens.size}`)
console.log(`Referenced var(--*) tokens: ${usedTokens.size}`)

if (errors.length > 0) {
  console.error(`\nFAILED with ${errors.length} violation(s):`)
  for (const err of errors) console.error(`  - ${err}`)
  process.exit(1)
} else {
  console.log('PASSED: 0 hex violations, 0 unlisted px, 0 undefined tokens, 0 forbidden UI APIs, 0 lecturer accept/reject, 0 decorative classes.')
}
