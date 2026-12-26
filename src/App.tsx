import { Navigate, Route, Routes } from 'react-router-dom'
import { RequireRole } from './lib/nova-auth'
import HomePage from './pages/HomePage'
import ConsentPage from './pages/ConsentPage'
import MotherDashboardPage from './pages/MotherDashboardPage'
import CheckInPage from './pages/CheckInPage'
import ScreeningPage from './pages/ScreeningPage'
import CompanionPage from './pages/CompanionPage'
import TrackerPage from './pages/TrackerPage'
import ResourcesPage from './pages/ResourcesPage'
import ClinicianDashboardPage from './pages/ClinicianDashboardPage'
import ClinicianCasePage from './pages/ClinicianCasePage'
import ClinicianAccessPage from './pages/ClinicianAccessPage'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route
        path="/consent"
        element={
          <RequireRole role="mother">
            <ConsentPage />
          </RequireRole>
        }
      />
      <Route
        path="/mother"
        element={
          <RequireRole role="mother">
            <MotherDashboardPage />
          </RequireRole>
        }
      />
      <Route
        path="/mother/check-in"
        element={
          <RequireRole role="mother">
            <CheckInPage />
          </RequireRole>
        }
      />
      <Route
        path="/mother/screening"
        element={
          <RequireRole role="mother">
            <ScreeningPage />
          </RequireRole>
        }
      />
      <Route
        path="/mother/companion"
        element={
          <RequireRole role="mother">
            <CompanionPage />
          </RequireRole>
        }
      />
      <Route
        path="/mother/tracker"
        element={
          <RequireRole role="mother">
            <TrackerPage />
          </RequireRole>
        }
      />
      <Route path="/resources" element={<ResourcesPage />} />
      <Route
        path="/clinician"
        element={
          <RequireRole role="clinician">
            <ClinicianDashboardPage />
          </RequireRole>
        }
      />
      <Route
        path="/clinician/cases/:caseId"
        element={
          <RequireRole role="clinician">
            <ClinicianCasePage />
          </RequireRole>
        }
      />
      <Route
        path="/clinician/access"
        element={
          <RequireRole role="admin">
            <ClinicianAccessPage />
          </RequireRole>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}