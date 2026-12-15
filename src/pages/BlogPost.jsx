import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import ArticleContent from '../components/ArticleContent.jsx'
import SEO from '../components/SEO.jsx'
import { blogsApi } from '../api/blogs.js'
import { formatDate } from '../utils/helpers.js'
import { blogPostSchema, aeoTechArticleSchema, dynamicFaqSchema } from '../utils/jsonld.js'
import { articleHeadings, readingMinutes, clip, plainText } from '../utils/articleMarkdown.js'

const sameDay = (a, b) => new Date(a).toDateString() === new Date(b).toDateString()

export default function BlogPost() {
  const { slug } = useParams()
  const [post, setPost] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [copyStatus, setCopyStatus] = useState('')

  useEffect(() => {
    let cancelled = false
    async function loadPost() {
      setLoading(true)
      setError(false)
      setPost(null)
      try {
        const res = await blogsApi.getBySlug(slug)
        if (cancelled) return
        if (res.data) setPost(res.data)
        else setError(true)
      } catch {
        if (!cancelled) setError(true)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    loadPost()
    return () => { cancelled = true }
  }, [slug])

  async function copyArticleLink() {
    try {
      await navigator.clipboard.writeText(new URL(`/blog/${slug}`, window.location.origin).href)
      setCopyStatus('Link copied')
    } catch {
      setCopyStatus('Copy the link from your address bar')
    }
  }

  if (loading) {
    return (
      <div className="journal">
        <div className="j-narrow"><p className="j-skeleton" role="status">Loading article…</p></div>
      </div>
    )
  }

  if (error || !post) {
    return (
      <div className="journal">
        <SEO title="Article not found | Open MNC LLP" description="This article could not be found." canonical={`/blog/${slug}`} noindex author="OpenMNC LLP" />
        <div className="j-narrow j-note">
          <h1 style={{ font: '500 36px/1.15 var(--j-serif)', margin: '0 0 12px' }}>We could not find that article</h1>
          <p>It may have moved or been taken down.</p>
          <Link to="/blog" className="j-btn" style={{ marginTop: 24 }}>See all articles</Link>
        </div>
      </div>
    )
  }

  const headings = articleHeadings(post.content)
  const minutes = readingMinutes(post.content)
  const isCareerPost =
    post.category?.toLowerCase().includes('student') ||
    post.category?.toLowerCase().includes('career') ||
    post.target_service_slug === 'student-guidance'
  const ctaUrl = isCareerPost ? '/career-guidance' : '/contact'

  const dek = post.subtitle || post.excerpt || ''
  const seoDescription = clip(post.meta_description || post.excerpt || plainText(post.content) || post.title, 155)
  const schemas = [blogPostSchema({ ...post, excerpt: seoDescription }), aeoTechArticleSchema(post), dynamicFaqSchema(post.faqs)].filter(Boolean)
  const showUpdated = post.updated_at && post.created_at && !sameDay(post.updated_at, post.created_at)
  const glance = [
    ['The problem', post.problem_statement],
    ['What we do about it', post.technical_solution],
    ['What you get', post.expected_outcome],
  ].filter(([, text]) => text)
  const takeaways = post.key_takeaways_enabled && Array.isArray(post.key_takeaways) ? post.key_takeaways.filter(Boolean) : []
  const stats = post.stats_enabled && Array.isArray(post.stats) ? post.stats.filter((s) => s && s.value) : []
  const faqs = Array.isArray(post.faqs) ? post.faqs.filter((f) => f && f.question && f.answer) : []

  const contents = headings.length > 1 ? headings : []

  return (
    <article className="journal">
      <SEO
        title={`${post.title} | Open MNC LLP`}
        description={seoDescription}
        canonical={`/blog/${post.slug}`}
        image={post.cover_image || 'https://openmnc.com/logo.png'}
        type="article"
        keywords={Array.isArray(post.tags) ? post.tags.join(', ') : post.tags || 'OpenMNC, Software Engineering, Career Guidance'}
        schema={schemas}
        author="OpenMNC LLP"
      />

      <header className="j-narrow j-article-head">
        <nav className="j-crumbs" aria-label="Breadcrumb">
          <Link to="/">Home</Link><span aria-hidden="true">/</span>
          <Link to="/blog">Journal</Link><span aria-hidden="true">/</span>
          <span aria-current="page">{post.category || 'Article'}</span>
        </nav>

        {post.category && <span className="j-kicker">{post.category}</span>}
        <h1>{post.title}</h1>
        {dek && <p className="j-dek">{dek}</p>}

        <div className="j-meta j-byline">
          <span className="j-brand">OpenMNC</span>
          {post.created_at && <time dateTime={post.created_at}>{formatDate(post.created_at)}</time>}
          {showUpdated && <span>Updated {formatDate(post.updated_at)}</span>}
          {minutes > 0 && <span>{minutes} min read</span>}
          <span style={{ marginLeft: 'auto' }}>
            <button type="button" className="j-linkbtn" onClick={copyArticleLink}>Copy link</button>
            {copyStatus && <span role="status" style={{ marginLeft: 10 }}>{copyStatus}</span>}
          </span>
        </div>
      </header>

      {post.cover_image && (
        <figure className="j-wide j-hero-img" style={{ margin: '40px auto 0' }}>
          <img src={post.cover_image} alt={post.cover_alt || post.title} />
        </figure>
      )}

      <div className={`j-layout${contents.length ? '' : ' no-toc'}`}>
        {contents.length > 0 && (
          <aside className="j-toc" aria-label="In this article">
            <h2>In this article</h2>
            {contents.map((h) => (
              <a key={h.id} href={`#${h.id}`} className={h.level === 3 ? 'sub' : ''}>{h.text}</a>
            ))}
          </aside>
        )}

        <div>
          {contents.length > 0 && (
            <details className="j-toc-mobile">
              <summary>In this article</summary>
              <div>
                {contents.map((h) => <a key={h.id} href={`#${h.id}`}>{h.text}</a>)}
              </div>
            </details>
          )}

          {glance.length > 0 && (
            <section className="j-glance" aria-label="At a glance">
              <h2>At a glance</h2>
              <dl>
                {glance.map(([label, text]) => (
                  <div key={label}><dt>{label}</dt><dd>{text}</dd></div>
                ))}
              </dl>
            </section>
          )}

          {takeaways.length > 0 && (
            <aside className="j-takeaways" aria-label="Key takeaways">
              <h2>Key takeaways</h2>
              <ul>{takeaways.map((t, i) => <li key={i}>{t}</li>)}</ul>
            </aside>
          )}

          {stats.length > 0 && (
            <div className="j-stats">
              {stats.map((s, i) => <div key={i}><strong>{s.value}</strong><span>{s.label}</span></div>)}
            </div>
          )}

          <ArticleContent content={post.content} />

          {faqs.length > 0 && (
            <section className="j-faq" aria-labelledby="faq-heading">
              <h2 id="faq-heading">Frequently asked questions</h2>
              {faqs.map((faq, i) => (
                <details key={i}>
                  <summary>{faq.question}</summary>
                  <div className="j-answer">{faq.answer}</div>
                </details>
              ))}
            </section>
          )}

          <Link to="/blog" className="j-back">← All articles</Link>
        </div>
      </div>

      {post.related_service_enabled !== false && (
        <aside className="j-close" aria-label="Talk to OpenMNC">
          <div className="j-close-inner">
            <div>
              <h2>{post.cta_headline || (isCareerPost ? 'Not sure which path fits you?' : 'Want a second pair of eyes on your project?')}</h2>
              <p>
                {isCareerPost
                  ? 'Our career guidance is free. Tell us your marks, interests and budget and we will help you compare real options.'
                  : 'Tell us what you are building and where it is stuck. The OpenMNC team will reply with a clear next step.'}
              </p>
            </div>
            <Link to={ctaUrl} className="j-btn">{post.cta_button_text || 'Start a conversation'}</Link>
          </div>
        </aside>
      )}
    </article>
  )
}
