import { useEffect, useState } from 'react'
import { ArrowLeft, CalendarDays, ExternalLink, MapPin } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import api from '../services/api'

export default function Details({ onSave, savedIds, onApplicationStatus, applicationStatuses }) {
  const { id } = useParams()
  const [result, setResult] = useState({ id: null, item: null, error: '' })

  useEffect(() => {
    let active = true
    api.get(`/opportunities/${id}`)
      .then(({ data }) => {
        if (active) setResult({ id, item: data.opportunity, error: '' })
      })
      .catch(() => {
        if (active) setResult({ id, item: null, error: 'Opportunity not found.' })
      })
    return () => { active = false }
  }, [id])

  const isLoading = result.id !== id
  const { item, error } = isLoading ? { item: null, error: '' } : result

  if (error) return <section className="section page-section"><div className="error-panel">{error}</div></section>
  if (!item) return <section className="section page-section"><p className="status">Loading opportunity...</p></section>

  const deadline = new Date(item.deadline).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' })
  const saved = savedIds.includes(item._id)
  const status = applicationStatuses[item._id]
  const safeApplicationLink = /^https?:\/\//i.test(item.applicationLink || '') ? item.applicationLink : '#'

  return (
    <section className="section details-page">
      <Link className="back-link" to="/explore"><ArrowLeft size={16} /> Back to explore</Link>
      <div className="details-layout">
        <article className="details-main">
          <div className="card-top"><span className={`category ${item.category.toLowerCase()}`}>{item.category}</span>{item.featured && <span className="featured-label">Featured</span>}</div>
          <h1>{item.title}</h1>
          <p className="details-org">{item.organization}</p>
          <div className="details-meta">
            <span><MapPin size={17} /> {item.location}</span>
            <span><CalendarDays size={17} /> Deadline: {deadline}</span>
          </div>
          <h2>About this opportunity</h2>
          <p>{item.description}</p>
          <h2>Eligibility</h2>
          <p>{item.eligibility}</p>
          <h2>Required skills</h2>
          <div className="skill-row">{(item.skills || []).map((skill) => <span key={skill}>{skill}</span>)}</div>
        </article>
        <aside className="details-sidebar">
          <div className="sidebar-label">Application deadline</div>
          <b>{deadline}</b>
          <a className="button primary full" href={safeApplicationLink} target="_blank" rel="noopener noreferrer">Apply on official site <ExternalLink size={16} /></a>
          <button className={`button secondary full ${saved ? 'is-saved' : ''}`} onClick={() => onSave(item)}>{saved ? '♥ Saved' : '♡ Save for later'}</button>
          <label className="status-select">Application status
            <select value={status || ''} onChange={(event) => onApplicationStatus(item, event.target.value)}>
              <option value="" disabled>Select status</option>
              {['Interested', 'Applied', 'Rejected'].map((value) => <option key={value} value={value}>{value}</option>)}
            </select>
          </label>
        </aside>
      </div>
    </section>
  )
}
