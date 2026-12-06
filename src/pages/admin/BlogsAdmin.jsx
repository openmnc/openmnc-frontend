import { useAuthContext } from '../../context/AuthContext.jsx'
import ArticleContent from '../../components/ArticleContent.jsx'
import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useForm } from 'react-hook-form'
import { blogsApi } from '../../api/blogs.js'
import { mediaApi } from '../../api/media.js'
import { formatDate } from '../../utils/helpers.js'

const BLOG_CATEGORIES = [
  'Engineering & Architecture',
  'Career Guidance',
  'Automation & AI',
  'Industrial Training',
  'General Tech',
]

function BlogModal({ blog, onClose, onSaved }) {
  const {user}=useAuthContext()
  const canPublish=user?.is_owner||user?.permissions?.blogs?.publish

  const initialFaqsText = Array.isArray(blog?.faqs)
    ? blog.faqs.map((f) => `Q: ${f.question}\nA: ${f.answer}`).join('\n\n')
    : ''

  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm({
    defaultValues: {
      title: blog?.title || '',
      subtitle:blog?.subtitle||'',author_bio:blog?.author_bio||'',key_takeaways_enabled:blog?.key_takeaways_enabled??true,key_takeaways:(blog?.key_takeaways||[]).join('\n'),related_service_enabled:blog?.related_service_enabled??true,stats_enabled:blog?.stats_enabled??false,stats_text:(blog?.stats||[]).map(s=>`${s.label}: ${s.value}`).join('\n'),
      slug: blog?.slug || '',
      category: blog?.category || 'Engineering & Architecture',
      target_audience: blog?.target_audience || 'Founders & Solopreneurs',
      excerpt: blog?.excerpt || '',
      content: blog?.content || '',
      cover_image: blog?.cover_image || '',
      cover_alt: blog?.cover_alt || '',
      meta_description: blog?.meta_description || '',
      author_name: blog?.author_name || user?.name || user?.email || '',
      author_role: blog?.author_role || (user?.is_owner ? 'Founder & Director, OpenMNC' : 'OpenMNC team'),
      tags: Array.isArray(blog?.tags) ? blog.tags.join(', ') : blog?.tags || '',
      target_service_slug: blog?.target_service_slug || 'vibe-coded-app-audit-and-fixing',
      cta_headline: blog?.cta_headline || 'Have a custom software or app codebase question?',
      cta_button_text: blog?.cta_button_text || 'Start an Engineering Review →',
      problem_statement: blog?.problem_statement || '',
      technical_solution: blog?.technical_solution || '',
      expected_outcome: blog?.expected_outcome || '',
      faqs_text: initialFaqsText,
      is_published: canPublish ? (blog?.is_published ?? false) : false,
    },
  })
  const [faqPairs,setFaqPairs]=useState(blog?.faqs||[])
  const [faqTouched,setFaqTouched]=useState(false)
  function updateFaqPairs(value){setFaqTouched(true);setFaqPairs(value)}
  const [inlineAlt,setInlineAlt]=useState('')
  const [preview, setPreview] = useState(false)
  const body = watch('content') || ''
  const summary = watch('excerpt') || ''
  const checks = [body.includes('## '), summary.trim().split(/\s+/).length >= 40 && summary.trim().split(/\s+/).length <= 60, !!watch('cover_alt'), (watch('meta_description')||'').length >= 120 && (watch('meta_description')||'').length <= 160, (faqPairs.length>0||!!watch('faqs_text')), body.length >= 1000]
  const readiness = Math.round(checks.filter(Boolean).length / checks.length * 100)
  const [loading, setLoading] = useState(false)
  const [uploadingImage, setUploadingImage] = useState(false)
  const articleTitle = watch('title')
  useEffect(() => { if (!blog) setValue('slug', articleTitle.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')) }, [articleTitle, blog, setValue])
  const [err, setErr] = useState('')

  async function handleCloudinaryUpload(e) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadingImage(true)
    setErr('')
    try {
      const res = await mediaApi.upload(file, 'openmnc_blogs')
      if (res.data?.url) {
        setValue('cover_image', res.data.url)
      }
    } catch (uploadErr) {
      setErr(uploadErr?.response?.data?.detail || 'Cloudinary upload failed.')
    } finally {
      setUploadingImage(false)
    }
  }

  async function onSubmit(data) {
    setLoading(true)
    setErr('')
    const tags = typeof data.tags === 'string'
      ? data.tags.split(',').map((t) => t.trim()).filter(Boolean)
      : data.tags || []

    const faqs = []
    if (data.faqs_text) {
      const blocks = data.faqs_text.split(/\n\s*\n/)
      for (const block of blocks) {
        const lines = block.split('\n').map((l) => l.trim()).filter(Boolean)
        let q = ''
        let a = ''
        for (const line of lines) {
          if (line.toLowerCase().startsWith('q:')) {
            q = line.substring(2).trim()
          } else if (line.toLowerCase().startsWith('a:')) {
            a = line.substring(2).trim()
          } else if (q && !a) {
            q += ' ' + line
          } else if (a) {
            a += ' ' + line
          }
        }
        if (q && a) {
          faqs.push({ question: q, answer: a })
        }
      }
    }

    const payload = {
      ...data,
      key_takeaways:data.key_takeaways.split('\n').map(x=>x.trim()).filter(Boolean),
      stats:data.stats_text.split('\n').filter(x=>x.includes(':')).map(x=>({label:x.split(':')[0].trim(),value:x.slice(x.indexOf(':')+1).trim()})),
      tags,
      problem_statement: data.problem_statement || null,
      technical_solution: data.technical_solution || null,
      expected_outcome: data.expected_outcome || null,
      faqs: (faqTouched || faqPairs.length) ? faqPairs.filter(f=>f.question.trim()&&f.answer.trim()) : faqs,
    }
    delete payload.faqs_text
    delete payload.stats_text

    try {
      if (blog?.slug) {
        await blogsApi.update(blog.slug, payload)
      } else {
        await blogsApi.create(payload)
      }
      onSaved()
      onClose()
    } catch (e) {
      setErr(typeof e?.response?.data?.detail === 'string' ? e.response.data.detail : 'Save failed. Check required fields, excerpt length (400 maximum), and slug uniqueness.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div role="dialog" aria-modal="true" aria-label="Story editor" className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4">
      <motion.div
        initial={{ scale: 0.96, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.96, opacity: 0 }}
        className="liquid-glass w-full max-w-5xl p-6 sm:p-8 max-h-[92vh] overflow-y-auto rounded-3xl"
      >
        <div className="flex items-center justify-between mb-5 border-b border-white/8 pb-4">
          <h2 className="font-display text-lg font-semibold text-white">
            {blog ? 'Edit Newsroom Article' : 'Create article'}
          </h2>
          <button aria-label="Close story editor" onClick={onClose} className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 text-[#86868b] hover:text-white flex items-center justify-center transition-colors">✕</button>
        </div>

        {err && (
          <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs">
            {err}
          </div>
        )}

        <div className="workspace-surface"><div className="workspace-section-heading"><div><span className="workspace-eyebrow">Editorial checks</span><h3>{readiness}% content readiness</h3></div><span>{Math.max(1,Math.ceil(body.split(/\s+/).length/200))} min read</span></div><div className="workspace-form-grid">{['H2/H3 structure','40–60 word answer-first summary','Cover alt text','120–160 character SEO description','FAQ content','Long-form body'].map((label,i)=><p key={label} className="text-xs">{checks[i]?'✓':'○'} {label}</p>)}</div><p className="workspace-muted">Editorial guidance only. Search visibility and AI citations are not guaranteed. Published articles are available in the live discovery feed at /api/blogs/discovery.txt.</p></div>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label htmlFor="story-title" className="block text-xs font-medium text-[#d2d2d7] mb-1">Article Title *</label>
            <input id="story-title"
              {...register('title', { required: 'Title is required' })}
              placeholder="e.g. How Visionary Founders Turn App Ideas into Scalable Realities"
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-[#2997ff]"
            />
            {errors.title && <p className="text-red-400 text-[11px] mt-0.5">{errors.title.message}</p>}
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="story-slug" className="block text-xs font-medium text-[#d2d2d7] mb-1">URL Slug *</label>
            <input id="story-slug"
                {...register('slug', { required: 'Slug is required' })}
                placeholder="turn-app-idea-into-reality"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-[#2997ff]"
              />
            </div>
            <div>
              <label htmlFor="story-category" className="block text-xs font-medium text-[#d2d2d7] mb-1">Category</label>
            <select id="story-category"
                {...register('category')}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#1c1c20] border border-white/10 text-white text-sm focus:outline-none"
              >
                {BLOG_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="story-target_audience" className="block text-xs font-medium text-[#d2d2d7] mb-1">Target Audience</label>
            <input id="story-target_audience"
                {...register('target_audience')}
                placeholder="e.g. Founders & Solopreneurs"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-[#2997ff]"
              />
            </div>
            <div>
              <label htmlFor="story-tags" className="block text-xs font-medium text-[#d2d2d7] mb-1">Tags (comma separated)</label>
            <input id="story-tags"
                {...register('tags')}
                placeholder="App Development, ASO, Startup Advice"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-[#2997ff]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="story-excerpt" className="block text-xs font-medium text-[#d2d2d7] mb-1">Answer-first summary / excerpt *</label>
            <textarea id="story-excerpt"
              rows={2}
              {...register('excerpt', { required: 'Excerpt is required' })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-[#2997ff] resize-none"
            />
          </div>

          <label className="workspace-field"><span>Subtitle</span><input {...register('subtitle')}/></label><div className="workspace-form-grid"><label className="workspace-field"><span>Author name</span><input {...register('author_name')} required/></label><label className="workspace-field"><span>Author role</span><input {...register('author_role')}/></label></div><label className="workspace-field"><span>Author bio override</span><textarea {...register('author_bio')} rows={2}/></label>
          {/* Cover image with upload */}
          <div>
            <label htmlFor="story-cover_image" className="block text-xs font-medium text-[#d2d2d7] mb-1">Cover Image URL</label>
            <input id="story-cover_image"
              {...register('cover_image')}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-[#2997ff]"
            />
            <div className="mt-1 flex items-center gap-3">
              <input
                type="file"
                accept="image/*"
                onChange={handleCloudinaryUpload}
                className="text-xs text-[#86868b] file:mr-2 file:py-1 file:px-3 file:rounded-full file:border-0 file:text-xs file:bg-white/10 file:text-white cursor-pointer"
              />
              {uploadingImage && <span className="text-xs text-[#2997ff] animate-pulse">Uploading image...</span>}
            </div>
          </div>

          {watch('cover_image') && <img src={watch('cover_image')} alt={watch('cover_alt') || 'Cover preview'} className="w-full max-h-64 object-cover rounded-2xl" />}
          <label className="block text-sm">Cover image description<input {...register('cover_alt')} className="w-full p-3 rounded-xl bg-white/5 border border-white/15 mt-2" /></label>
          <label className="block text-sm">SEO description<textarea {...register('meta_description')} maxLength={200} rows={2} className="w-full p-3 rounded-xl bg-white/5 border border-white/15 mt-2" /></label>
          {/* AEO Fields Surface */}
          <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/8 space-y-3">
            <span className="text-xs font-semibold text-[#2997ff] uppercase tracking-wider block">
              Article context & key outcomes
            </span>
            <div>
              <label htmlFor="story-problem_statement" className="block text-[11px] text-[#86868b] mb-1">Problem Statement</label>
            <textarea id="story-problem_statement"
                rows={2}
                {...register('problem_statement')}
                placeholder="The exact founder or business problem this article solves..."
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-xs focus:outline-none focus:border-[#2997ff] resize-none"
              />
            </div>
            <div>
              <label htmlFor="story-technical_solution" className="block text-[11px] text-[#86868b] mb-1">Technical Solution</label>
            <textarea id="story-technical_solution"
                rows={2}
                {...register('technical_solution')}
                placeholder="The engineering architecture or method used to resolve it..."
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-xs focus:outline-none focus:border-[#2997ff] resize-none"
              />
            </div>
            <div>
              <label htmlFor="story-expected_outcome" className="block text-[11px] text-[#86868b] mb-1">Expected Outcome</label>
            <textarea id="story-expected_outcome"
                rows={2}
                {...register('expected_outcome')}
                placeholder="Measurable business or academic impact..."
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-xs focus:outline-none focus:border-[#2997ff] resize-none"
              />
            </div>
          </div>

          <div className="workspace-editor-toolbar">{[['H2','## Section heading'],['H3','### Subheading'],['Table','| Item | Details |\n| --- | --- |\n| Item | Details |'],['Callout','> Highlight or key insight'],['Code','```\nYour code here\n```']].map(([label,text])=><button key={label} type="button" onClick={()=>setValue('content',`${body}\n\n${text}`)}>{label}</button>)}</div>
          <div className="workspace-surface"><h3>Inline image</h3><label className="workspace-field"><span>Alt text / caption</span><input value={inlineAlt} onChange={e=>setInlineAlt(e.target.value)}/></label><input type="file" accept="image/jpeg,image/png,image/webp" disabled={uploadingImage||!inlineAlt.trim()} onChange={async e=>{const file=e.target.files[0];if(!file)return;setUploadingImage(true);try{const r=await mediaApi.upload(file,'openmnc_blog_inline');setValue('content',`${body}\n\n![${inlineAlt.replaceAll(']','')}](${r.data.url})\n${inlineAlt}`);setInlineAlt('')}catch(err){setErr(err.response?.data?.detail||'Inline image upload failed.')}finally{setUploadingImage(false)}}}/></div>
          <div>
            <label htmlFor="story-content" className="block text-xs font-medium text-[#d2d2d7] mb-1">Article body — headings, paragraphs and lists *</label>
            <textarea id="story-content"
              rows={18}
              {...register('content', { required: 'Content is required' })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-[#2997ff]"
            />
          </div>

          <div>
            <label htmlFor="story-faqs_text" className="block text-xs font-medium text-[#d2d2d7] mb-1">
              Import FAQs (Format: Q: Question? \n A: Answer...)
            </label>
            <textarea id="story-faqs_text"
              rows={3}
              {...register('faqs_text')}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-xs focus:outline-none focus:border-[#2997ff]"
            />
          </div>

          <section className="workspace-surface"><div className="workspace-section-heading"><h3>FAQ builder</h3><button type="button" onClick={()=>updateFaqPairs([...faqPairs,{question:'',answer:''}])}>+ Add question</button></div>{faqPairs.map((pair,index)=><div key={index} className="workspace-form mb-6"><label className="workspace-field"><span>Question {index+1}</span><input required value={pair.question} onChange={e=>updateFaqPairs(faqPairs.map((p,i)=>i===index?{...p,question:e.target.value}:p))}/></label><label className="workspace-field"><span>Answer {index+1}</span><textarea required rows={3} value={pair.answer} onChange={e=>updateFaqPairs(faqPairs.map((p,i)=>i===index?{...p,answer:e.target.value}:p))}/></label><button type="button" onClick={()=>updateFaqPairs(faqPairs.filter((_,i)=>i!==index))}>Remove question</button></div>)}</section>
          <section className="workspace-surface"><h3>Side content modules</h3><label className="flex gap-3"><input type="checkbox" {...register('key_takeaways_enabled')}/> Key takeaways</label><textarea {...register('key_takeaways')} rows={3} placeholder="One takeaway per line" className="w-full mt-3"/><label className="flex gap-3 my-4"><input type="checkbox" {...register('related_service_enabled')}/> Related service CTA</label><label className="workspace-field"><span>Related service slug</span><input {...register('target_service_slug')}/></label><label className="workspace-field"><span>CTA headline</span><input {...register('cta_headline')}/></label><label className="workspace-field"><span>CTA button text</span><input {...register('cta_button_text')}/></label><label className="flex gap-3 my-4"><input type="checkbox" {...register('stats_enabled')}/> Quick facts / stats</label><textarea {...register('stats_text')} rows={3} placeholder="Label: value (one per line; cite sources in article)" className="w-full"/></section>
          <button type="button" onClick={()=>setPreview(!preview)} className="workspace-primary">{preview?'Hide preview':'Preview article'}</button>{preview&&<div className="workspace-surface space-y-5"><h2>{watch('title')}</h2><p>{summary}</p><ArticleContent content={body}/></div>}
          <div className="flex items-center gap-2 pt-2">
            <input
              type="checkbox"
              id="is_published"
              {...register('is_published')} disabled={!canPublish}
              className="accent-[#2997ff] w-4 h-4 cursor-pointer"
            />
            <label htmlFor="is_published" className="text-xs text-[#d2d2d7] cursor-pointer">
              Publish immediately on public website (publishing permission required)
            </label>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading || uploadingImage}
              className="w-full py-3 rounded-full text-xs font-semibold bg-[#2997ff] text-white hover:bg-[#0071e3] transition-all disabled:opacity-50"
            >
              {loading ? 'Saving Article...' : 'Save Article & Update Schema →'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  )
}

export default function BlogsAdmin() {
  const { user } = useAuthContext()
  const can = action => user?.is_owner || user?.permissions?.blogs?.[action]

  const [blogs, setBlogs] = useState([])
  const [loadError, setLoadError] = useState('')
  const [loading, setLoading] = useState(true)
  const [editingBlog, setEditingBlog] = useState(null)
  const [modalOpen, setModalOpen] = useState(false)

  useEffect(() => {
    loadBlogs()
  }, [])

  async function loadBlogs() {
    setLoadError('')
    setLoading(true)
    try {
      const res = await blogsApi.getAdminAll()
      setBlogs(res.data || [])
    } catch {
      setLoadError('Could not load articles from the database. Please retry.')
    } finally {
      setLoading(false)
    }
  }

  async function handleDelete(slug) {
    if (!window.confirm(`Delete article "${slug}"?`)) return
    try {
      await blogsApi.delete(slug)
      loadBlogs()
    } catch {
      alert('Failed to delete article.')
    }
  }

  return (
    <div className="p-6 lg:p-8 max-w-7xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="font-display text-2xl font-semibold text-[#f5f5f7] tracking-tight">
            Story &amp; publishing studio
          </h1>
          <p className="text-[#86868b] text-xs mt-0.5">
            Publish technical playbooks, AEO schemas, and student career articles.
          </p>
        </div>
        {can('create') && <button
          onClick={() => { setEditingBlog(null); setModalOpen(true) }}
          className="px-5 py-2.5 rounded-full text-xs font-semibold bg-white text-black hover:bg-[#f5f5f7] transition-all self-start sm:self-auto"
        >
          + Create article
        </button>}
      </div>

      {loadError && <p role="alert" className="text-red-300 mb-4">{loadError} <button onClick={loadBlogs} className="underline">Retry</button></p>}
      {!loading && !loadError && blogs.length === 0 && <p className="p-6 text-slate-300">No saved articles yet.</p>}
      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-8 h-8 border-2 border-[#2997ff]/30 border-t-[#2997ff] rounded-full animate-spin" />
        </div>
      ) : (
        <div className="rounded-2xl bg-[#161618] border border-white/8 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-white/8 bg-white/[0.02] text-[#86868b] text-xs uppercase tracking-wider">
                <th className="py-3 px-4">Article</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/8">
              {blogs.map((b) => (
                <tr key={b.slug} className="hover:bg-white/[0.02] transition-colors">
                  <td className="py-3.5 px-4">
                    <p className="font-medium text-white">{b.title}</p><span className="text-xs text-violet-300">{b.is_published ? 'Published' : 'Draft'}</span>{b.cover_image && <img src={b.cover_image} alt={b.cover_alt || b.title} className="mt-2 w-20 h-12 rounded-lg object-cover" />}
                    <p className="text-xs text-[#86868b] font-mono">/blog/{b.slug}</p>
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white/5 text-[#d2d2d7] border border-white/10">
                      {b.category}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 font-mono text-xs text-[#86868b] tabular-nums">
                    {formatDate(b.created_at)}
                  </td>
                  <td className="py-3.5 px-4 text-right space-x-2">
                    {can('edit') && <button
                      onClick={() => { setEditingBlog(b); setModalOpen(true) }}
                      className="px-3 py-1 rounded-full text-xs font-medium bg-white/5 hover:bg-white/10 text-white transition-colors"
                    >
                      Edit
                    </button>}
                    {can('delete') && <button
                      onClick={() => handleDelete(b.slug)}
                      className="px-3 py-1 rounded-full text-xs font-medium bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-colors"
                    >
                      Delete
                    </button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <AnimatePresence>
        {modalOpen && (
          <BlogModal
            blog={editingBlog}
            onClose={() => setModalOpen(false)}
            onSaved={loadBlogs}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
