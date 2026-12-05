import { Link, NavLink, Navigate, Outlet, Route, Routes, useLocation, useParams } from 'react-router'
import { useState } from 'react'
import { PageHeader } from '@/components/shared/PageHeader'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { CaseDetailPage } from './CaseDetailPage'
import { OfficerDashboardPage } from './OfficerDashboardPage'
import { HazardLinkPage } from './HazardLinkPage'
import { HazardMapPage } from './HazardMapPage'
import { LandingPage, LoginPage } from './PublicPages'
import { ManagementDashboardPage } from './ManagementDashboardPage'
import App from '../App'
import { PreviewRoleContext, type PreviewRole } from './roleContext'
import './RouteGroups.css'

type RouteGroup = 'public' | 'operations' | 'management'

const groupNavigation: Record<RouteGroup, { to: string; label: string }[]> = {
  public: [
    { to: '/public', label: 'Landing page' },
    { to: '/login', label: 'Login' },
  ],
  operations: [
    { to: '/operations', label: 'Officer dashboard' },
    { to: '/operations/hazard-link', label: 'HazardLink' },
    { to: '/operations/map', label: 'Hazard map' },
    { to: '/operations/cases/CASE-2026-024', label: 'Case management' },
  ],
  management: [{ to: '/management', label: 'Management dashboard' }],
}

function RouteGroupLayout({ group }: { group: RouteGroup }) {
  const links = groupNavigation[group]
  const [role, setRole] = useState<PreviewRole>(() => {
    const savedRole = window.localStorage.getItem('shromikshield-demo-role')
    return savedRole === 'officer' || savedRole === 'verifier' || savedRole === 'management'
      ? savedRole
      : 'worker'
  })

  const changeRole = (nextRole: PreviewRole) => {
    setRole(nextRole)
    window.localStorage.setItem('shromikshield-demo-role', nextRole)
  }

  const roleAllowed =
    group === 'public'
    || (group === 'operations' && (role === 'officer' || role === 'verifier'))
    || (group === 'management' && role === 'management')

  if (!roleAllowed) {
    return (
      <div className="route-group-shell">
        <header className="route-group-header">
          <Link className="route-group-brand" to="/worker/report">
            Shromik<span>Shield</span>
          </Link>
          <div className="preview-role-switch">
            <label htmlFor="preview-role">Preview role</label>
            <select
              id="preview-role"
              value={role}
              onChange={(event) => changeRole(event.target.value as PreviewRole)}
            >
              <option value="worker">Worker</option>
              <option value="officer">Safety officer</option>
              <option value="verifier">Authorized verifier</option>
              <option value="management">Management</option>
            </select>
          </div>
        </header>
        <main className="route-group-content">
          <section className="route-placeholder" aria-labelledby="permission-title">
            <PageHeader
              eyebrow="Access preview"
              title="This role cannot open this area"
              titleId="permission-title"
              description="Role access is simulated locally; API authorization is not implemented."
            />
            <StatusBadge label="Permission denied" variant="destructive" />
            <p>Select a permitted preview role to continue.</p>
          </section>
        </main>
      </div>
    )
  }

  return (
    <div className="route-group-shell">
      <a className="skip-link" href="#route-main-content">Skip to main content</a>
      <header className="route-group-header">
        <Link className="route-group-brand" to="/worker/report">
          Shromik<span>Shield</span>
        </Link>
        <nav aria-label={`${group} pages`} className="route-group-nav">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/management' || link.to === '/operations'}
              className={({ isActive }) => isActive ? 'active' : undefined}
            >
              {link.label}
            </NavLink>
          ))}
          <NavLink to="/worker/report" className={({ isActive }) => isActive ? 'active' : undefined}>
            Worker portal
          </NavLink>
        </nav>
        <div className="preview-role-switch">
          <label htmlFor="preview-role">Preview role</label>
          <select
            id="preview-role"
            value={role}
            onChange={(event) => changeRole(event.target.value as PreviewRole)}
          >
            <option value="worker">Worker</option>
            <option value="officer">Safety officer</option>
            <option value="verifier">Authorized verifier</option>
            <option value="management">Management</option>
          </select>
        </div>
      </header>
      <main id="route-main-content" className="route-group-content" tabIndex={-1}>
        <PreviewRoleContext.Provider value={role}>
          <Outlet />
        </PreviewRoleContext.Provider>
      </main>
    </div>
  )
}

function RoutePlaceholder({
  group,
  title,
}: {
  group: string
  title: string
}) {
  return (
    <section className="route-placeholder" aria-labelledby="route-placeholder-title">
      <PageHeader eyebrow={group} title={title} titleId="route-placeholder-title" />
      <StatusBadge label="Scaffold only" variant="secondary" />
      <p>This page is a route scaffold. Its data and actions are not connected yet.</p>
      <p className="route-placeholder-note">
        No operational or factory data is being shown. Authentication and API authorization are
        not implemented by this scaffold.
      </p>
    </section>
  )
}

function CasePlaceholder() {
  const { caseId } = useParams()
  return <CaseDetailPage caseId={caseId || 'CASE-2026-024'} />
}

function WorkerRouteGroup() {
  const location = useLocation()
  const isKnownWorkerRoute =
    location.pathname === '/worker/report' || location.pathname === '/worker/track'

  return isKnownWorkerRoute ? <App /> : <Navigate to="/worker/report" replace />
}

export default function RouteGroups() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/worker/report" replace />} />
      <Route path="/worker/*" element={<WorkerRouteGroup />} />

      <Route element={<RouteGroupLayout group="public" />}>
        <Route path="/public" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
      </Route>

      <Route path="/operations" element={<RouteGroupLayout group="operations" />}>
        <Route
          index
          element={<OfficerDashboardPage />}
        />
        <Route
          path="hazard-link"
          element={<HazardLinkPage />}
        />
        <Route
          path="map"
          element={<HazardMapPage />}
        />
        <Route path="cases/:caseId" element={<CasePlaceholder />} />
      </Route>

      <Route path="/management" element={<RouteGroupLayout group="management" />}>
        <Route
          index
          element={<ManagementDashboardPage />}
        />
      </Route>

      <Route
        path="*"
        element={<RoutePlaceholder group="Not found" title="Page not found" />}
      />
    </Routes>
  )
}
