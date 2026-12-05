import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { careersApi } from '../../api/careers.js'

const input = 'w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-sm text-white'
const lines = value => String(value || '').split('\n').map(x => x.trim()).filter(Boolean)
const errorText = e => typeof e?.response?.data?.detail === 'string' ? e.response.data.detail : 'Could not save. Check the required fields and try again.'
function OpeningEditor({ job, onClose, onSaved }) {
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const { register, handleSubmit, watch } = useForm({ defaultValues: {
    title: '', department: '', location: '', type: 'internship', experience_level: 'Entry-Level',
    salary_range: '', stipend_range: '', working_days: '', work_timings: '', leave_policy: '',
    work_mode: 'Remote', internship_duration: '', openings: 1, is_paid: true, is_active: false,
    description: '', ...job,
    application_deadline: job?.application_deadline?.slice(0, 10) || '',
    responsibilities: (job?.responsibilities || []).join('\n'),
    requirements: (job?.requirements || []).join('\n'), benefits: (job?.benefits || []).join('\n'),
  } })
  const type = watch('type')
  async function save(data) {
    setSaving(true); setError('')
    try {
      const payload = { ...data, responsibilities: lines(data.responsibilities), requirements: lines(data.requirements), benefits: lines(data.benefits), application_deadline: data.application_deadline ? `${data.application_deadline}T23:59:59+05:30` : null }
      if (job) await careersApi.update(job.id, payload)
      else await careersApi.create(payload)
      onSaved(); onClose()
    } catch (e) { setError(errorText(e)) } finally { setSaving(false) }
  }
  const field = (name, label, props = {}) => <label className="block text-sm space-y-2" key={name}><span>{label}</span><input className={input} {...register(name, name === 'openings' ? { valueAsNumber: true } : {})} {...props} /></label>
  return <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex justify-end" role="dialog" aria-modal="true" aria-label="Opening editor">
    <section className="admin-editor w-full max-w-3xl overflow-y-auto p-6 sm:p-10 bg-[#141222] border-l border-violet-300/20">
      <div className="flex justify-between items-center mb-8"><div><p className="text-violet-300 text-xs uppercase tracking-widest mb-2">Jobs & internships</p><h2 className="text-2xl font-semibold">{job ? 'Edit opening' : 'Create opening'}</h2></div><button type="button" onClick={onClose} aria-label="Close editor">Close ✕</button></div>
      <form onSubmit={handleSubmit(save)} className="space-y-6">
        {error && <p role="alert" className="text-red-300">{error}</p>}
        {field('title', 'Role title *', { required: true, minLength: 3, maxLength: 150 })}
        <div className="grid sm:grid-cols-2 gap-4">
          {field('department', 'Department *', { required: true })}
          <label className="space-y-2 text-sm">Listing type<select className={input} {...register('type')}>{['internship','full-time','part-time','contract'].map(x => <option key={x}>{x}</option>)}</select></label>
          {field('location', 'Location *', { required: true })}
          <label className="space-y-2 text-sm">Work mode<select className={input} {...register('work_mode')}>{['Remote','Hybrid','Onsite'].map(x => <option key={x}>{x}</option>)}</select></label>
          {field('experience_level', 'Experience level')}{field('openings', 'Number of openings', { type: 'number', min: 1, required: true })}
          {field('application_deadline', 'Application deadline (India time)', { type: 'date' })}
          {type === 'internship' && field('internship_duration', 'Internship duration')}
        </div>
        <div className="rounded-2xl border border-violet-300/20 bg-violet-400/5 p-5 space-y-4">
          <h3 className="font-semibold">Compensation & schedule</h3>
          <label className="flex gap-3"><input type="checkbox" {...register('is_paid')} /> Paid opportunity</label>
          {watch('is_paid') && field(type === 'internship' ? 'stipend_range' : 'salary_range', type === 'internship' ? 'Stipend range and payout cycle *' : 'Salary range and payout cycle *', { required: true, placeholder: 'e.g. INR 5,000–10,000 / month' })}
          <div className="grid sm:grid-cols-2 gap-4">{field('working_days', 'Working days')}{field('work_timings', 'Work timings & timezone')}</div>
          {field('leave_policy', 'Leave policy')}
        </div>
        {['description','responsibilities','requirements','benefits'].map(name => <label key={name} className="block text-sm space-y-2"><span className="capitalize">{name}{name !== 'description' && ' (one per line)'}</span><textarea rows={name === 'description' ? 5 : 4} className={input} {...register(name)} required={name === 'description'} placeholder={name === 'benefits' ? 'Letter of recommendation — eligibility\nCompletion certificate\nMentorship\nPPO opportunity' : ''} /></label>)}
        <label className="flex gap-3 rounded-xl p-4 bg-white/5"><input type="checkbox" {...register('is_active')} /> Open for applications on the public careers portal</label>
        <button disabled={saving} className="w-full rounded-xl p-3 bg-violet-600 text-white font-semibold disabled:opacity-50">{saving ? 'Saving to database...' : watch('is_active') ? 'Save & publish opening' : 'Save closed opening'}</button>
      </form>
    </section>
  </div>
}
export default function CareersAdmin() {
  const [jobs,setJobs] = useState([]), [loading,setLoading] = useState(true), [error,setError] = useState(''), [editor,setEditor] = useState(undefined)
  async function load() { setLoading(true); setError(''); try { const r = await careersApi.getAllAdmin(); setJobs(r.data) } catch { setError('Could not load openings from the database. Please retry.') } finally { setLoading(false) } }
  useEffect(() => { load() }, [])
  async function remove(job) { if (!window.confirm(`Permanently delete ${job.title}? Existing applications will remain available to HR.`)) return; try { await careersApi.delete(job.id); await load() } catch { setError('Delete failed. Please retry.') } }
  return <main className="p-5 sm:p-8 max-w-7xl w-full">
    <header className="flex flex-wrap justify-between items-center gap-4 mb-8"><div><p className="text-violet-300 text-xs uppercase tracking-widest mb-2">Publishing studio</p><h1 className="text-3xl font-semibold">Jobs & internships</h1><p className="text-slate-400 mt-2 text-sm">Manage saved openings and their public availability.</p></div><button onClick={() => setEditor(null)} className="bg-violet-600 rounded-xl px-5 py-3 font-semibold">+ Create opening</button></header>
    {error && <div role="alert" className="p-4 border border-red-400/30 rounded-xl text-red-300 mb-5">{error} <button onClick={load} className="underline">Retry</button></div>}
    {loading ? <p role="status">Loading openings...</p> : jobs.length === 0 && !error ? <p className="p-10 rounded-2xl border border-white/10 text-center text-slate-300">No openings yet. Create your first job or internship.</p> : <div className="space-y-3">{jobs.map(job => <article key={job.id} className="rounded-2xl border border-violet-300/15 bg-white/5 p-5 flex flex-wrap gap-5 items-center"><div className="flex-1 min-w-48"><h2 className="font-semibold text-lg">{job.title}</h2><p className="text-sm text-slate-400 mt-1">{job.department} · {job.type} · {job.location}</p></div><span className={`text-xs rounded-full px-3 py-1 ${job.is_active ? 'bg-emerald-500/15 text-emerald-300' : 'bg-slate-500/15 text-slate-300'}`}>{!job.is_active ? 'Closed' : job.application_deadline && new Date(job.application_deadline) < new Date() ? 'Expired' : 'Published'}</span><p className="text-sm text-violet-200">{job.is_paid === false ? 'Unpaid' : (job.type === 'internship' ? job.stipend_range : job.salary_range) || 'Pay not specified'}</p><button onClick={() => setEditor(job)} className="rounded-lg border border-white/15 px-3 py-2">Edit</button><button onClick={() => remove(job)} className="text-red-300 text-sm">Delete</button></article>)}</div>}
    {editor !== undefined && <OpeningEditor job={editor} onClose={() => setEditor(undefined)} onSaved={load} />}
  </main>
}
