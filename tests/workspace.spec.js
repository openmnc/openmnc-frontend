import { test, expect } from '@playwright/test'
const employee={id:'507f1f77bcf86cd799439011',name:'Test Employee',email:'employee@example.com',role_title:'Software intern',department:'Engineering',engagement:'internship',status:'onboarding',start_date:'2026-12-01',tenure_days:5,phone:'+91 9000000000',work_mode:'Remote',work_timings:'10 AM–6 PM IST',working_days:'Mon–Fri',leave_balance:1,documents:[],history:[]}
const lead={id:'507f1f77bcf86cd799439012',name:'Test Founder',email:'lead@example.com',company_name:'Example business',service_interest:'Custom engineering',category_label:'Business inquiry',status:'New',lead_type:'b2b',submitted_at:'2026-12-06T10:00:00Z',message:'We need an engineering review.',budget_range:'INR 2–5 lakh',project_timeline:'Within one month'}
const candidate={id:'507f1f77bcf86cd799439013',candidate_name:'Test Candidate',candidate_email:'candidate@example.com',job_title:'Software intern',status:'Offer',applied_at:'2026-12-06T10:00:00Z',activity_log:[],resume_google_drive_url:'https://drive.google.com/example'}
async function setup(page,theme='dark',role='owner'){
 const permissions={jobs:{view:true,create:true,edit:true},candidates:{view:true,update_stage:true,log_activity:true,onboard:true},blogs:{view:true,create:true,edit:true,publish:true,allowed_categories:['all']},employees:{view_basic:true,edit:true},leads:{view:false},services:{view:false},site_sections:{view:false}}
 await page.addInitScript(({theme,role})=>{if(role!=='anonymous')localStorage.setItem('openmnc_admin_token','test-only');localStorage.setItem('openmnc_admin_theme',theme)},{theme,role})
 page.on('pageerror',e=>{throw e})
 await page.route(url=>url.pathname.startsWith('/api/'),async route=>{
  const path=new URL(route.request().url()).pathname
  let value=[]
  if(path==='/api/auth/me')value={email:role!=='hr'?'owner@example.com':'hr@example.com',name:'Workspace tester',role:role!=='hr'?'admin':'hr_operations',is_owner:role!=='hr',permissions}
  else if(path==='/api/employees')value=[employee]
  else if(path==='/api/employees/me')value=employee
  else if(path==='/api/contact')value=[lead]
  else if(path==='/api/careers/admin/applications')value=[candidate]
  else if(path==='/api/auth/team')value={members:[],invitations:[]}
  else if(path==='/api/admin/workspace/alerts')value={routes:[],vault_configured:true,delivery_webhook_configured:false}
  else if(path==='/api/settings')value={}
  else if(path==='/api/media/status')value={database:'connected',photo_storage:'configured'}
  else if(path.endsWith('/vault/reveal'))value={}
  else if(route.request().method()!=='GET')value={saved:true,status:'accepted',detail:'Accepted by mail provider; inbox delivery is not confirmed.'}
  await route.fulfill({json:value})
 })
}
for(const width of [375,768,1280])for(const theme of ['dark','light'])test(`workspace screens ${width}px ${theme}`,async({page})=>{
 await page.setViewportSize({width,height:1000});await setup(page,theme)
 for(const [path,label] of [['employees','Employees & confidential vault'],['contacts','Leads & conversations'],['applications','Candidates & HR'],['blogs','Story & publishing studio'],['team','Team & Roles'],['settings','System Preferences & Copy']]){
  await page.goto('/admin/'+path)
  await expect(page.locator('main[aria-label="Admin content"]')).toBeVisible()
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true)
  if(path==='employees'){
   await page.getByRole('button',{name:/Test Employee/}).click();await expect(page.getByRole('dialog',{name:'Employee details'})).toBeVisible()
   await page.getByRole('button',{name:'documents',exact:true}).click();await expect(page.getByText('Required · not uploaded')).toHaveCount(3)
   await page.screenshot({path:`test-results/employees-${width}-${theme}.png`})
   await page.getByRole('button',{name:'Close employee details'}).click()
  }
  if(path==='contacts'){
   await page.getByRole('button',{name:/Test Founder/}).click();await expect(page.getByRole('heading',{name:'Email conversation'})).toBeVisible()
   await page.screenshot({path:`test-results/leads-${width}-${theme}.png`})
  }
  if(path==='applications'){
   await page.getByRole('button',{name:/Test Candidate/}).click();await expect(page.getByRole('heading',{name:'HR daily activity log'})).toBeVisible();await expect(page.getByRole('button',{name:'Create onboarding profile'})).toBeVisible()
  }
 }
})
test('HR navigation denies leads and vault-owner controls',async({page})=>{
 await setup(page,'dark','hr');await page.goto('/admin/applications')
 await expect(page.getByRole('link',{name:'Leads & conversations'})).toHaveCount(0)
 await page.goto('/admin/contacts');await expect(page).toHaveURL(/\/admin\/applications$/)
 await page.goto('/admin/employees');await page.getByRole('button',{name:/Test Employee/}).click();await expect(page.getByRole('button',{name:'vault',exact:true})).toHaveCount(0)
})
test('light sidebar and publishing actions fit phone, tablet and desktop',async({page})=>{
 await setup(page,'light')
 await page.route('**/api/blogs/admin/all',route=>route.fulfill({json:[{slug:'sample-article',title:'Sample editorial article',category:'Engineering & Architecture',is_published:true,created_at:'2026-12-06T10:00:00Z'}]}))
 for(const width of [375,768,1280]){
  await page.setViewportSize({width,height:900});await page.goto('/admin/blogs')
  await expect(page.getByRole('heading',{name:'Sample editorial article'})).toBeVisible()
  await expect(page.getByRole('link',{name:'View Live'})).toHaveAttribute('href','/blog/sample-article')
  await expect(page.getByRole('button',{name:'Copy URL'})).toBeVisible()
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true)
  const sidebar=page.locator('.workspace-sidebar')
  expect(await sidebar.evaluate(el=>getComputedStyle(el).backgroundColor)).toBe('rgb(255, 255, 255)')
 }
})
test('candidate resume opens inline with a separate download action',async({page})=>{
 await setup(page,'light')
 await page.route('**/api/careers/admin/applications',route=>route.fulfill({json:[{...candidate,resume_file_url:'https://res.cloudinary.com/example/raw/upload/resume.pdf',resume_google_drive_url:null}]}))
 await page.route('**/api/careers/admin/applications/*/resume',route=>route.fulfill({status:200,contentType:'application/pdf',body:Buffer.from('%PDF-1.4\n%%EOF')}))
 for(const width of [375,768,1280]){
  await page.setViewportSize({width,height:900});await page.goto('/admin/applications')
  await page.getByRole('button',{name:/Test Candidate/}).click()
  await page.getByRole('button',{name:'Preview resume'}).click()
  await expect(page.getByRole('dialog',{name:'Resume preview'})).toBeVisible()
  await expect(page.getByTitle('Test Candidate resume')).toBeVisible()
  await expect(page.getByRole('button',{name:'Download a copy'})).toBeVisible()
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true)
 }
})
test('employee editor requires identity and employment fields',async({page})=>{
 await setup(page);await page.goto('/admin/employees');await page.getByRole('button',{name:'Add employee'}).click()
 await expect(page.getByRole('dialog',{name:'Employee profile editor'})).toBeVisible()
 await expect(page.getByLabel('Full name *')).toHaveAttribute('required','')
 await expect(page.getByLabel('Joining date *')).toHaveAttribute('required','')
 await expect(page.getByLabel('Internship conversion / full-time offer terms')).toBeVisible()
})

