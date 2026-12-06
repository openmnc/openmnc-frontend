import { useAuthContext } from '../../context/AuthContext.jsx'
﻿import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { careersApi } from '../../api/careers.js'
import { jobPath, jobType } from '../../utils/jobs.js'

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
    description: '', slug:'', listing_status:'Open', salary_min:'', salary_max:'', currency:'INR', payout_cycle:'Monthly', lor_eligible:false,lor_terms:'',ppo_eligible:false,ppo_terms:'',certificate:false,mentorship:false,bonus_eligible:false,bonus_terms:'',application_instructions:'',terms:'', ...job,
    tech_stack:(job?.tech_stack||[]).join(', '), unpaid_benefits:(job?.unpaid_benefits||[]).join('\n'), selection_process:(job?.selection_process||[]).join('\n'),
    application_deadline: job?.application_deadline?.slice(0, 10) || '',
    responsibilities: (job?.responsibilities || []).join('\n'),
    requirements: (job?.requirements || []).join('\n'), benefits: (job?.benefits || []).join('\n'),
  } })
  const type = watch('type')
  async function save(data) {
    setSaving(true); setError('')
    try {
      const payload = { ...data, responsibilities: lines(data.responsibilities), requirements: lines(data.requirements), benefits: lines(data.benefits), salary_min:data.salary_min===''?null:Number(data.salary_min), salary_max:data.salary_max===''?null:Number(data.salary_max), tech_stack:data.tech_stack.split(',').map(x=>x.trim()).filter(Boolean), unpaid_benefits:lines(data.unpaid_benefits), selection_process:lines(data.selection_process), application_deadline: data.application_deadline ? `${data.application_deadline}T23:59:59+05:30` : null }
      if(payload.salary_min != null && payload.salary_max != null && payload.is_paid) {
        const formatted=`${payload.currency} ${payload.salary_min.toLocaleString()} – ${payload.salary_max.toLocaleString()} / ${payload.payout_cycle.toLowerCase()}`
        if(payload.type==='internship')payload.stipend_range=formatted;else payload.salary_range=formatted
      }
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
          {field('slug','URL slug (auto-created if blank)')}
          <label className="workspace-field"><span>Listing state</span><select {...register('listing_status')}>{['Open','Paused','Closed'].map(x=><option key={x}>{x}</option>)}</select></label>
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
          <div className="workspace-form-grid">{field('salary_min','Minimum pay',{type:'number',min:0,step:'0.01'})}{field('salary_max','Maximum pay',{type:'number',min:0,step:'0.01'})}{field('currency','Currency code')}<label className="workspace-field"><span>Payout cycle</span><select {...register('payout_cycle')}>{['Monthly','Annual','Milestone'].map(x=><option key={x}>{x}</option>)}</select></label></div>
        </div>
        <section className="workspace-surface"><h3>{type==='internship'?'Internship benefits & conversion':'Benefits & progression'}</h3><div className="workspace-form-grid">{[['lor_eligible','Letter of recommendation'],['ppo_eligible','Full-time PPO opportunity'],['certificate','Completion certificate'],['mentorship','Mentorship & live projects'],['bonus_eligible','Bonus / gift eligibility']].map(([key,label])=><label key={key} className="flex gap-3 items-center"><input type="checkbox" {...register(key)}/>{label}</label>)}</div>{watch('lor_eligible')&&field('lor_terms','Recommendation eligibility')}{watch('ppo_eligible')&&field('ppo_terms','PPO criteria & conversion process')}{watch('bonus_eligible')&&field('bonus_terms','Bonus amount, eligibility & claim terms')}{!watch('is_paid')&&<label className="workspace-field"><span>Unpaid benefits & terms (one per line)</span><textarea {...register('unpaid_benefits')} required rows={3}/></label>}</section>
        {field('tech_stack','Technology / skill tags (comma separated)')}
        {['description','responsibilities','requirements','benefits'].map(name => <label key={name} className="block text-sm space-y-2"><span className="capitalize">{name}{name !== 'description' && ' (one per line)'}</span><textarea rows={name === 'description' ? 5 : 4} className={input} {...register(name)} required={name === 'description'} placeholder={name === 'benefits' ? 'Letter of recommendation — eligibility\nCompletion certificate\nMentorship\nPPO opportunity' : ''} /></label>)}
        <label className="workspace-field"><span>Selection stages (one per line)</span><textarea {...register('selection_process')} rows={3}/></label>
        {field('application_instructions','Application instructions')}
        <label className="workspace-field"><span>Additional clauses & terms</span><textarea {...register('terms')} rows={3}/></label>
        <label className="flex gap-3 rounded-xl p-4 bg-white/5"><input type="checkbox" {...register('is_active')} /> Open for applications on the public careers portal</label>
        <button disabled={saving} className="w-full rounded-xl p-3 bg-violet-600 text-white font-semibold disabled:opacity-50">{saving ? 'Saving to database...' : watch('is_active') ? 'Save & publish opening' : 'Save closed opening'}</button>
      </form>
    </section>
  </div>
}
export default function CareersAdmin() {
  const { user } = useAuthContext()
  const can = action => user?.is_owner || user?.permissions?.jobs?.[action]

  const [search,setSearch]=useState(''),[status,setStatus]=useState('all')
  const [jobs,setJobs] = useState([]), [loading,setLoading] = useState(true), [error,setError] = useState(''), [editor,setEditor] = useState(undefined)
  async function load() { setLoading(true); setError(''); try { const r = await careersApi.getAllAdmin(); setJobs(r.data) } catch { setError('Could not load openings from the database. Please retry.') } finally { setLoading(false) } }
  useEffect(() => { load() }, [])
  async function remove(job) { if (!window.confirm(`Permanently delete ${job.title}? Existing applications will remain available to HR.`)) return; try { await careersApi.delete(job.id); await load() } catch { setError('Delete failed. Please retry.') } }
  return <main className="p-5 sm:p-8 max-w-7xl w-full">
    <header className="flex flex-wrap justify-between items-center gap-4 mb-8"><div><p className="text-violet-300 text-xs uppercase tracking-widest mb-2">Publishing studio</p><h1 className="text-3xl font-semibold">Jobs & internships</h1><p className="text-slate-400 mt-2 text-sm">Manage saved openings and their public availability.</p></div>{can('create') && <button onClick={() => setEditor(null)} className="bg-violet-600 rounded-xl px-5 py-3 font-semibold">+ Create opening</button>}</header>
    {error && <div role="alert" className="p-4 border border-red-400/30 rounded-xl text-red-300 mb-5">{error} <button onClick={load} className="underline">Retry</button></div>}
    <div className="workspace-toolbar"><input aria-label="Search openings" placeholder="Search role, department or location" value={search} onChange={e=>setSearch(e.target.value)}/><select aria-label="Opening status" value={status} onChange={e=>setStatus(e.target.value)}><option value="all">All openings</option><option value="published">Published</option><option value="closed">Closed</option></select></div>
    {loading ? <p role="status">Loading openings...</p> : jobs.length === 0 && !error ? <p className="p-10 rounded-2xl border border-white/10 text-center text-slate-300">No openings yet. Create your first job or internship.</p> : <div className="admin-record-grid">{jobs.filter(job=>(status==='all'||(status==='published')===!!job.is_active)&&`${job.title} ${job.department} ${job.location}`.toLowerCase().includes(search.toLowerCase())).map(job => <article key={job.id} className="admin-record-card"><div className="admin-record-main"><div className="admin-record-copy"><div className="admin-record-meta"><span className="workspace-pill">{job.is_active ? 'Published' : 'Closed'}</span><span className="workspace-pill">{jobType(job).replace(/\b\w/g,c=>c.toUpperCase())}</span><span>{job.department} · {job.location}</span></div><h2>{job.title}</h2><p>{job.is_paid === false ? 'Unpaid' : (jobType(job) === 'internship' ? job.stipend_range : job.salary_range) || 'Pay not specified'}</p><p className="admin-record-url">{jobPath(job)}</p></div></div><div className="admin-record-actions"><a href={jobPath(job)} target="_blank" rel="noreferrer">View Live</a><button onClick={()=>navigator.clipboard.writeText(`${window.location.origin}${jobPath(job)}`)}>Copy URL</button>{can('edit') && <button onClick={() => setEditor(job)}>Edit</button>}{can('delete') && <button onClick={() => remove(job)} className="danger">Delete</button>}</div></article>)}</div>}
    {editor !== undefined && <OpeningEditor job={editor} onClose={() => setEditor(undefined)} onSaved={load} />}
  </main>
}
