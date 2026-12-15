import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, ArrowRight } from 'lucide-react'
import SEO from '../components/SEO.jsx'
import { blogsApi } from '../api/blogs.js'
import { formatDate } from '../utils/helpers.js'
import { readingMinutes } from '../utils/articleMarkdown.js'

const CATEGORIES = ['All', 'Engineering & Architecture', 'Career Guidance', 'Automation & AI']

function Meta({ post }) {
  const minutes = readingMinutes(post.content)
  return (
    <div className="j-meta">
      {post.category && <span className="j-kicker">{post.category}</span>}
      {post.created_at && <time dateTime={post.created_at}>{formatDate(post.created_at)}</time>}
      {minutes > 0 && <span>{minutes} min read</span>}
    </div>
  )
}

export default function Blog() {
  const [blogs, setBlogs] = useState([])
  const [category, setCategory] = useState('All')
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    let cancelled = false
    async function load() {
      setLoading(true)
      try {
        const res = await blogsApi.getAll(category === 'All' ? {} : { category })
        if (cancelled) return
        setBlogs(Array.isArray(res.data) ? res.data : [])
        setLoadError('')
      } catch {
        if (cancelled) return
        setBlogs([])
        setLoadError('Articles could not be loaded. Please refresh to try again.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => { cancelled = true }
  }, [category])

  const posts = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return blogs
    return blogs.filter((b) => {
      const tags = Array.isArray(b.tags) ? b.tags.join(' ') : String(b.tags || '')
      return `${b.title || ''} ${b.excerpt || ''} ${tags}`.toLowerCase().includes(q)
    })
  }, [blogs, query])

  const [lead, ...rest] = posts

  return (
    <div className="journal">
      <SEO
        title="Engineering Articles & Career Guides | Open MNC LLP"
        description="Read Open MNC LLP articles on software engineering, app publishing, and career guidance."
        canonical="/blog"
        author="OpenMNC LLP"
      />

      <div className="j-wrap">
        <header className="j-masthead">
          <span className="j-kicker">The OpenMNC Journal</span>
          <h1>Notes on building software and choosing a path.</h1>
          <p>
            Practical writing from the OpenMNC team on shipping apps, fixing what breaks in production,
            and making a clear career decision after Class 12.
          </p>
        </header>

        <div className="j-controls">
          <div className="j-tabs" role="group" aria-label="Filter by topic">
            {CATEGORIES.map((name) => (
              <button
                key={name}
                type="button"
                className="j-tab"
                aria-pressed={category === name}
                onClick={() => setCategory(name)}
              >
                {name}
              </button>
            ))}
          </div>
          <div className="j-search">
            <Search size={16} aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search articles"
              aria-label="Search articles"
            />
          </div>
        </div>

        <p className="sr-only" role="status" aria-live="polite" style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>
          {loading ? 'Loading articles' : `${posts.length} ${posts.length === 1 ? 'article' : 'articles'} shown`}
        </p>

        {loadError && (
          <p role="alert" className="j-note" style={{ color: '#ffb4a0' }}>{loadError}</p>
        )}

        {loading ? (
          <div className="j-skeleton">Loading articles…</div>
        ) : !loadError && posts.length === 0 ? (
          <div className="j-note">
            <h2>Nothing here yet</h2>
            <p>{query ? 'No article matches that search. Try another word, or clear the search.' : 'New articles will appear here as soon as they are published.'}</p>
          </div>
        ) : (
          <>
            {lead && (
              <Link to={`/blog/${lead.slug}`} className={`j-featured${lead.cover_image ? '' : ' no-cover'}`}>
                {lead.cover_image && (
                  <span className="j-cover">
                    <img src={lead.cover_image} alt={lead.cover_alt || ''} loading="eager" />
                  </span>
                )}
                <div>
                  <Meta post={lead} />
                  <h2>{lead.title}</h2>
                  {lead.excerpt && <p>{lead.excerpt}</p>}
                  <span className="j-more">Read the article <ArrowRight size={16} aria-hidden="true" /></span>
                </div>
              </Link>
            )}

            {rest.length > 0 && (
              <div className="j-grid">
                {rest.map((post) => (
                  <article key={post.slug} className="j-card">
                    <Link to={`/blog/${post.slug}`} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                      {post.cover_image && (
                        <span className="j-cover">
                          <img src={post.cover_image} alt={post.cover_alt || ''} loading="lazy" />
                        </span>
                      )}
                      <Meta post={post} />
                      <h2>{post.title}</h2>
                      {post.excerpt && <p>{post.excerpt}</p>}
                      <span className="j-more">Read the article <ArrowRight size={16} aria-hidden="true" /></span>
                    </Link>
                  </article>
                ))}
              </div>
            )}
          </>
        )}

        <aside className="j-cta-row" aria-label="Talk to OpenMNC">
          <div>
            <h2>Have a question about your own project?</h2>
            <p>Tell us what you are building or deciding. We reply with a straight answer, not a sales script.</p>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            <Link to="/contact" className="j-btn">Talk to the team</Link>
            <Link to="/career-guidance" className="j-btn ghost">Free career guidance</Link>
          </div>
        </aside>
      </div>
    </div>
  )
}