for(const theme of ['light','dark'])test(`login and story editor ${theme} contrast`,async({page})=>{
 await setup(page,theme,'anonymous');await page.goto('/admin/login')
 // Remain on the login screen without an authenticated session.
 await expect(page.getByLabel('Email Address',{exact:true})).toBeVisible()
 await page.getByLabel('Email Address',{exact:true}).fill('owner@example.com')
 await page.getByLabel('Password',{exact:true}).fill('verification-password')
 await page.getByRole('button',{name:'Show password'}).click();await expect(page.getByLabel('Password',{exact:true})).toHaveAttribute('type','text')
 const contrast=await page.getByLabel('Email Address',{exact:true}).evaluate(el=>{
  const s=getComputedStyle(el),rgb=x=>x.match(/[\d.]+/g).slice(0,3).map(Number),lum=c=>c.map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4}).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0)
  const [a,b]=[lum(rgb(s.color)),lum(rgb(s.backgroundColor))].sort((a,b)=>b-a);return(a+.05)/(b+.05)
 });expect(contrast).toBeGreaterThanOrEqual(4.5)
 await page.screenshot({path:`test-results/login-${theme}.png`})
 await page.evaluate(()=>localStorage.setItem('openmnc_admin_token','test-only'));await page.goto('/admin/blogs')
 await page.getByRole('button',{name:/Create article/}).click()
 await expect(page.getByText('Side content modules',{exact:true})).toBeVisible()
 await page.getByRole('button',{name:'+ Add question'}).click()
 await page.getByLabel('Question 1',{exact:true}).fill('What does this explain?')
 await page.getByLabel('Answer 1',{exact:true}).fill('The connected publishing workflow.')
 await page.getByRole('button',{name:'H2',exact:true}).click()
 await page.screenshot({path:`test-results/story-editor-${theme}.png`})
})
test('story form submits FAQ pairs and side modules',async({page})=>{
 await setup(page);await page.goto('/admin/blogs');await page.getByRole('button',{name:/Create article/}).click()
 await page.getByLabel('Article Title *',{exact:true}).fill('Connected publishing verification')
 await page.getByLabel('Answer-first summary / excerpt *',{exact:true}).fill('A concise answer-first summary of the verification article.')
 await page.getByLabel('Article body — headings, paragraphs and lists *',{exact:true}).fill('## Connected workflow\n\nSaved content from the admin editor.')
 await page.getByRole('button',{name:'+ Add question'}).click();await page.getByLabel('Question 1',{exact:true}).fill('How is this saved?');await page.getByLabel('Answer 1',{exact:true}).fill('Through the connected API.')
 const request=page.waitForRequest(r=>r.url().endsWith('/api/blogs')&&r.method()==='POST')
 await page.getByRole('button',{name:'Save Article & Update Schema'}).click()
 const data=(await request).postDataJSON();expect(data.slug).toBe('connected-publishing-verification');expect(data.faqs[0].question).toBe('How is this saved?');expect(data.key_takeaways_enabled).toBe(true);expect(data.is_published).toBe(false)
})
test('employee form submits structured employment details',async({page})=>{
 await setup(page);await page.goto('/admin/employees');await page.getByRole('button',{name:'Add employee'}).click()
 await page.getByLabel('Full name *').fill('Verification Employee');await page.getByLabel('Email / employee login *').fill('new@example.com');await page.getByLabel('Role title *').fill('Software intern');await page.getByLabel('Joining date *').fill('2026-12-01');await page.getByLabel('Internship conversion / full-time offer terms').fill('Review after three months')
 const request=page.waitForRequest(r=>r.url().endsWith('/api/employees')&&r.method()==='POST');await page.getByRole('button',{name:'Save employee profile'}).click()
 const data=(await request).postDataJSON();expect(data.status).toBe('onboarding');expect(data.conversion_terms).toBe('Review after three months');expect(data.email).toBe('new@example.com')
})
test('lead reply sends email body and shows honest acceptance status',async({page})=>{
 await setup(page);await page.goto('/admin/contacts');await page.getByRole('button',{name:/Test Founder/}).click()
 await page.getByLabel('Reply to lead@example.com',{exact:true}).fill('Thank you. We can review your requirements.')
 const request=page.waitForRequest(r=>r.url().includes('/messages')&&r.method()==='POST');await page.getByRole('button',{name:'Send email reply'}).click()
 expect((await request).postDataJSON().message).toContain('review your requirements')
 await expect(page.getByRole('dialog').getByRole('status')).toContainText('inbox delivery is not confirmed')
})

test('public job detail URL displays saved requirements and benefits',async({page})=>{
 await setup(page,'light','anonymous')
 const id='507f1f77bcf86cd799439014'
 await page.route(`**/api/careers/${id}`,r=>r.fulfill({json:{id,title:'Verification role',department:'Engineering',location:'Remote, India',type:'internship',description:'Build connected applications.',requirements:['React and Python'],responsibilities:['Deliver production features'],benefits:['Mentorship'],is_paid:true,stipend_range:'INR 5000 / month',lor_eligible:true,lor_terms:'Successful project review',posted_at:'2026-12-01T00:00:00Z'}}))
 await page.goto(`/careers/${id}`)
 await expect(page.getByRole('heading',{name:'Verification role',exact:true})).toBeVisible()
 await expect(page.getByText('React and Python',{exact:true})).toBeVisible()
 await expect(page.getByText('Successful project review',{exact:false})).toBeVisible()
 await expect(page.getByRole('button',{name:/Apply Now/})).toBeVisible()
})
