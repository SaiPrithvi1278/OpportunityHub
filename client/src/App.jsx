import { useEffect, useState } from 'react'
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom'
import './App.css'
import Layout from './components/Layout'
import Home from './pages/Home'
import Explore from './pages/Explore'
import Details from './pages/Details'
import Saved from './pages/Saved'
import Admin from './pages/Admin'
import api from './services/api'

function generateUserId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `user-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

function NotFound() {
  return (
    <section className="section page-section">
      <div className="empty-panel">
        <h2>Page not found</h2>
        <p>The page you are looking for does not exist.</p>
        <Link className="button primary" to="/">Back to home</Link>
      </div>
    </section>
  )
}

function App() {
  const [userId] = useState(() => {
    const saved = localStorage.getItem('opportunityhub_user_id')
    if (saved) return saved
    const generated = generateUserId()
    localStorage.setItem('opportunityhub_user_id', generated)
    return generated
  })
  const [savedIds, setSavedIds] = useState([])
  const [applicationStatuses, setApplicationStatuses] = useState({})

  useEffect(() => {
    api.get(`/activities/${userId}`)
      .then(({ data }) => {
        const activity = data.activity
        setSavedIds((activity.savedOpportunities || []).map((item) => item._id || item))
        setApplicationStatuses(Object.fromEntries(
          (activity.applications || [])
            .filter((item) => item.opportunityId)
            .map((item) => [item.opportunityId._id || item.opportunityId, item.status])
        ))
      })
      .catch(() => {})
  }, [userId])

  const onSave = async (item) => {
    try {
      const { data } = await api.post(`/activities/${userId}/save`, { opportunityId: item._id })
      setSavedIds(data.savedOpportunities.map((saved) => saved._id || saved))
    } catch (error) {
      console.error('Could not update saved opportunities', error)
    }
  }

  const onApplicationStatus = async (item, status) => {
    try {
      await api.put(`/activities/${userId}/application`, { opportunityId: item._id, status })
      setApplicationStatuses((current) => ({ ...current, [item._id]: status }))
    } catch (error) {
      console.error('Could not update application status', error)
    }
  }

  const sharedProps = { onSave, savedIds, onApplicationStatus, applicationStatuses }
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home {...sharedProps} />} />
          <Route path="/explore" element={<Explore {...sharedProps} />} />
          <Route path="/saved" element={<Saved userId={userId} {...sharedProps} />} />
          <Route path="/opportunities/:id" element={<Details {...sharedProps} />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
