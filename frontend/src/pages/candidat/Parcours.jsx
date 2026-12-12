import { useEffect, useState } from 'react'
import { api } from '../../api'

const empty = { intitule: '', type: 'BAC', dateCommission: '', mention: '', pays: '', etablissement: '', specialite: '', ville: '', province: '', moyen_general: '' }

function Parcours() {
  const [diplomes, setDiplomes] = useState([])
  const [form, setForm] = useState(empty)
  const [error, setError] = useState('')

  async function load() {
    try { setDiplomes(await api('/api/candidat/diplomes')) }
    catch (e) { setError(e.message || 'Impossible de charger les diplômes.') }
  }

  useEffect(() => { load() }, [])
  function handleChange(e) { setForm({ ...form, [e.target.name]: e.target.value }) }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    try {
      await api('/api/candidat/diplomes', { method: 'POST', body: JSON.stringify({ ...form, moyen_general: Number(form.moyen_general) }) })
      setForm(empty)
      load()
    } catch (e) { setError(e.message || 'Ajout impossible. Vérifiez les champs.') }
  }

  async function remove(id) {
    try { await api(`/api/candidat/diplomes/${id}`, { method: 'DELETE' }); load() }
    catch (e) { setError(e.message || 'Suppression impossible.') }
  }

  return (
    <div>
      <div className="page-header">
        <h2>Parcours</h2>
        <p className="text-muted mb-0">Ajoutez votre bac et vos autres diplômes.</p>
      </div>

      <div className="card mb-4">
        <div className="card-header">Ajouter un diplôme</div>
        <div className="card-body">
          {error && <div className="alert alert-danger">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="row g-3">
              <div className="col-md-4">
                <label className="form-label">Type</label>
                <select name="type" className="form-select" value={form.type} onChange={handleChange}>
                  <option value="BAC">Bac</option><option value="LICENCE">Licence</option><option value="MASTER">Master</option>
                  <option value="CI">Cycle ingénieur</option><option value="AUTRE">Autre</option>
                </select>
              </div>
              <div className="col-md-8"><label className="form-label">Intitulé</label><input name="intitule" className="form-control" value={form.intitule} onChange={handleChange} required /></div>
              <div className="col-md-6"><label className="form-label">Établissement</label><input name="etablissement" className="form-control" value={form.etablissement} onChange={handleChange} required /></div>
              <div className="col-md-6"><label className="form-label">Spécialité</label><input name="specialite" className="form-control" value={form.specialite} onChange={handleChange} /></div>
              <div className="col-md-4"><label className="form-label">Ville</label><input name="ville" className="form-control" value={form.ville} onChange={handleChange} required /></div>
              <div className="col-md-4"><label className="form-label">Province</label><input name="province" className="form-control" value={form.province} onChange={handleChange} required /></div>
              <div className="col-md-4"><label className="form-label">Pays</label><input name="pays" className="form-control" value={form.pays} onChange={handleChange} required /></div>
              <div className="col-md-4"><label className="form-label">Mention</label><input name="mention" className="form-control" value={form.mention} onChange={handleChange} required /></div>
              <div className="col-md-4"><label className="form-label">Moyenne générale</label><input name="moyen_general" type="number" step="0.01" className="form-control" value={form.moyen_general} onChange={handleChange} required /></div>
              <div className="col-md-4"><label className="form-label">Date commission</label><input name="dateCommission" type="date" className="form-control" value={form.dateCommission} onChange={handleChange} required /></div>
            </div>
            <button className="btn btn-primary mt-3" type="submit"><i className="bi bi-plus-circle me-1"></i>Ajouter</button>
          </form>
        </div>
      </div>

      <div className="card">
        <div className="card-header">Mes diplômes</div>
        <div className="card-body">
          {diplomes.length === 0 ? <div className="text-muted">Aucun diplôme ajouté.</div> : (
            <div className="table-responsive">
              <table className="table align-middle">
                <thead><tr><th>Type</th><th>Intitulé</th><th>Établissement</th><th>Mention</th><th>Moyenne</th><th></th></tr></thead>
                <tbody>
                  {diplomes.map((d) => (
                    <tr key={d.id}>
                      <td><span className="badge text-bg-primary">{d.type}</span></td>
                      <td>{d.intitule}</td>
                      <td>{d.etablissement}</td>
                      <td>{d.mention}</td>
                      <td>{d.moyen_general}</td>
                      <td className="text-end"><button className="btn btn-outline-danger btn-sm" onClick={() => remove(d.id)}>Supprimer</button></td>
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

export default Parcours
