import { Fragment } from 'react'
const safe = url => { try { const u=new URL(url,window.location.origin);return ['https:','http:'].includes(u.protocol)?url:undefined } catch{return undefined} }
export const headingId = text => text.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')
export function articleHeadings(content=''){return content.split('\n').filter(l=>/^#{2,3} /.test(l)).map((l,i)=>({text:l.replace(/^#+ /,''),id:headingId(l.replace(/^#+ /,''))+'-'+i}))}
export default function ArticleContent({content=''}){
 const sections=[];let buffer=[],fenced=false
 for(const line of content.split('\n')){if(line.startsWith('```')){buffer.push(line);fenced=!fenced;if(!fenced){sections.push(buffer.join('\n'));buffer=[]}}else if(!line.trim()&&!fenced){if(buffer.length){sections.push(buffer.join('\n'));buffer=[]}}else buffer.push(line)}
 if(buffer.length)sections.push(buffer.join('\n'))
 let headingIndex=0
 return <>{sections.map((block,i)=>{
  const lines=block.split('\n')
  if(block.startsWith('```'))return <pre key={i} className="overflow-x-auto rounded-xl bg-dark-surface text-ink-on-dark p-5 text-sm"><code>{lines.slice(1,lines.at(-1)==='```'?-1:undefined).join('\n')}</code></pre>
  if(/^#{2,3} /.test(block)){const level=block.startsWith('###')?3:2;const text=block.replace(/^#+ /,'');const id=headingId(text)+'-'+headingIndex++;return level===2?<h2 id={id} key={i} className="type-h2 text-ink-primary scroll-mt-28">{text}</h2>:<h3 id={id} key={i} className="type-h3 text-ink-primary scroll-mt-28">{text}</h3>}
  if(block.startsWith('> '))return <aside key={i} className="border-l-4 border-brand-primary bg-brand-primary/5 p-5 rounded-r-xl">{block.replace(/^> /gm,'')}</aside>
  const image=block.match(/^!\[([^\]]*)\]\(([^)]+)\)(?:\n(.+))?$/)
  if(image&&safe(image[2]))return <figure key={i}><img src={safe(image[2])} alt={image[1]} loading="lazy" className="w-full rounded-xl"/>{image[3]&&<figcaption className="text-sm text-ink-muted mt-2">{image[3]}</figcaption>}</figure>
  if(lines.length>1&&lines[0].includes('|')&&/^\|?\s*:?-{3}/.test(lines[1])){const cells=line=>line.replace(/^\||\|$/g,'').split('|').map(s=>s.trim());return <div key={i} className="overflow-auto"><table className="w-full border-collapse text-sm"><thead><tr>{cells(lines[0]).map((c,j)=><th className="text-left border border-hairline p-3" key={j}>{c}</th>)}</tr></thead><tbody>{lines.slice(2).map((line,j)=><tr key={j}>{cells(line).map((c,k)=><td className="border border-hairline p-3" key={k}>{c}</td>)}</tr>)}</tbody></table></div>}
  if(block.startsWith('- '))return <ul key={i} className="list-disc pl-6 space-y-2">{lines.map((line,j)=><li key={j}>{line.replace(/^- /,'')}</li>)}</ul>
  return <p key={i} className="whitespace-pre-wrap leading-relaxed">{block}</p>
 })}</>
}
