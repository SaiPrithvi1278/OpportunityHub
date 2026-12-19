import { useEffect, useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import api from '../services/api'

const emptyForm = {
  title: '', organization: '', category: 'Internship', location: 'Remote',
  description: '', eligibility: 'Open to students', skills: '',
  deadline: '', applicationLink: '', featured: false, status: 'Active'
}

export default function Admin() {
  const [secret, setSecret] = useState('')
  const [items, setItems] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [message, setMessage] = useState('')
  const [isError, setIsError] = useState(false)

  const notify = (text, error = false) => {
    setMessage(text)
    setIsError(error)
  }

  const load = async () => {
    const { data } = await api.get('/opportunities')
    setItems(data.opportunities)
  }

  useEffect(() => {
    api.get('/opportunities')
      .then(({ data }) => setItems(data.opportunities))
      .catch(() => notify('Unable to load opportunities', true))
  }, [])

  const adminConfig = () => ({
    headers: { 'x-admin-secret': secret }
  })

  const submit = async (event) => {
    event.preventDefault()
    notify('')
    const payload = {
      ...form,
      skills: form.skills.split(',').map((skill) => skill.trim()).filter(Boolean)
    }

    try {
      if (editingId) {
        await api.put(`/opportunities/${editingId}`, payload, adminConfig())
        notify('Opportunity updated.')
      } else {
        await api.post('/opportunities', payload, adminConfig())
        notify('Opportunity added.')
      }
      setForm(emptyForm)
      setEditingId(null)
      await load()
    } catch (error) {
      notify(error.response?.data?.message || 'Could not save opportunity.', true)
    }
  }

  const edit = (item) => {
    setEditingId(item._id)
    setForm({
      title: item.title,
      organization: item.organization,
      category: item.category,
      location: item.location,
      description: item.description,
      eligibility: item.eligibility,
      skills: (item.skills || []).join(', '),
      deadline: item.deadline ? item.deadline.slice(0, 10) : '',
      applicationLink: item.applicationLink,
      featured: item.featured,
      status: item.status
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const remove = async (item) => {
    if (!window.confirm(`Delete "${item.title}"?`)) return
    try {
      await api.delete(`/opportunities/${item._id}`, adminConfig())
      notify('Opportunity deleted.')
      await load()
    } catch (error) {
      notify(error.response?.data?.message || 'Could not delete opportunity.', true)
    }
  }

  const seed = async () => {
    try {
      const { data } = await api.post('/seed', {}, adminConfig())
      notify(data.message || `Added ${data.inserted} sample opportunities.`)
      await load()
    } catch (error) {
      notify(error.response?.data?.message || 'Could not seed data.', true)
    }
  }

  const setField = (name, value) => setForm((current) => ({ ...current, [name]: value }))

  return (
    <section className="section page-section admin-page">
      <div className="page-heading"><div><span>ADMIN DASHBOARD</span><h1>Manage opportunities</h1></div></div>
      {message && <div className={`notice ${isError ? 'error' : ''}`}>{message}</div>}
      <label className="secret-field">Admin secret
        <input type="password" value={secret} onChange={(event) => setSecret(event.target.value)} placeholder="Enter the server ADMIN_SECRET" />
      </label>

      <div className="admin-layout">
        <form className="admin-form" onSubmit={submit}>
          <h2>{editingId ? 'Edit opportunity' : 'Add opportunity'}</h2>
          <div className="form-grid">
            <label>Title<input required value={form.title} onChange={(event) => setField('title', event.target.value)} /></label>
            <label>Organization<input required value={form.organization} onChange={(event) => setField('organization', event.target.value)} /></label>
            <label>Category<select value={form.category} onChange={(event) => setField('category', event.target.value)}>{['Internship', 'Hackathon', 'Competition', 'Workshop'].map((item) => <option key={item}>{item}</option>)}</select></label>
            <label>Location<input value={form.location} onChange={(event) => setField('location', event.target.value)} /></label>
            <label className="full-field">Description<textarea required rows="4" value={form.description} onChange={(event) => setField('description', event.target.value)} /></label>
            <label className="full-field">Eligibility<input value={form.eligibility} onChange={(event) => setField('eligibility', event.target.value)} /></label>
            <label className="full-field">Skills <small>(comma separated)</small><input value={form.skills} onChange={(event) => setField('skills', event.target.value)} /></label>
            <label>Deadline<input required type="date" value={form.deadline} onChange={(event) => setField('deadline', event.target.value)} /></label>
            <label>Application link<input required type="url" value={form.applicationLink} onChange={(event) => setField('applicationLink', event.target.value)} /></label>
            <label>Status<select value={form.status} onChange={(event) => setField('status', event.target.value)}><option>Active</option><option>Closed</option></select></label>
            <label className="checkbox-field"><input type="checkbox" checked={form.featured} onChange={(event) => setField('featured', event.target.checked)} /> Featured opportunity</label>
          </div>
          <div className="form-actions">
            <button className="button primary" type="submit">{editingId ? 'Update opportunity' : <><Plus size={16} /> Add opportunity</>}</button>
            {editingId && <button className="button secondary" type="button" onClick={() => { setEditingId(null); setForm(emptyForm) }}>Cancel</button>}
          </div>
        </form>

        <aside className="admin-list">
          <div className="admin-list-head"><h2>Listings <span>{items.length}</span></h2><button type="button" onClick={seed}>Load samples</button></div>
          {items.length === 0 && <p className="status">No opportunities yet.</p>}
          {items.map((item) => (
            <div className="admin-row" key={item._id}>
              <div><b>{item.title}</b><span>{item.organization} · {item.category}</span></div>
              <div className="row-actions">
                <button onClick={() => edit(item)} aria-label={`Edit ${item.title}`}><Pencil size={16} /></button>
                <button onClick={() => remove(item)} aria-label={`Delete ${item.title}`}><Trash2 size={16} /></button>
              </div>
            </div>
          ))}
        </aside>
      </div>
    </section>
  )
}
