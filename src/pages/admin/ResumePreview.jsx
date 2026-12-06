import { useEffect, useState } from 'react'
import { Download, FileText, X } from 'lucide-react'
import api from '../../api/client.js'

export default function ResumePreview({ candidate, onClose }) {
  const [preview, setPreview] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [downloading, setDownloading] = useState(false)
  const uploaded = Boolean(candidate.resume_file_url)
  const path = `/careers/admin/applications/${candidate.id}/resume`
  const driveUrl = candidate.resume_google_drive_url || ''
  const driveId = driveUrl.match(/drive\.google\.com\/(?:file\/d\/|open\?id=)([a-zA-Z0-9_-]+)/)?.[1]
  const inlineType = /\.(pdf|png|jpe?g|webp)(?:[?#]|$)/i.test(candidate.resume_file_url || '')

  useEffect(() => {
    if (!uploaded || !inlineType) return
    const controller = new AbortController()
    let objectUrl = ''
    setLoading(true)
    api.get(path, { responseType: 'blob', signal: controller.signal }).then(response => {
      objectUrl = URL.createObjectURL(response.data)
      setPreview(objectUrl)
    }).catch(e => {
      if (e.code !== 'ERR_CANCELED') setError('The resume could not be previewed. Cloudinary may be blocking PDF delivery; check its Security settings and try again.')
    }).finally(() => setLoading(false))
    return () => { controller.abort(); if (objectUrl) URL.revokeObjectURL(objectUrl) }
  }, [candidate.id, uploaded, inlineType, path])

  async function download() {
    if (!uploaded) return
    setDownloading(true); setError('')
    try {
      const response = await api.get(`${path}?download=true`, { responseType: 'blob' })
      const url = URL.createObjectURL(response.data)
      const link = document.createElement('a')
      link.href = url
      link.download = `resume-${candidate.candidate_name.replace(/[^a-z0-9-]/gi, '-')}.${candidate.resume_file_url.split('.').pop().split('?')[0]}`
      document.body.appendChild(link); link.click(); link.remove()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
    } catch {
      setError('Download failed. Check the Cloudinary PDF delivery setting and retry.')
    } finally { setDownloading(false) }
  }

  return <div className="candidate-preview-overlay" role="dialog" aria-modal="true" aria-label="Resume preview">
    <div className="candidate-preview-panel">
      <header className="candidate-preview-header"><div><span className="workspace-eyebrow">Candidate document</span><h2>{candidate.candidate_name} · Resume</h2><p>{candidate.job_title}</p></div><button aria-label="Close resume preview" onClick={onClose}><X size={20}/></button></header>
      {error && <p className="workspace-error" role="alert">{error}</p>}
      <div className="candidate-preview-body">
        {loading && <p role="status" className="workspace-muted">Loading resume preview…</p>}
        {preview && (candidate.resume_file_url.toLowerCase().includes('.pdf') ? <iframe title={`${candidate.candidate_name} resume`} src={preview}/> : <img src={preview} alt={`${candidate.candidate_name} resume`}/>)}
        {!loading && !preview && uploaded && !inlineType && <div className="candidate-preview-empty"><FileText size={36}/><h3>Preview unavailable for this file type</h3><p>Word documents can be downloaded and opened in your document viewer.</p></div>}
        {!uploaded && driveId && <iframe title={`${candidate.candidate_name} Google Drive resume`} src={`https://drive.google.com/file/d/${driveId}/preview`}/>}
        {!uploaded && !driveId && <div className="candidate-preview-empty"><FileText size={36}/><h3>External resume</h3><p>Open the candidate’s document in a new tab.</p></div>}
      </div>
      <footer className="candidate-preview-actions">
        {uploaded ? <button className="workspace-primary" onClick={download} disabled={downloading}><Download size={16}/>{downloading ? 'Preparing…' : 'Download a copy'}</button> : <a className="workspace-primary" href={driveUrl} target="_blank" rel="noreferrer">Open in Google Drive</a>}
        <button onClick={onClose}>Close preview</button>
      </footer>
    </div>
  </div>
}
