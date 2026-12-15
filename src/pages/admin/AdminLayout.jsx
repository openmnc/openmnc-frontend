import { useEffect, useState } from 'react'
import { Navigate, Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom'
import { LayoutDashboard, FileText, Layers3, Briefcase, Users, Inbox, Settings, Globe, LogOut, Menu, X, UserRound, ShieldCheck, Sun, Moon } from 'lucide-react'
import { useAuthContext } from '../../context/AuthContext.jsx'
import AdminBackdrop from '../../motion/AdminBackdrop.jsx'
const links=[
 {icon:LayoutDashboard,label:'Overview',to:'/admin/dashboard',module:'overview'},
 {icon:FileText,label:'Story studio',to:'/admin/blogs',module:'blogs'},
 {icon:Layers3,label:'Services',to:'/admin/services',module:'services'},
 {icon:Briefcase,label:'Jobs & internships',to:'/admin/careers',module:'jobs'},
 {icon:Users,label:'Candidates & HR',to:'/admin/applications',module:'candidates'},
 {icon:UserRound,label:'Employees & vault',to:'/admin/employees',module:'employees'},
 {icon:Inbox,label:'Leads & conversations',to:'/admin/contacts',module:'leads'},
 {icon:ShieldCheck,label:'Team, roles & alerts',to:'/admin/team',module:'team'},
 {icon:Settings,label:'Site copy & settings',to:'/admin/settings',module:'site_sections'},
 {icon:UserRound,label:'My profile & rewards',to:'/admin/profile',module:'self'},
]
export default function AdminLayout(){
 const {isAuthenticated,user,logout,loadingUser}=useAuthContext(); const navigate=useNavigate(),location=useLocation()
 const [mobile,setMobile]=useState(false),[theme,setTheme]=useState(localStorage.getItem('openmnc_admin_theme')||'dark')
 useEffect(()=>{
  let lastDialog=null; const previousOverflow=document.body.style.overflow
  const sync=()=>{const dialogs=document.querySelectorAll('[role="dialog"]');const dialog=dialogs[dialogs.length-1];document.body.style.overflow=dialog?'hidden':previousOverflow;if(dialog&&dialog!==lastDialog){lastDialog=dialog;dialog.querySelector('button,input,select,textarea')?.focus()}if(!dialog)lastDialog=null}
  const key=e=>{const dialogs=document.querySelectorAll('[role="dialog"]');const dialog=dialogs[dialogs.length-1];if(!dialog)return;if(e.key==='Escape'){dialog.querySelector('button[aria-label^="Close"]')?.click();return}if(e.key==='Tab'){const controls=[...dialog.querySelectorAll('button:not(:disabled),a[href],input:not(:disabled),textarea:not(:disabled),select:not(:disabled)')].filter(x=>x.getClientRects().length);const first=controls[0],last=controls[controls.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus()}}}
  const observer=new MutationObserver(sync);observer.observe(document.body,{childList:true,subtree:true});document.addEventListener('keydown',key);return()=>{observer.disconnect();document.removeEventListener('keydown',key);document.body.style.overflow=previousOverflow}
 },[])
 if(loadingUser)return <p className="p-8" role="status">Checking workspace access…</p>
 if(!isAuthenticated||!user)return <Navigate to="/admin/login" replace state={{from:location.pathname+location.search+location.hash}}/>
 const can=item=>user.is_owner||item.module==='self'||(item.module==='overview'?false:item.module==='team'?false:!!user.permissions?.[item.module]?.[item.module==='employees'?'view_basic':'view'])
 const visible=links.filter(can);const landing=user.is_owner?'/admin/dashboard':visible.find(l=>l.module==='candidates')?.to||visible.find(l=>l.module==='blogs')?.to||'/admin/profile';const requested=links.find(l=>l.to===location.pathname)
 if(requested&&!can(requested))return <Navigate to={landing} replace/>
 function exit(){logout();navigate('/admin/login')}
 return <div className={`premium-admin workspace-shell ${theme==='dark'?'dark':'admin-light'}`}>
 <header className="workspace-mobile"><button aria-label="Toggle navigation" onClick={()=>setMobile(!mobile)}><Menu/></button><strong>OpenMNC <small>Workspace</small></strong></header>
 {mobile&&<div className="workspace-backdrop" onClick={()=>setMobile(false)}/>}
 <aside className={`workspace-sidebar ${mobile?'open':''}`}><div className="workspace-brand"><img src="/logo.png" alt=""/><div><strong>OpenMNC</strong><small>System console</small></div><button className="lg:hidden" aria-label="Close navigation" onClick={()=>setMobile(false)}><X/></button></div><div className="workspace-account"><span className="workspace-avatar">{(user.name||user.email).slice(0,2).toUpperCase()}</span><div><strong>{user.name||'Workspace member'}</strong><small>{user.email}</small></div><span className="workspace-pill">{user.is_owner?'Owner':user.role}</span></div><nav aria-label="Admin navigation">{visible.map(({icon:Icon,...item})=><NavLink key={item.to} to={item.to} onClick={()=>setMobile(false)} className={({isActive})=>isActive?'active':''}><Icon size={18}/><span>{item.label}</span></NavLink>)}</nav><footer><button onClick={()=>{const next=theme==='dark'?'light':'dark';setTheme(next);localStorage.setItem('openmnc_admin_theme',next)}}>{theme==='dark'?<Sun size={18}/>:<Moon size={18}/>} {theme==='dark'?'Light appearance':'Dark appearance'}</button><a href="/" target="_blank" rel="noreferrer"><Globe size={18}/> Open website</a><button onClick={exit}><LogOut size={18}/> Sign out</button></footer></aside><main className="workspace-content" aria-label="Admin content"><AdminBackdrop variant="header" theme={theme==="dark"?"dark":"light"} /><Outlet/></main></div>
}
