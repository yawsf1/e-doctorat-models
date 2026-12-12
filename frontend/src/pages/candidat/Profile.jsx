import { useEffect, useState } from 'react'
import { api, uploadFile } from '../../api'

function Profile() {
  const [form, setForm] = useState({
    cne: '', cin: '', nomCandidatAr: '', prenomCandidatAr: '',
    adresse: '', ville: '', villeDeNaissance: '', dateDeNaissance: '',
    sexe: '', telCandidat: '', pathCv: '', pathPhoto: '', situationFamiliale: ''
  })
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [uploadingPhoto, setUploadingPhoto] = useState(false)
  const [uploadingCv, setUploadingCv] = useState(false)

  useEffect(() => {
    api('/api/candidat/me').then((data) => {
      setForm({
        cne: data.cne || '', cin: data.cin || '', nomCandidatAr: data.nomCandidatAr || '',
        prenomCandidatAr: data.prenomCandidatAr || '', adresse: data.adresse || '',
        ville: data.ville || '', villeDeNaissance: data.villeDeNaissance || '',
        dateDeNaissance: data.dateDeNaissance || '', sexe: data.sexe || '',
        telCandidat: data.telCandidat || '', pathCv: data.pathCv || '',
        pathPhoto: data.pathPhoto || '', situationFamiliale: data.situationFamiliale || ''
      })
    }).catch(() => setError('Impossible de charger le profil.'))
  }, [])

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function handlePhoto(e) {
    const file = e.target.files?.[0]
    if (!file) return
    setError(''); setMessage(''); setUploadingPhoto(true)
    try {
      const res = await uploadFile(file)
      setForm((prev) => ({ ...prev, pathPhoto: res.path }))
      setMessage('Photo téléchargée. N’oubliez pas d’enregistrer.')
    } catch (err) {
      setError(err.message || 'Téléchargement de la photo impossible.')
    } finally {
      setUploadingPhoto(false)
    }
  }

  async function handleCv(e) {
    const file = e.target.files?.[0]
    if (!file) return
    setError(''); setMessage(''); setUploadingCv(true)
    try {
      const res = await uploadFile(file)
      setForm((prev) => ({ ...prev, pathCv: res.path }))
      setMessage('CV téléchargé. N’oubliez pas d’enregistrer.')
    } catch (err) {
      setError(err.message || 'Téléchargement du CV impossible.')
    } finally {
      setUploadingCv(false)
    }
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError(''); setMessage('')
    try {
      await api('/api/candidat/me', { method: 'PUT', body: JSON.stringify(form) })
      setMessage('Informations enregistrées.')
    } catch (err) {
      setError(err.message || 'Erreur lors de la sauvegarde.')
    }
  }

  return (
    <div>
      <div className="page-header">
        <h2>Informations personnelles</h2>
        <p className="text-muted mb-0">Complétez votre profil, ajoutez votre photo et votre CV.</p>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      <form onSubmit={handleSubmit}>
        <div className="row g-4">
          <div className="col-lg-4">
            <div className="card h-100">
              <div className="card-header">Photo & CV</div>
              <div className="card-body">
                <div className="mb-4 text-center">
                  {form.pathPhoto ? (
                    <img src={form.pathPhoto} alt="Photo profil" className="avatar-preview mb-2" />
                  ) : (
                    <div className="avatar-placeholder mx-auto mb-2"><i className="bi bi-person"></i></div>
                  )}
                  <div className="mb-2 fw-medium">Photo de profil</div>
                  <input type="file" className="form-control form-control-sm" accept="image/*" onChange={handlePhoto} disabled={uploadingPhoto} />
                  <div className="small-muted mt-2">{uploadingPhoto ? 'Téléchargement...' : 'Choisissez une image (pas besoin de saisir un chemin).'}</div>
                </div>

                <hr />

                <div>
                  <label className="form-label fw-medium">CV (PDF)</label>
                  <input type="file" className="form-control form-control-sm" accept=".pdf,.doc,.docx" onChange={handleCv} disabled={uploadingCv} />
                  <div className="small-muted mt-2">{uploadingCv ? 'Téléchargement...' : 'Téléchargez votre CV depuis votre ordinateur.'}</div>
                  {form.pathCv && (
                    <a className="btn btn-outline-primary btn-sm mt-3" href={form.pathCv} target="_blank" rel="noreferrer">
                      <i className="bi bi-file-earmark-text me-1"></i>Voir le CV
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="col-lg-8">
            <div className="card">
              <div className="card-header">Détails du profil</div>
              <div className="card-body">
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label">CNE</label>
                    <input name="cne" className="form-control" value={form.cne} onChange={handleChange} />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">CIN</label>
                    <input name="cin" className="form-control" value={form.cin} onChange={handleChange} />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Nom (arabe)</label>
                    <input name="nomCandidatAr" className="form-control" value={form.nomCandidatAr} onChange={handleChange} />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Prénom (arabe)</label>
                    <input name="prenomCandidatAr" className="form-control" value={form.prenomCandidatAr} onChange={handleChange} />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Ville</label>
                    <input name="ville" className="form-control" value={form.ville} onChange={handleChange} />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Ville de naissance</label>
                    <input name="villeDeNaissance" className="form-control" value={form.villeDeNaissance} onChange={handleChange} />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Date de naissance</label>
                    <input type="date" name="dateDeNaissance" className="form-control" value={form.dateDeNaissance || ''} onChange={handleChange} />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Sexe</label>
                    <select name="sexe" className="form-select" value={form.sexe || ''} onChange={handleChange}>
                      <option value="">Choisir</option>
                      <option value="M">Masculin</option>
                      <option value="F">Féminin</option>
                    </select>
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Téléphone</label>
                    <input name="telCandidat" className="form-control" value={form.telCandidat} onChange={handleChange} />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Situation familiale</label>
                    <input name="situationFamiliale" className="form-control" value={form.situationFamiliale} onChange={handleChange} />
                  </div>
                  <div className="col-12">
                    <label className="form-label">Adresse</label>
                    <textarea name="adresse" rows="3" className="form-control" value={form.adresse} onChange={handleChange} />
                  </div>
                </div>

                <div className="mt-4">
                  <button className="btn btn-primary" type="submit">
                    <i className="bi bi-check2-circle me-1"></i>Enregistrer
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  )
}

export default Profile
