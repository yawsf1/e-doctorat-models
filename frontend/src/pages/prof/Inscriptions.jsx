import { useEffect, useState } from 'react'
import { api } from '../../api'

function Inscriptions() {
  const [items, setItems] = useState([])
  const [error, setError] = useState('')

  useEffect(() => { api('/api/professeur/inscriptions').then(setItems).catch((e) => setError(e.message || 'Impossible de charger les inscriptions.')) }, [])

  return (
    <div>
      <div className="page-header">
        <h2>Inscriptions</h2>
        <p className="text-muted mb-0">Consultez les inscriptions liées à vos sujets.</p>
      </div>
      <div className="card">
        <div className="card-header">Liste des inscriptions</div>
        <div className="card-body">
          {error && <div className="alert alert-danger">{error}</div>}
          {items.length === 0 ? <div className="text-muted">Aucune inscription.</div> : (
            <div className="table-responsive">
              <table className="table align-middle">
                <thead><tr><th>ID</th><th>Candidat</th><th>Sujet</th><th>Date dépôt</th><th>Valeur</th><th>Remarque</th></tr></thead>
                <tbody>
                  {items.map((i) => (
                    <tr key={i.id}>
                      <td>{i.id}</td><td>{i.candidatId}</td><td>{i.sujetId}</td><td>{i.dateDeposerDossier || '-'}</td>
                      <td>{i.valider == null ? '-' : i.valider ? <span className="badge text-bg-success">Validée</span> : <span className="badge text-bg-secondary">Non validée</span>}</td>
                      <td>{i.remarque || '-'}</td>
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

export default Inscriptions
