import { useEffect, useState } from 'react'
import { ArrowRight, BriefcaseBusiness, CalendarDays, MapPin, Search, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import api from '../services/api'

export default function Home({ onSave, savedIds, onApplicationStatus, applicationStatuses }) {
  const [opportunities, setOpportunities] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/opportunities')
      .then(({ data }) => setOpportunities(data.opportunities))
      .catch(() => setError('Unable to load opportunities. Start the API server and try again.'))
      .finally(() => setLoading(false))
  }, [])

  const featured = opportunities.filter((item) => item.featured).slice(0, 3)

  return (
    <>
      <section className="hero-section">
        <div className="hero-copy">
          <div className="eyebrow"><Sparkles size={15} /> Opportunities for ambitious students</div>
          <h1>Discover your next <span>big opportunity.</span></h1>
          <p>Find internships, hackathons, competitions and workshops — all in one place, curated for your future.</p>
          <div className="hero-actions">
            <Link className="button primary" to="/explore">Explore opportunities <ArrowRight size={18} /></Link>
            <Link className="button secondary" to="/saved">View saved <HeartIcon /></Link>
          </div>
        </div>
        <div className="hero-visual" aria-hidden="true">
          <div className="orbit orbit-one"></div>
          <div className="orbit orbit-two"></div>
          <div className="hero-card card-a"><span><BriefcaseBusiness size={20} /></span><div><b>Internships</b><small>Build real experience</small></div></div>
          <div className="hero-card card-b"><span><CalendarDays size={20} /></span><div><b>Events</b><small>Never miss a deadline</small></div></div>
          <div className="hero-card card-c"><span><Search size={20} /></span><div><b>Discover</b><small>Find your perfect fit</small></div></div>
          <div className="center-mark"><CompassIcon /></div>
        </div>
      </section>

      <section className="section featured-section">
        <div className="section-heading">
          <div><span>FEATURED</span><h2>Opportunities picked for you</h2></div>
          <Link to="/explore">View all <ArrowRight size={16} /></Link>
        </div>
        {loading && <p className="status">Loading opportunities...</p>}
        {error && <div className="error-panel">{error}</div>}
        {!loading && !error && featured.length === 0 && (
          <div className="empty-panel">No featured opportunities yet. Visit the admin dashboard to add one.</div>
        )}
        <div className="opportunity-grid">
          {featured.map((item) => (
            <OpportunityCard
              key={item._id}
              item={item}
              saved={savedIds.includes(item._id)}
              status={applicationStatuses[item._id]}
              onSave={onSave}
              onApplicationStatus={onApplicationStatus}
            />
          ))}
        </div>
      </section>
    </>
  )
}

function HeartIcon() {
  return <span className="heart-icon">♡</span>
}

function CompassIcon() {
  return <span className="compass-glyph">◎</span>
}

export function OpportunityCard({ item, saved, status, onSave, onApplicationStatus }) {
  const deadline = new Date(item.deadline).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })
  return (
    <article className="opportunity-card">
      <div className="card-top">
        <span className={`category ${item.category.toLowerCase()}`}>{item.category}</span>
        {item.featured && <span className="featured-label"><Sparkles size={12} /> Featured</span>}
        <button className={`save-button ${saved ? 'saved' : ''}`} onClick={() => onSave(item)} aria-label={saved ? 'Remove saved opportunity' : 'Save opportunity'}>{saved ? '♥' : '♡'}</button>
      </div>
      <h3><Link to={`/opportunities/${item._id}`}>{item.title}</Link></h3>
      <p className="organization">{item.organization}</p>
      <div className="card-meta">
        <span><MapPin size={15} /> {item.location}</span>
        <span><CalendarDays size={15} /> {deadline}</span>
      </div>
      <div className="skill-row">{(item.skills || []).slice(0, 3).map((skill) => <span key={skill}>{skill}</span>)}</div>
      {status ? (
        <div className="application-status">Status: <b>{status}</b></div>
      ) : (
        <button className="text-button" onClick={() => onApplicationStatus(item, 'Interested')}>Mark interested <ArrowRight size={14} /></button>
      )}
    </article>
  )
}
