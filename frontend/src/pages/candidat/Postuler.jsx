import { useEffect, useState } from 'react'
import { api } from '../../api'

function Postuler() {
  const [sujets, setSujets] = useState([])
  const [postulations, setPostulations] = useState([])
  const [selectedSujetId, setSelectedSujetId] = useState('')
  const [pathFile, setPathFile] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  async function load() {
    try {
      const [s, p] = await Promise.all([api('/api/candidat/sujets'), api('/api/candidat/postulations')])
      setSujets(s); setPostulations(p)
    } catch (e) { setError(e.message || 'Impossible de charger les sujets.') }
  }

  useEffect(() => { load() }, [])

  async function handleSubmit(e) {
    e.preventDefault(); setError(''); setMessage('')
    try {
      await api('/api/candidat/postulations', { method: 'POST', body: JSON.stringify({ sujetId: Number(selectedSujetId), pathFile }) })
      setMessage('Candidature envoyée.'); setSelectedSujetId(''); setPathFile(''); load()
    } catch (e) { setError(e.message || 'Impossible de postuler (max 3 sujets).') }
  }

  async function remove(id) {
    setError('')
    try { await api(`/api/candidat/postulations/${id}`, { method: 'DELETE' }); load() }
    catch (e) { setError(e.message || 'Suppression impossible.') }
  }

  return (
    <div>
      <div className="page-header">
        <h2>Postuler</h2>
        <p className="text-muted mb-0">Choisissez jusqu&apos;à 3 sujets et joignez éventuellement un projet de recherche.</p>
      </div>

      <div className="card mb-4">
        <div className="card-header">Nouvelle candidature</div>
        <div className="card-body">
          {error && <div className="alert alert-danger">{error}</div>}
          {message && <div className="alert alert-success">{message}</div>}
          <form onSubmit={handleSubmit}>
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label">Sujet</label>
                <select className="form-select" value={selectedSujetId} onChange={(e) => setSelectedSujetId(e.target.value)} required>
                  <option value="">-- Choisir un sujet --</option>
                  {sujets.map((s) => <option key={s.id} value={s.id}>{s.titre}</option>)}
                </select>
              </div>
              <div className="col-md-6">
                <label className="form-label">Projet de recherche (lien/fichier, optionnel)</label>
                <input className="form-control" value={pathFile} onChange={(e) => setPathFile(e.target.value)} placeholder="Nom du fichier ou référence" />
              </div>
            </div>
            <button className="btn btn-primary mt-3" type="submit" disabled={postulations.length >= 3}>
              {postulations.length >= 3 ? 'Limite de 3 sujets atteinte' : 'Postuler'}
            </button>
          </form>
        </div>
      </div>

      <div className="card mb-4">
        <div className="card-header">Sujets disponibles</div>
        <div className="card-body">
          {sujets.length === 0 ? <div className="text-muted">Aucun sujet publié pour le moment.</div> : (
            <div className="row g-3">
              {sujets.map((s) => (
                <div className="col-md-6" key={s.id}>
                  <div className="border rounded-3 p-3 h-100 bg-white">
                    <div className="d-flex justify-content-between gap-2">
                      <h6 className="mb-1 fw-semibold">{s.titre}</h6>
                      <span className="badge text-bg-light border">#{s.id}</span>
                    </div>
                    <p className="text-muted mb-0 small">{s.description}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="card">
        <div className="card-header">Mes postulations ({postulations.length}/3)</div>
        <div className="card-body">
          {postulations.length === 0 ? <div className="text-muted">Aucune postulation.</div> : (
            <div className="table-responsive">
              <table className="table align-middle">
                <thead><tr><th>Sujet</th><th>Projet</th><th>Statut</th><th></th></tr></thead>
                <tbody>
                  {postulations.map((p) => (
                    <tr key={p.id}>
                      <td>{p.sujetTitre || `Sujet #${p.sujetId}`}</td>
                      <td>{p.pathFile || '-'}</td>
                      <td><span className={`badge ${p.valider ? 'text-bg-success' : 'text-bg-warning'}`}>{p.valider ? 'Validée' : 'En attente'}</span></td>
                      <td className="text-end"><button className="btn btn-outline-danger btn-sm" onClick={() => remove(p.id)}>Retirer</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Postuler
