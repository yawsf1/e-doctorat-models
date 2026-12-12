import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api'

function Register() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ nom: '', prenom: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [ok, setOk] = useState('')
  const [loading, setLoading] = useState(false)

  function handleChange(e) {
    const { name, value } = e.target
    setForm({ ...form, [name]: value })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setOk('')
    setLoading(true)
    try {
      await api('/api/auth/register', { method: 'POST', body: JSON.stringify(form) })
      setOk('Compte créé. Vous pouvez vous connecter.')
      setTimeout(() => navigate('/login'), 800)
    } catch (err) {
      setError(err.message || 'Impossible de créer le compte. Vérifiez les informations.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container min-vh-100 d-flex align-items-center justify-content-center py-4">
      <div className="col-12 col-md-8 col-lg-6">
        <div className="card shadow-sm">
          <div className="card-body p-4 p-md-5">
            <div className="d-flex align-items-center gap-3 mb-4">
              <div className="brand-icon">E-D</div>
              <div>
                <h1 className="h4 mb-0 fw-bold">e-Doctorat</h1>
                <div className="text-muted small">Inscription candidat</div>
              </div>
            </div>

            <h2 className="h3 fw-bold mb-1">Créer un compte</h2>
            <p className="text-muted mb-4">Renseignez vos informations pour accéder à la plateforme.</p>

            {error && <div className="alert alert-danger py-2">{error}</div>}
            {ok && <div className="alert alert-success py-2">{ok}</div>}

            <form onSubmit={handleSubmit}>
              <div className="row">
                <div className="col-md-6 mb-3">
                  <label className="form-label">Nom</label>
                  <input name="nom" className="form-control" value={form.nom} onChange={handleChange} />
                </div>
                <div className="col-md-6 mb-3">
                  <label className="form-label">Prénom</label>
                  <input name="prenom" className="form-control" value={form.prenom} onChange={handleChange} />
                </div>
              </div>
              <div className="mb-3">
                <label className="form-label">Email</label>
                <input name="email" type="email" className="form-control" value={form.email} onChange={handleChange} required />
              </div>
              <div className="mb-4">
                <label className="form-label">Mot de passe</label>
                <input name="password" type="password" className="form-control" value={form.password} onChange={handleChange} required />
              </div>
              <button className="btn btn-primary w-100" type="submit" disabled={loading}>
                {loading ? 'Création...' : 'Créer le compte'}
              </button>
            </form>

            <p className="mt-4 mb-0 text-muted">Déjà inscrit ? <Link to="/login">Se connecter</Link></p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Register
