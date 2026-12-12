import { useEffect, useState } from 'react'
import { api } from '../../api'

function Candidats() {
  const [candidats, setCandidats] = useState([])
  const [selected, setSelected] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => { api('/api/professeur/candidats').then(setCandidats).catch((e) => setError(e.message || 'Impossible de charger les candidats.')) }, [])

  async function showDetails(id) {
    setError('')
    try { setSelected(await api(`/api/professeur/candidats/${id}`)) }
    catch (e) { setError(e.message || 'Impossible de charger les détails du candidat.') }
  }

  return (
    <div>
      <div className="page-header">
        <h2>Mes candidats</h2>
        <p className="text-muted mb-0">Consultez les candidats ayant postulé à vos sujets.</p>
      </div>
      {error && <div className="alert alert-danger">{error}</div>}

      <div className="card mb-4">
        <div className="card-header">Liste des candidats</div>
        <div className="card-body">
          {candidats.length === 0 ? <div className="text-muted">Aucun candidat pour vos sujets.</div> : (
            <div className="table-responsive">
              <table className="table align-middle">
                <thead><tr><th>ID</th><th>CNE</th><th>CIN</th><th>Ville</th><th className="text-end">Action</th></tr></thead>
                <tbody>
                  {candidats.map((c) => (
                    <tr key={c.id}>
                      <td>{c.id}</td><td>{c.cne || '-'}</td><td>{c.cin || '-'}</td><td>{c.ville || '-'}</td>
                      <td className="text-end"><button className="btn btn-outline-primary btn-sm" onClick={() => showDetails(c.id)}>Détails</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {selected && (
        <div className="card">
          <div className="card-header">Détails candidat #{selected.id}</div>
          <div className="card-body">
            <div className="row g-3">
              {[['CNE', selected.cne], ['CIN', selected.cin], ['Nom (ar)', selected.nomCandidatAr], ['Prénom (ar)', selected.prenomCandidatAr], ['Téléphone', selected.telCandidat], ['Ville', selected.ville], ['Adresse', selected.adresse], ['Situation familiale', selected.situationFamiliale]].map(([label, value]) => (
                <div className="col-md-6" key={label}>
                  <div className="small text-muted">{label}</div>
                  <div className="fw-medium">{value || '-'}</div>
                </div>
              ))}
              <div className="col-md-6">
                <div className="small text-muted">CV</div>
                {selected.pathCv ? <a href={selected.pathCv} target="_blank" rel="noreferrer">Voir le CV</a> : <div className="fw-medium">-</div>}
              </div>
              <div className="col-md-6">
                <div className="small text-muted">Photo</div>
                {selected.pathPhoto ? <a href={selected.pathPhoto} target="_blank" rel="noreferrer">Voir la photo</a> : <div className="fw-medium">-</div>}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Candidats
