import { Navigate, Route, Routes } from 'react-router-dom'
import Login from './pages/Login'
import Register from './pages/Register'
import CandidatLayout from './pages/candidat/CandidatLayout'
import Profile from './pages/candidat/Profile'
import Parcours from './pages/candidat/Parcours'
import Postuler from './pages/candidat/Postuler'
import Notifications from './pages/candidat/Notifications'
import ProfLayout from './pages/prof/ProfLayout'
import Sujets from './pages/prof/Sujets'
import CandidatsProf from './pages/prof/Candidats'
import Commissions from './pages/prof/Commissions'
import Inscriptions from './pages/prof/Inscriptions'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route path="/candidat" element={<CandidatLayout />}>
        <Route index element={<Navigate to="profil" replace />} />
        <Route path="profil" element={<Profile />} />
        <Route path="parcours" element={<Parcours />} />
        <Route path="postuler" element={<Postuler />} />
        <Route path="notifications" element={<Notifications />} />
      </Route>

      <Route path="/professeur" element={<ProfLayout />}>
        <Route index element={<Navigate to="sujets" replace />} />
        <Route path="sujets" element={<Sujets />} />
        <Route path="candidats" element={<CandidatsProf />} />
        <Route path="commissions" element={<Commissions />} />
        <Route path="inscriptions" element={<Inscriptions />} />
      </Route>

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}

export default App
