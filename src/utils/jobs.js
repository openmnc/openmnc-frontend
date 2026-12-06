export function jobType(job) {
  const declared = String(job.type || '').trim().toLowerCase()
  const internship = declared === 'internship' || (/intern(ship)?\b/i.test(job.title || '') && declared === 'full-time') || (job.internship_duration && declared === 'full-time')
  return internship ? 'internship' : declared || 'full-time'
}

export function jobPath(job) {
  const id = String(job.id || job._id || '')
  const slug = String(job.slug || '').trim().toLowerCase().replace(/[^a-z0-9-]/g, '-')
  return `/careers/${slug && id ? `${slug}--${id}` : id || slug}`
}

export function jobFacts(job) {
  return [
    ['Department', job.department], ['Location', job.location], ['Work mode', job.work_mode],
    ['Job type', jobType(job).replace(/\b\w/g, c => c.toUpperCase())],
    ['Experience level', job.experience_level], ['Working days', job.working_days],
    ['Hours', job.work_timings], ['Leave', job.leave_policy],
    ['Duration', job.internship_duration], ['Openings', job.openings],
    ['Application deadline', job.application_deadline && new Date(job.application_deadline).toLocaleDateString()],
  ].filter(([, value]) => value !== undefined && value !== null && value !== '')
}

export const jobSectionFields = [
  ['responsibilities', 'Responsibilities'], ['requirements', 'Requirements'],
  ['benefits', 'Benefits & Perks'], ['unpaid_benefits', 'Unpaid Benefits & Terms'], ['stipend_benefits', 'Stipend Benefits'],
  ['selection_process', 'Selection Process'], ['tech_stack', 'Tech Stack'],
]
