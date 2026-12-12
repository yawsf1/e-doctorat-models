import { useEffect, useState } from 'react'
import { api } from '../../api'

function Commissions() {
  const [commissions, setCommissions] = useState([])
  const [selected, setSelected] = useState(null)
  const [examens, setExamens] = useState([])
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  async function loadCommissions() {
    try { setCommissions(await api('/api/professeur/commissions')) }
    catch (e) { setError(e.message || 'Impossible de charger les commissions.') }
  }
  useEffect(() => { loadCommissions() }, [])

  async function openCommission(id) {
    setError(''); setMessage(''); setSelected(id)
    try { setExamens(await api(`/api/professeur/commissions/${id}/examens`)) }
    catch (e) { setError(e.message || 'Impossible de charger les examens.') }
  }

  function updateExam(id, field, value) { setExamens(examens.map((ex) => ex.id === id ? { ...ex, [field]: value } : ex)) }

  async function saveExam(ex) {
    setError(''); setMessage('')
    try {
      await api(`/api/professeur/examens/${ex.id}`, {
        method: 'PUT',
        body: JSON.stringify({ decision: ex.decision, noteDossier: ex.noteDossier ? Number(ex.noteDossier) : null, noteEntretien: ex.noteEntretien ? Number(ex.noteEntretien) : null, publier: !!ex.publier, valider: !!ex.valider })
      })
      setMessage('Évaluation enregistrée' + (ex.publier ? ' et notification envoyée.' : '.'))
      openCommission(selected)
    } catch (e) { setError(e.message || 'Enregistrement impossible.') }
  }

  return (
    <div>
      <div className="page-header">
        <h2>Commissions</h2>
        <p className="text-muted mb-0">Consultez vos commissions, examinez les candidats et notifiez les résultats.</p>
      </div>
      {error && <div className="alert alert-danger">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      <div className="card mb-4">
        <div className="card-header">Mes commissions</div>
        <div className="card-body">
          {commissions.length === 0 ? <div className="text-muted">Aucune commission.</div> : (
            <div className="list-group">
              {commissions.map((c) => (
                <div className="list-group-item d-flex justify-content-between align-items-center gap-3" key={c.id}>
                  <div>
                    <div className="fw-semibold">Commission #{c.id}</div>
                    <div className="text-muted small">Date: {c.dateCommission || '-'} · Heure: {c.heure || '-'} · Lieu: {c.lieu || '-'}</div>
                  </div>
                  <button className="btn btn-outline-primary btn-sm" onClick={() => openCommission(c.id)}>Ouvrir</button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {selected && (
        <div className="card">
          <div className="card-header">Examens - Commission #{selected}</div>
          <div className="card-body">
            {examens.length === 0 ? <div className="text-muted">Aucun examen dans cette commission.</div> : (
              <div className="table-responsive">
                <table className="table align-middle">
                  <thead><tr><th>Candidat</th><th>Sujet</th><th>Note dossier</th><th>Note entretien</th><th>Décision</th><th>Publier</th><th></th></tr></thead>
                  <tbody>
                    {examens.map((ex) => (
                      <tr key={ex.id}>
                        <td>{ex.candidatId}</td>
                        <td>{ex.sujetId}</td>
                        <td style={{minWidth:120}}><input type="number" step="0.01" className="form-control form-control-sm" value={ex.noteDossier ?? ''} onChange={(e) => updateExam(ex.id, 'noteDossier', e.target.value)} /></td>
                        <td style={{minWidth:120}}><input type="number" step="0.01" className="form-control form-control-sm" value={ex.noteEntretien ?? ''} onChange={(e) => updateExam(ex.id, 'noteEntretien', e.target.value)} /></td>
                        <td style={{minWidth:160}}>
                          <select className="form-select form-select-sm" value={ex.decision || ''} onChange={(e) => updateExam(ex.id, 'decision', e.target.value)}>
                            <option value="">-</option><option value="ADMIS">Admis</option><option value="NON_ADMIS">Non admis</option><option value="LISTE_ATTENTE">Liste d'attente</option>
                          </select>
                        </td>
                        <td className="text-center"><input className="form-check-input" type="checkbox" checked={!!ex.publier} onChange={(e) => updateExam(ex.id, 'publier', e.target.checked)} /></td>
                        <td className="text-end"><button className="btn btn-primary btn-sm" onClick={() => saveExam(ex)}>Enregistrer</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default Commissions
