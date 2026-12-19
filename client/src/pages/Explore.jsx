import { useEffect, useState } from 'react'
import { Search } from 'lucide-react'
import api from '../services/api'
import { OpportunityCard } from './Home'

export default function Explore({ onSave, savedIds, onApplicationStatus, applicationStatuses }) {
  const [opportunities, setOpportunities] = useState([])
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [location, setLocation] = useState('')
  const [sort, setSort] = useState('newest')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const timeout = setTimeout(async () => {
      setLoading(true)
      try {
        const params = { search, category, location, sort }
        const { data } = await api.get('/opportunities', { params })
        setOpportunities(data.opportunities)
        setError('')
      } catch {
        setError('Unable to load opportunities.')
      } finally {
        setLoading(false)
      }
    }, 250)
    return () => clearTimeout(timeout)
  }, [search, category, location, sort])

  return (
    <section className="section page-section">
      <div className="page-heading">
        <div><span>EXPLORE</span><h1>Find your opportunity</h1></div>
      </div>
      <div className="filter-bar">
        <label className="search-field"><Search size={18} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search title, organization or skill" /></label>
        <select value={category} onChange={(event) => setCategory(event.target.value)} aria-label="Category">
          {['All', 'Internship', 'Hackathon', 'Competition', 'Workshop'].map((item) => <option key={item}>{item}</option>)}
        </select>
        <input value={location} onChange={(event) => setLocation(event.target.value)} placeholder="Location" aria-label="Location" />
        <select value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Sort">
          <option value="newest">Newest</option>
          <option value="deadline">Closing soon</option>
          <option value="title">Title</option>
        </select>
      </div>
      {loading && <p className="status">Loading opportunities...</p>}
      {error && <div className="error-panel">{error}</div>}
      {!loading && !error && opportunities.length === 0 && <div className="empty-panel">No opportunities match your filters.</div>}
      <div className="opportunity-grid">
        {opportunities.map((item) => (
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
  )
}
