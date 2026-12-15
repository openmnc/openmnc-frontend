import { Fragment } from 'react'
import { parseBlocks, parseInline, articleHeadings, headingId } from '../utils/articleMarkdown.js'

// Kept so older imports keep working.
export { articleHeadings, headingId }

const isExternal = (href) => /^https?:\/\//i.test(href) && !/^https?:\/\/(www\.)?openmnc\.com(\/|$)/i.test(href)

function Inline({ text }) {
  const render = (nodes) =>
    nodes.map((n, i) => {
      if (n.t === 'text') return <Fragment key={i}>{n.v}</Fragment>
      if (n.t === 'code') return <code key={i}>{n.v}</code>
      if (n.t === 'strong') return <strong key={i}>{render(n.c)}</strong>
      if (n.t === 'em') return <em key={i}>{render(n.c)}</em>
      if (n.t === 'link') {
        const external = isExternal(n.href)
        return (
          <a key={i} href={n.href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
            {render(n.c)}
          </a>
        )
      }
      return null
    })
  return <>{render(parseInline(text))}</>
}

function Lines({ lines }) {
  return lines.map((line, i) => (
    <Fragment key={i}>
      {i > 0 && <br />}
      <Inline text={line} />
    </Fragment>
  ))
}

// Renders article text (markdown) as real headings, paragraphs, lists, tables and figures.
// Safe to run on the server: it never touches window or document.
export default function ArticleContent({ content = '' }) {
  const blocks = parseBlocks(content)

  return (
    <div className="j-prose">
      {blocks.map((b, i) => {
        switch (b.type) {
          case 'heading': {
            const Tag = `h${b.level}`
            return (
              <Tag id={b.id} key={i}>
                <Inline text={b.raw} />
                <a className="j-anchor" href={`#${b.id}`} aria-label={`Link to section: ${b.text}`}>#</a>
              </Tag>
            )
          }
          case 'paragraph':
            return (
              <p key={i}>
                <Lines lines={b.lines} />
              </p>
            )
          case 'list': {
            const Tag = b.ordered ? 'ol' : 'ul'
            return (
              <Tag key={i} {...(b.ordered && b.start !== 1 ? { start: b.start } : {})}>
                {b.items.map((item, j) => (
                  <li key={j}>
                    <Inline text={item.text} />
                    {item.children.length > 0 && (
                      <ul>
                        {item.children.map((c, k) => (
                          <li key={k}>
                            <Inline text={c.text} />
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                ))}
              </Tag>
            )
          }
          case 'quote':
            return (
              <blockquote key={i}>
                <Lines lines={b.lines} />
              </blockquote>
            )
          case 'code':
            return (
              <pre key={i} tabIndex={0}>
                <code>{b.code}</code>
              </pre>
            )
          case 'image':
            if (!/^(https?:\/\/|\/)/i.test(b.src)) return null
            return (
              <figure key={i}>
                <img src={b.src} alt={b.alt} loading="lazy" />
                {b.caption && <figcaption>{b.caption}</figcaption>}
              </figure>
            )
          case 'table':
            return (
              <div className="j-table" key={i} tabIndex={0}>
                <table>
                  <thead>
                    <tr>
                      {b.head.map((c, j) => (
                        <th key={j} style={{ textAlign: b.align[j] || 'left' }}>
                          <Inline text={c} />
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {b.rows.map((row, j) => (
                      <tr key={j}>
                        {row.map((c, k) => (
                          <td key={k} style={{ textAlign: b.align[k] || 'left' }}>
                            <Inline text={c} />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          case 'rule':
            return <hr key={i} />
          default:
            return null
        }
      })}
    </div>
  )
}
