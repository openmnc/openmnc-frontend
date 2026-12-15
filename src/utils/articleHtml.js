// Turns an article into plain HTML text for the build prerender, using the same reader as the page
// (articleMarkdown.js). Search and AI crawlers receive real headings, lists, tables and FAQs.
import { parseBlocks, parseInline, readingMinutes } from './articleMarkdown.js'

const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))

const inline = (text) => {
  const render = (nodes) => nodes.map((n) => {
    if (n.t === 'text') return esc(n.v)
    if (n.t === 'code') return `<code>${esc(n.v)}</code>`
    if (n.t === 'strong') return `<strong>${render(n.c)}</strong>`
    if (n.t === 'em') return `<em>${render(n.c)}</em>`
    if (n.t === 'link') return `<a href="${esc(n.href)}">${render(n.c)}</a>`
    return ''
  }).join('')
  return render(parseInline(text))
}

export function articleBodyHtml(content = '') {
  return parseBlocks(content).map((b) => {
    switch (b.type) {
      case 'heading': return `<h${b.level} id="${esc(b.id)}">${inline(b.raw)}</h${b.level}>`
      case 'paragraph': return `<p>${b.lines.map(inline).join('<br>')}</p>`
      case 'list': {
        const tag = b.ordered ? 'ol' : 'ul'
        const items = b.items.map((i) => `<li>${inline(i.text)}${i.children.length ? `<ul>${i.children.map((c) => `<li>${inline(c.text)}</li>`).join('')}</ul>` : ''}</li>`).join('')
        return `<${tag}>${items}</${tag}>`
      }
      case 'quote': return `<blockquote>${b.lines.map(inline).join('<br>')}</blockquote>`
      case 'code': return `<pre><code>${esc(b.code)}</code></pre>`
      case 'image': return /^(https?:\/\/|\/)/i.test(b.src) ? `<figure><img src="${esc(b.src)}" alt="${esc(b.alt)}" loading="lazy">${b.caption ? `<figcaption>${esc(b.caption)}</figcaption>` : ''}</figure>` : ''
      case 'table': return `<table><thead><tr>${b.head.map((c) => `<th>${inline(c)}</th>`).join('')}</tr></thead><tbody>${b.rows.map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`
      case 'rule': return '<hr>'
      default: return ''
    }
  }).join('')
}

const day = (v) => (v ? String(v).slice(0, 10) : '')

export function articlePageHtml(post) {
  const faqs = (Array.isArray(post.faqs) ? post.faqs : []).filter((f) => f && f.question && f.answer)
  const glance = [['The problem', post.problem_statement], ['What we do about it', post.technical_solution], ['What you get', post.expected_outcome]].filter(([, t]) => t)
  const minutes = readingMinutes(post.content)
  return `<article>
<header><h1>${esc(post.title)}</h1>${post.subtitle || post.excerpt ? `<p>${esc(post.subtitle || post.excerpt)}</p>` : ''}
<p>By OpenMNC${post.created_at ? ` · <time datetime="${esc(post.created_at)}">${esc(day(post.created_at))}</time>` : ''}${post.updated_at && day(post.updated_at) !== day(post.created_at) ? ` · Updated <time datetime="${esc(post.updated_at)}">${esc(day(post.updated_at))}</time>` : ''}${minutes ? ` · ${minutes} min read` : ''}</p>
${post.cover_image ? `<img src="${esc(post.cover_image)}" alt="${esc(post.cover_alt || post.title)}">` : ''}</header>
${glance.length ? `<section><h2>At a glance</h2><dl>${glance.map(([k, t]) => `<dt>${esc(k)}</dt><dd>${esc(t)}</dd>`).join('')}</dl></section>` : ''}
${articleBodyHtml(post.content)}
${faqs.length ? `<section><h2>Frequently asked questions</h2>${faqs.map((f) => `<h3>${esc(f.question)}</h3><p>${esc(f.answer)}</p>`).join('')}</section>` : ''}
<p><a href="/contact">Need help? Contact OPEN MNC</a></p>
</article>`
}
