// Small, dependency-free markdown reader for OpenMNC articles.
// Pure JavaScript (no JSX, no DOM) so it also runs during the build prerender.
//
// Block types it returns:
//   heading   { type, level: 2|3|4, text, id }
//   paragraph { type, lines: string[] }
//   list      { type, ordered, start, items: [{ text, children: [{ text }] }] }
//   quote     { type, lines }
//   code      { type, lang, code }
//   image     { type, alt, src, caption }
//   table     { type, head: string[], align: string[], rows: string[][] }
//   rule      { type }

export const headingId = (text) =>
  String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

// Remove inline markers so headings, ids and the contents list show clean text.
export const stripInline = (text) =>
  String(text || '')
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/__([^_]+)__/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .trim()

const FENCE = /^\s*```\s*([\w+-]*)\s*$/
const HEADING = /^(#{1,4})\s+(.+?)\s*#*\s*$/
const RULE = /^\s*([-*_])(\s*\1){2,}\s*$/
const LIST_ITEM = /^(\s*)([-*+•]|\d+[.)])\s+(.*)$/
const TABLE_SEPARATOR = /^\s*\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)*\|?\s*$/
const IMAGE_LINE = /^!\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)\s*$/

const isBlockStart = (line, next) =>
  FENCE.test(line) ||
  HEADING.test(line) ||
  RULE.test(line) ||
  LIST_ITEM.test(line) ||
  /^\s*>/.test(line) ||
  IMAGE_LINE.test(line.trim()) ||
  (line.includes('|') && next !== undefined && TABLE_SEPARATOR.test(next) && next.includes('-'))

const splitCells = (line) =>
  line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((cell) => cell.trim())

const alignOf = (cell) => {
  const c = cell.trim()
  if (c.startsWith(':') && c.endsWith(':')) return 'center'
  if (c.endsWith(':')) return 'right'
  return 'left'
}

export function parseBlocks(content = '') {
  const lines = String(content || '').replace(/\r\n?/g, '\n').split('\n')
  const blocks = []
  let headingIndex = 0
  let i = 0

  while (i < lines.length) {
    const line = lines[i]

    if (!line.trim()) { i++; continue }

    // Fenced code
    const fence = line.match(FENCE)
    if (fence) {
      const code = []
      i++
      while (i < lines.length && !/^\s*```\s*$/.test(lines[i])) code.push(lines[i++])
      i++ // closing fence
      blocks.push({ type: 'code', lang: fence[1] || '', code: code.join('\n') })
      continue
    }

    // Headings. A heading never swallows the paragraph that follows it.
    const heading = line.match(HEADING)
    if (heading) {
      const level = Math.min(Math.max(heading[1].length, 2), 4) // page title is the only h1
      const text = stripInline(heading[2])
      blocks.push({ type: 'heading', level, raw: heading[2], text, id: `${headingId(text)}-${headingIndex++}` })
      i++
      continue
    }

    // Table
    if (line.includes('|') && i + 1 < lines.length && TABLE_SEPARATOR.test(lines[i + 1]) && lines[i + 1].includes('-')) {
      const head = splitCells(line)
      const align = splitCells(lines[i + 1]).map(alignOf)
      const rows = []
      i += 2
      while (i < lines.length && lines[i].trim() && lines[i].includes('|')) rows.push(splitCells(lines[i++]))
      blocks.push({ type: 'table', head, align, rows })
      continue
    }

    // Horizontal rule
    if (RULE.test(line)) { blocks.push({ type: 'rule' }); i++; continue }

    // Image on its own line (+ optional caption on the next line)
    const image = line.trim().match(IMAGE_LINE)
    if (image) {
      let caption = ''
      const next = lines[i + 1]
      if (next && next.trim() && !isBlockStart(next, lines[i + 2]) && /^\s*[*_].+[*_]\s*$/.test(next)) {
        caption = next.trim().replace(/^[*_]+|[*_]+$/g, '')
        i++
      }
      blocks.push({ type: 'image', alt: image[1], src: image[2], caption })
      i++
      continue
    }

    // Block quote
    if (/^\s*>/.test(line)) {
      const quote = []
      while (i < lines.length && /^\s*>/.test(lines[i])) quote.push(lines[i++].replace(/^\s*>\s?/, ''))
      blocks.push({ type: 'quote', lines: quote })
      continue
    }

    // Lists (bullets or numbers, one nested level)
    const first = line.match(LIST_ITEM)
    if (first) {
      const ordered = /\d/.test(first[2])
      const baseIndent = first[1].replace(/\t/g, '  ').length
      const items = []
      while (i < lines.length) {
        const m = lines[i].match(LIST_ITEM)
        if (m) {
          const indent = m[1].replace(/\t/g, '  ').length
          if (indent > baseIndent && items.length) {
            items[items.length - 1].children.push({ text: m[3] })
          } else if (indent < baseIndent || /\d/.test(m[2]) !== ordered) {
            break
          } else {
            items.push({ text: m[3], children: [] })
          }
          i++
        } else if (lines[i].trim() && /^\s{2,}\S/.test(lines[i]) && items.length) {
          // wrapped continuation of the previous item
          items[items.length - 1].text += ` ${lines[i].trim()}`
          i++
        } else break
      }
      blocks.push({ type: 'list', ordered, start: ordered ? Number(first[2].replace(/\D/g, '')) || 1 : 1, items })
      continue
    }

    // Paragraph: keep going until a blank line or the next block begins
    const para = [line]
    i++
    while (i < lines.length && lines[i].trim() && !isBlockStart(lines[i], lines[i + 1])) para.push(lines[i++])
    blocks.push({ type: 'paragraph', lines: para })
  }

  return blocks
}

