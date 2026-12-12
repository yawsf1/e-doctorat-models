import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api, setAuth } from '../api'

function Login() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      setAuth({ username: email, password })
      const me = await api('/api/auth/me')
      localStorage.setItem('user', JSON.stringify(me))
      const roles = me.groupes || []
      if (roles.includes('ROLE_PROFESSEUR')) navigate('/professeur')
      else navigate('/candidat')
    } catch (err) {
      localStorage.removeItem('auth')
      setError(err.message || 'Email ou mot de passe incorrect.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container min-vh-100 d-flex align-items-center justify-content-center py-4">
      <div className="col-12 col-md-8 col-lg-5">
        <div className="card shadow-sm">
          <div className="card-body p-4 p-md-5">
            <div className="d-flex align-items-center gap-3 mb-4">
              <div className="brand-icon">E-D</div>
              <div>
                <h1 className="h4 mb-0 fw-bold">e-Doctorat</h1>
                <div className="text-muted small">Plateforme de suivi du doctorat</div>
              </div>
            </div>

            <h2 className="h3 fw-bold mb-1">Connexion</h2>
            <p className="text-muted mb-4">Accédez à votre espace candidat ou professeur.</p>

            {error && <div className="alert alert-danger py-2">{error}</div>}

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label">Email</label>
                <input type="email" className="form-control" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="exemple@email.com" required />
              </div>
              <div className="mb-3">
                <label className="form-label">Mot de passe</label>
                <input type="password" className="form-control" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Votre mot de passe" required />
              </div>
              <button className="btn btn-primary w-100" type="submit" disabled={loading}>
                {loading ? 'Connexion...' : 'Se connecter'}
              </button>
            </form>

            <hr className="my-4" />
            <p className="mb-2 text-muted">Candidat ? <Link to="/register">Créer un compte</Link></p>
            <p className="mb-0 text-muted small">
              Professeur : <a href="/oauth2/authorization/google">S’authentifier via OAuth2</a>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Login
