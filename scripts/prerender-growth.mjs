import { createServer } from 'vite'
import { readFile, writeFile, mkdir } from 'node:fs/promises'

// Render the actual page component so crawler HTML, FAQs and schemas stay in sync.
const server = await createServer({ server: { middlewareMode: true }, appType: 'custom' })
try {
  const { renderGrowth } = await server.ssrLoadModule('/src/growth-prerender.jsx')
  const { body, head } = renderGrowth()
  const template = await readFile('dist/index.html', 'utf8')
  const manifest = JSON.parse(await readFile('dist/.vite/manifest.json', 'utf8'))
  const collectCss = (key, seen = new Set()) => {
    if (!key || seen.has(key) || key === 'index.html') return []
    seen.add(key)
    const entry = manifest[key]
    if (!entry) return []
    return [
      ...(entry.css || []),
      ...(entry.imports || []).flatMap(imp => collectCss(imp, seen)),
    ]
  }
  const css = [...new Set(collectCss('src/pages/SocialMediaGrowth.jsx'))]
  // Retain charset, viewport, icons and bundled assets; replace homepage metadata.
  const clean = template.replace(/<title>[\s\S]*?<\/title>/gi, '')
    .replace(/<meta\s+(?:name|property)="(?:title|description|keywords|author|robots|og:[^"]+|twitter:[^"]+)"[^>]*>/gi, '')
    .replace(/<link\s+rel="canonical"[^>]*>/gi, '')
    .replace(/<script\s+type="application\/ld\+json">[\s\S]*?<\/script>/gi, '')
  const html = clean.replace('</head>', `${head}${css.map(file => `<link rel="stylesheet" href="/${file}">`).join('')}</head>`)
    .replace(/<div id="root">[\s\S]*<\/div>\s*(?=<\/body>)/, `<div id="root">${body}</div>`)
  if (!html.includes('id="growth-title"') || (html.match(/<h1\b/g) || []).length !== 1) throw new Error('Growth prerender failed to replace the root content')
  await mkdir('dist/services/social-media-growth-systems', { recursive: true })
  await writeFile('dist/services/social-media-growth-systems/index.html', html)
  console.log('Prerendered social media growth: content, metadata and structured data.')
} finally { await server.close() }
