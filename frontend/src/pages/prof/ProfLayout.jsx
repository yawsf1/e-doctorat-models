import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { api, clearAuth } from '../../api'

function ProfLayout() {
  const navigate = useNavigate()
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user') || '{}'))

  useEffect(() => {
    api('/api/auth/me')
      .then((me) => { setUser(me); localStorage.setItem('user', JSON.stringify(me)) })
      .catch(() => { if (!localStorage.getItem('auth')) navigate('/login') })
  }, [navigate])

  function logout() {
    clearAuth()
    localStorage.removeItem('user')
    fetch('/api/auth/logout', { method: 'POST', credentials: 'include' }).finally(() => navigate('/login'))
  }

  const linkClass = ({ isActive }) => 'nav-link' + (isActive ? ' active' : '')

  return (
    <div className="app-shell d-flex flex-column flex-lg-row">
      <aside className="sidebar p-3 p-lg-4 d-flex flex-column">
        <div className="d-flex align-items-center gap-3 mb-4 px-2">
          <div className="brand-icon">E-D</div>
          <div>
            <div className="fw-bold fs-5">e-Doctorat</div>
            <div className="text-muted small">Espace professeur</div>
          </div>
        </div>

        <nav className="nav nav-pills flex-column gap-1">
          <NavLink to="/professeur/sujets" className={linkClass}><i className="bi bi-journal-text me-2"></i>Mes sujets</NavLink>
          <NavLink to="/professeur/candidats" className={linkClass}><i className="bi bi-people me-2"></i>Mes candidats</NavLink>
          <NavLink to="/professeur/commissions" className={linkClass}><i className="bi bi-clipboard-check me-2"></i>Commissions</NavLink>
          <NavLink to="/professeur/inscriptions" className={linkClass}><i className="bi bi-list-check me-2"></i>Inscriptions</NavLink>
        </nav>

        <div className="mt-auto pt-4 px-2">
          <div className="small text-muted mb-2">{user.email || user.username || 'Professeur'}</div>
          <button className="btn btn-outline-secondary btn-sm" onClick={logout}>
            <i className="bi bi-box-arrow-right me-1"></i>Déconnexion
          </button>
        </div>
      </aside>

      <main className="content-wrap p-3 p-lg-4">
        <div className="container-fluid" style={{ maxWidth: 1300 }}>
          <Outlet />
        </div>
      </main>
    </div>
  )
}

export default ProfLayout
