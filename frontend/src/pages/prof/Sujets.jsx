import { useEffect, useState } from 'react'
import { api, download } from '../../api'

const empty = { titre: '', description: '', publier: true, formationDoctoraleId: '', coDirecteurId: '' }

function Sujets() {
  const [sujets, setSujets] = useState([])
  const [form, setForm] = useState(empty)
  const [editingId, setEditingId] = useState(null)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  async function load() {
    try { setSujets(await api('/api/professeur/sujets')) }
    catch (e) { setError(e.message || 'Impossible de charger les sujets. Vérifiez votre connexion professeur.') }
  }
  useEffect(() => { load() }, [])

  function handleChange(e) {
    const { name, value, type, checked } = e.target
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value })
  }
  function startEdit(s) {
    setEditingId(s.id)
    setForm({ titre: s.titre || '', description: s.description || '', publier: !!s.publier, formationDoctoraleId: s.formationDoctoraleId || '', coDirecteurId: s.coDirecteurId || '' })
  }
  function cancel() { setEditingId(null); setForm(empty) }

  async function handleSubmit(e) {
    e.preventDefault(); setError(''); setMessage('')
    const payload = { ...form, formationDoctoraleId: form.formationDoctoraleId ? Number(form.formationDoctoraleId) : null, coDirecteurId: form.coDirecteurId ? Number(form.coDirecteurId) : null }
    try {
      if (editingId) { await api(`/api/professeur/sujets/${editingId}`, { method: 'PUT', body: JSON.stringify(payload) }); setMessage('Sujet modifié.') }
      else { await api('/api/professeur/sujets', { method: 'POST', body: JSON.stringify(payload) }); setMessage('Sujet proposé.') }
      cancel(); load()
    } catch (e) { setError(e.message || 'Enregistrement impossible.') }
  }

  async function handlePv(id) {
    try { await download(`/api/professeur/sujets/${id}/pv`, `pv-sujet-${id}.csv`) }
    catch (e) { setError(e.message || 'Téléchargement du PV impossible.') }
  }

  return (
    <div>
      <div className="page-header">
        <h2>Mes sujets</h2>
        <p className="text-muted mb-0">Proposez des sujets de thèse et mettez-les à jour.</p>
      </div>

      <div className="card mb-4">
        <div className="card-header">{editingId ? `Modifier le sujet #${editingId}` : 'Proposer un sujet'}</div>
        <div className="card-body">
          {error && <div className="alert alert-danger">{error}</div>}
          {message && <div className="alert alert-success">{message}</div>}
          <form onSubmit={handleSubmit}>
            <div className="row g-3">
              <div className="col-md-6"><label className="form-label">Titre</label><input name="titre" className="form-control" value={form.titre} onChange={handleChange} required /></div>
              <div className="col-md-3"><label className="form-label">Formation doctorale (ID)</label><input name="formationDoctoraleId" className="form-control" value={form.formationDoctoraleId} onChange={handleChange} /></div>
              <div className="col-md-3"><label className="form-label">Co-directeur (ID)</label><input name="coDirecteurId" className="form-control" value={form.coDirecteurId} onChange={handleChange} /></div>
              <div className="col-12"><label className="form-label">Description</label><textarea name="description" rows="4" className="form-control" value={form.description} onChange={handleChange} required /></div>
              <div className="col-12">
                <div className="form-check">
                  <input className="form-check-input" type="checkbox" name="publier" checked={form.publier} onChange={handleChange} id="publierCheck" />
                  <label className="form-check-label" htmlFor="publierCheck">Publier le sujet</label>
                </div>
              </div>
            </div>
            <div className="mt-3 d-flex gap-2">
              <button className="btn btn-primary" type="submit">{editingId ? 'Enregistrer' : 'Proposer'}</button>
              {editingId && <button type="button" className="btn btn-outline-secondary" onClick={cancel}>Annuler</button>}
            </div>
          </form>
        </div>
      </div>

      <div className="card">
        <div className="card-header">Liste des sujets</div>
        <div className="card-body">
          {sujets.length === 0 ? <div className="text-muted">Aucun sujet.</div> : (
            <div className="table-responsive">
              <table className="table align-middle">
                <thead><tr><th>Titre</th><th>Description</th><th>Statut</th><th className="text-end">Actions</th></tr></thead>
                <tbody>
                  {sujets.map((s) => (
                    <tr key={s.id}>
                      <td className="fw-medium">{s.titre}</td>
                      <td className="text-muted">{s.description}</td>
                      <td><span className={`badge ${s.publier ? 'text-bg-success' : 'text-bg-secondary'}`}>{s.publier ? 'Publié' : 'Brouillon'}</span></td>
                      <td className="text-end">
                        <div className="d-inline-flex gap-2">
                          <button className="btn btn-outline-primary btn-sm" onClick={() => startEdit(s)}>Modifier</button>
                          <button className="btn btn-outline-secondary btn-sm" onClick={() => handlePv(s.id)}>PV</button>
                        </div>
                      </td>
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

export default Sujets
