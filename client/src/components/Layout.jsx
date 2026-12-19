import { NavLink, Outlet } from 'react-router-dom'
import { Compass, Heart, LayoutDashboard, Search } from 'lucide-react'

export default function Layout() {
  return (
    <div className="app-shell">
      <header className="topbar">
        <NavLink className="brand" to="/" aria-label="OpportunityHub home">
          <span className="brand-mark"><Compass size={22} /></span>
          <span>Opportunity<span>Hub</span></span>
        </NavLink>
        <nav className="nav-links" aria-label="Main navigation">
          <NavLink to="/" end>Home</NavLink>
          <NavLink to="/explore"><Search size={16} /> Explore</NavLink>
          <NavLink to="/saved"><Heart size={16} /> Saved</NavLink>
          <NavLink to="/admin"><LayoutDashboard size={16} /> Admin</NavLink>
        </nav>
      </header>
      <main>
        <Outlet />
      </main>
      <footer>
        <div className="brand footer-brand"><span className="brand-mark"><Compass size={18} /></span><span>Opportunity<span>Hub</span></span></div>
        <p>Discover opportunities. Build your future.</p>
        <span>© 2026 OpportunityHub</span>
      </footer>
    </div>
  )
}
