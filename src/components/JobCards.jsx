import { Link } from 'react-router-dom'
import { jobFacts, jobPath, jobSectionFields, jobType } from '../utils/jobs.js'

const section = (title, content, key = title) => content ? <section className="job-reading-card" key={key}><h3>{title}</h3>{content}</section> : null
const list = values => Array.isArray(values) && values.length ? <ul>{values.map((value, index) => <li key={index}>{value}</li>)}</ul> : typeof values === 'string' && values.trim() ? <p>{values}</p> : null
const line = (label, value) => value ? <p><strong>{label}:</strong> {value}</p> : null

export function JobSummaryCard({ job, onApply, onCopy }) {
  const path = jobPath(job)
  return <article className="job-summary-card">
    <div className="job-summary-head"><span className="job-type-badge">{jobType(job)}</span><span>{job.department}</span><span>{job.location}</span><span>{job.work_mode}</span></div>
    <h2><Link to={path}>{job.title}</Link></h2>
    <p className="job-summary-text">{job.description}</p>
    <div className="job-summary-actions">
      <Link to={path} className="job-action job-action-primary">View Full Details</Link>
      <button type="button" onClick={() => onApply(job)} className="job-action">Apply Now</button>
      <button type="button" onClick={() => onCopy(job)} className="job-action">Copy Link</button>
    </div>
  </article>
}

export function JobFullDetails({ job, onApply, onCopy, copied }) {
  const pay = job.is_paid === false ? 'Unpaid' : (jobType(job) === 'internship' ? job.stipend_range : job.salary_range) || 'Not specified'
  const policy = <>
    {line('Compensation', pay)}{line('Payout cycle', job.payout_cycle)}
    {line('Bonus', job.bonus_eligible ? job.bonus_terms || 'Eligible' : null)}
    {line('Letter of recommendation', job.lor_eligible ? job.lor_terms || 'Eligible' : null)}
    {line('Full-time PPO opportunity', job.ppo_eligible ? job.ppo_terms || 'Eligible' : null)}
    {job.certificate && <p>Completion certificate</p>}{job.mentorship && <p>Mentorship & live projects</p>}
  </>
  return <div className="job-detail-layout">
    <article className="job-detail-main">
      <header className="job-detail-header">
        <span className="job-type-badge">{jobType(job)}</span>
        <h2>{job.title}</h2>
        <div className="job-summary-head"><span>{job.department}</span><span>{job.location}</span><span>{job.work_mode}</span></div>
      </header>
      {section('Role Overview', <p className="job-description">{job.description}</p>)}
      {jobSectionFields.map(([field, title]) => section(title, list(job[field]), field))}
      {section('Stipend/Bonus & LOR/PPO Policy', policy)}
      {section('Application & Terms', <>{line('Application instructions', job.application_instructions)}{line('Terms', job.terms)}</>)}
    </article>
    <aside className="job-detail-sidebar" aria-label="Application and quick facts">
      <div className="job-sidebar-card">
        <h3>Quick Facts</h3>
        <dl>{jobFacts(job).map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
        <div className="job-sidebar-actions"><button type="button" onClick={() => onApply(job)} className="job-action job-action-primary">Apply Now</button><button type="button" onClick={() => onCopy(job)} className="job-action">Copy Link</button></div>
        {copied && <p role="status" className="job-copy-status">{copied}</p>}
      </div>
    </aside>
    <div className="job-mobile-apply"><button type="button" onClick={() => onApply(job)} className="job-action job-action-primary">Apply Now</button><button type="button" onClick={() => onCopy(job)} className="job-action">Copy Link</button></div>
  </div>
}
