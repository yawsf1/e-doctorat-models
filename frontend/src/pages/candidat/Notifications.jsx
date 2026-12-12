import { useEffect, useState } from 'react'
import { api } from '../../api'

function Notifications() {
  const [items, setItems] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    api('/api/candidat/notifications').then(setItems).catch((e) => setError(e.message || 'Impossible de charger les notifications.'))
  }, [])

  return (
    <div>
      <div className="page-header">
        <h2>Notifications</h2>
        <p className="text-muted mb-0">Consultez les informations sur les entretiens et les résultats.</p>
      </div>

      <div className="card">
        <div className="card-header">Mes notifications</div>
        <div className="card-body">
          {error && <div className="alert alert-danger">{error}</div>}
          {items.length === 0 ? (
            <div className="text-muted">Aucune notification pour le moment.</div>
          ) : (
            <div className="list-group list-group-flush">
              {items.map((n) => (
                <div className="list-group-item px-0" key={n.id}>
                  <div className="d-flex justify-content-between align-items-start gap-3">
                    <div>
                      <div className="fw-semibold">
                        {n.type === 'RESULTAT' ? 'Résultat disponible' : n.type === 'ENTRETIEN' ? 'Convocation / Entretien' : n.type}
                      </div>
                      <div className="text-muted small">
                        {n.sujetId ? `Sujet #${n.sujetId}` : 'Sujet non précisé'}
                        {n.commissionId ? ` · Commission #${n.commissionId}` : ''}
                      </div>
                    </div>
                    <span className="badge text-bg-primary">{n.type}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Notifications
