import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api'
import { OpportunityCard } from './Home'

export default function Saved({ userId, onSave, savedIds, onApplicationStatus, applicationStatuses }) {
  const [saved, setSaved] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    api.get(`/activities/${userId}`)
      .then(({ data }) => {
        if (!active) return
        setSaved((data.activity.savedOpportunities || []).filter(Boolean))
        setError('')
      })
      .catch(() => {
        if (!active) return
        setError('Unable to load saved opportunities. Please try again later.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [userId, savedIds])

  return (
    <section className="section page-section">
      <div className="page-heading"><div><span>YOUR COLLECTION</span><h1>Saved opportunities</h1></div></div>
      {loading ? <p className="status">Loading saved opportunities...</p> : error ? (
        <div className="error-panel">{error}</div>
      ) : saved.length === 0 ? (
        <div className="empty-panel"><h2>Nothing saved yet</h2><p>Explore opportunities and save the ones that interest you.</p><Link className="button primary" to="/explore">Explore opportunities</Link></div>
      ) : (
        <div className="opportunity-grid">
          {saved.map((item) => (
            <OpportunityCard key={item._id} item={item} saved status={applicationStatuses[item._id]} onSave={onSave} onApplicationStatus={onApplicationStatus} />
          ))}
        </div>
      )}
    </section>
  )
}