// Headings for the "contents" list (h2 and h3 only).
export const articleHeadings = (content = '') =>
  parseBlocks(content)
    .filter((b) => b.type === 'heading' && b.level <= 3)
    .map((b) => ({ text: b.text, id: b.id, level: b.level }))

export const readingMinutes = (content = '') => {
  const words = String(content || '').trim().split(/\s+/).filter(Boolean).length
  return words ? Math.max(1, Math.round(words / 210)) : 0
}

// ── Inline text ─────────────────────────────────────────────────────────────
// Returns nodes: { t:'text', v } | { t:'code', v } | { t:'strong'|'em', c:[…] } | { t:'link', href, c:[…] }
const INLINE =
  /(`[^`\n]+`)|(\*\*[^*\n]+?\*\*|__[^_\n]+?__)|(\[[^\]\n]+\]\([^)\s]+(?:\s+"[^"]*")?\))|(\*[^*\s][^*\n]*?\*)|(https?:\/\/[^\s<>()]+[^\s<>().,;:!?'"])/g

export const safeHref = (url) => {
  const href = String(url || '').trim()
  if (/^(https?:\/\/|mailto:|tel:)/i.test(href)) return href
  if (href.startsWith('/') || href.startsWith('#')) return href
  return undefined
}

export function parseInline(text = '') {
  const source = String(text)
  const nodes = []
  let last = 0
  let m
  const re = new RegExp(INLINE.source, 'g') // own regex per call: the function recurses
  while ((m = re.exec(source))) {
    if (m.index > last) nodes.push({ t: 'text', v: source.slice(last, m.index) })
    if (m[1]) nodes.push({ t: 'code', v: m[1].slice(1, -1) })
    else if (m[2]) nodes.push({ t: 'strong', c: parseInline(m[2].slice(2, -2)) })
    else if (m[3]) {
      const parts = m[3].match(/^\[([^\]]+)\]\(([^)\s]+)/)
      const href = safeHref(parts[2])
      if (href) nodes.push({ t: 'link', href, c: parseInline(parts[1]) })
      else nodes.push({ t: 'text', v: parts[1] })
    } else if (m[4]) nodes.push({ t: 'em', c: parseInline(m[4].slice(1, -1)) })
    else if (m[5]) nodes.push({ t: 'link', href: m[5], c: [{ t: 'text', v: m[5] }] })
    last = m.index + m[0].length
  }
  if (last < source.length) nodes.push({ t: 'text', v: source.slice(last) })
  return nodes
}

// Plain-text version of an article (used for descriptions).
export const plainText = (content = '') =>
  parseBlocks(content)
    .map((b) => {
      if (b.type === 'heading') return b.text
      if (b.type === 'paragraph') return stripInline(b.lines.join(' '))
      if (b.type === 'quote') return stripInline(b.lines.join(' '))
      if (b.type === 'list') return b.items.map((x) => stripInline(x.text)).join(' ')
      return ''
    })
    .filter(Boolean)
    .join(' ')

// Cut at a word boundary, never mid-word.
export const clip = (text = '', max = 155) => {
  const clean = String(text).replace(/\s+/g, ' ').trim()
  if (clean.length <= max) return clean
  const cut = clean.slice(0, max - 1)
  const space = cut.lastIndexOf(' ')
  return `${cut.slice(0, space > 60 ? space : cut.length).replace(/[\s,;:.\-–—]+$/, '')}…`
}
