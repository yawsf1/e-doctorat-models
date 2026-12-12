import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { api, clearAuth } from '../../api'

function CandidatLayout() {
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
    navigate('/login')
  }

  const linkClass = ({ isActive }) => 'nav-link' + (isActive ? ' active' : '')

  return (
    <div className="app-shell d-flex flex-column flex-lg-row">
      <aside className="sidebar p-3 p-lg-4 d-flex flex-column">
        <div className="d-flex align-items-center gap-3 mb-4 px-2">
          <div className="brand-icon">E-D</div>
          <div>
            <div className="fw-bold fs-5">e-Doctorat</div>
            <div className="text-muted small">Espace candidat</div>
          </div>
        </div>

        <nav className="nav nav-pills flex-column gap-1">
          <NavLink to="/candidat/profil" className={linkClass}><i className="bi bi-person me-2"></i>Informations personnelles</NavLink>
          <NavLink to="/candidat/parcours" className={linkClass}><i className="bi bi-mortarboard me-2"></i>Parcours</NavLink>
          <NavLink to="/candidat/postuler" className={linkClass}><i className="bi bi-send me-2"></i>Postuler</NavLink>
          <NavLink to="/candidat/notifications" className={linkClass}><i className="bi bi-bell me-2"></i>Notifications</NavLink>
        </nav>

        <div className="mt-auto pt-4 px-2">
          <div className="small text-muted mb-2">{user.email || user.username || 'Candidat'}</div>
          <button className="btn btn-outline-secondary btn-sm" onClick={logout}>
            <i className="bi bi-box-arrow-right me-1"></i>Déconnexion
          </button>
        </div>
      </aside>

      <main className="content-wrap p-3 p-lg-4">
        <div className="container-fluid" style={{ maxWidth: 1200 }}>
          <Outlet />
        </div>
      </main>
    </div>
  )
}

export default CandidatLayout
