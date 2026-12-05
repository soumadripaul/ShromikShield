import { Link, NavLink, Navigate, Outlet, Route, Routes, useLocation, useNavigate, useParams } from 'react-router'
import { useCallback, useState, type ReactNode } from 'react'
import {
  ClipboardList,
  Compass,
  LayoutDashboard,
  Link2,
  LogOut,
  MapPinned,
  Settings,
  ShieldCheck,
  UserCheck,
} from 'lucide-react'
import { PageHeader } from '@/components/shared/PageHeader'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { Button } from '@/components/ui/button'
import { CaseDetailPage } from './CaseDetailPage'
import { OfficerDashboardPage } from './OfficerDashboardPage'
import { HazardLinkPage } from './HazardLinkPage'
import { HazardMapPage } from './HazardMapPage'
import { LandingPage, LoginPage } from './PublicPages'
import { ManagementDashboardPage } from './ManagementDashboardPage'
import { SettingsPage } from './SettingsPage'
import App from '../App'
import {
  AuthContext,
  clearCredentialCache,
  DEFAULT_USER_INFO,
  getStoredRole,
  getStoredUserEmail,
  getStoredUserName,
  persistAuthSession,
  PreviewRoleContext,
  useAuth,
  type UserRole,
} from './roleContext'
import './RouteGroups.css'

type RouteGroup = 'public' | 'operations' | 'management' | 'settings'

interface NavLinkItem {
  to: string
  label: string
  icon: ReactNode
  end?: boolean
}

const operationsLinks: NavLinkItem[] = [
  { to: '/operations', label: 'Officer dashboard', icon: <LayoutDashboard size={15} />, end: true },
  { to: '/operations/hazard-link', label: 'HazardLink', icon: <Link2 size={15} /> },
  { to: '/operations/map', label: 'Hazard map', icon: <MapPinned size={15} /> },
  { to: '/operations/cases/CASE-2026-024', label: 'Case management', icon: <ClipboardList size={15} /> },
]

const adminLinks: NavLinkItem[] = [
  { to: '/management', label: 'Admin console', icon: <UserCheck size={15} />, end: true },
  ...operationsLinks,
]

const workerLinks: NavLinkItem[] = [
  { to: '/worker/report', label: 'SafeVoice report', icon: <Compass size={15} /> },
  { to: '/worker/track', label: 'Track report', icon: <ClipboardList size={15} /> },
]

function getRoleNavLinks(role: UserRole): NavLinkItem[] {
  if (role === 'admin') {
    return [
      ...adminLinks,
      { to: '/worker/report', label: 'Worker portal', icon: <Compass size={15} /> },
      { to: '/settings', label: 'Settings', icon: <Settings size={15} /> },
    ]
  }
  if (role === 'officer') {
    return [
      ...operationsLinks,
      { to: '/worker/report', label: 'Worker portal', icon: <Compass size={15} /> },
      { to: '/settings', label: 'Settings', icon: <Settings size={15} /> },
    ]
  }
  return [
    ...workerLinks,
    { to: '/settings', label: 'Settings', icon: <Settings size={15} /> },
  ]
}

function AuthProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate()
  const [role, setRole] = useState<UserRole>(() => getStoredRole())
  const [userName, setUserName] = useState<string>(() => getStoredUserName(getStoredRole()))
  const [userEmail, setUserEmail] = useState<string>(() => getStoredUserEmail(getStoredRole()))

  const syncAuthFromStorage = useCallback(() => {
    const nextRole = getStoredRole()
    setRole(nextRole)
    setUserName(getStoredUserName(nextRole))
    setUserEmail(getStoredUserEmail(nextRole))
  }, [])

  const setAuthRole = useCallback((nextRole: UserRole) => {
    persistAuthSession({ role: nextRole })
    setRole(nextRole)
    setUserName(DEFAULT_USER_INFO[nextRole].name)
    setUserEmail(DEFAULT_USER_INFO[nextRole].email)
  }, [])

  const logout = useCallback(() => {
    clearCredentialCache()
    setRole('worker')
    setUserName(DEFAULT_USER_INFO.worker.name)
    setUserEmail(DEFAULT_USER_INFO.worker.email)
    navigate('/login')
  }, [navigate])

  return (
    <AuthContext.Provider value={{ role, userName, userEmail, setAuthRole, syncAuthFromStorage, logout }}>
      <PreviewRoleContext.Provider value={role}>{children}</PreviewRoleContext.Provider>
    </AuthContext.Provider>
  )
}

function RouteGroupLayout({ group }: { group: RouteGroup }) {
  const navigate = useNavigate()
  const { role, userName, userEmail, setAuthRole, logout } = useAuth()

  if (group === 'public') {
    return (
      <div className="route-group-shell">
        <a className="skip-link" href="#route-main-content">Skip to main content</a>
        <header className="route-group-header route-group-header-public">
          <Link className="route-group-brand" to="/public">
            <span className="brand-mark" aria-hidden="true"><ShieldCheck size={18} /></span>
            <span>Shromik<strong>Shield</strong></span>
          </Link>
          <nav aria-label="Public navigation" className="route-group-nav-actions">
            <Button variant="outline" size="sm" onClick={() => navigate('/login')}>
              Login
            </Button>
            <Button size="sm" onClick={() => navigate('/signup')}>
              Sign up
            </Button>
          </nav>
        </header>
        <main id="route-main-content" className="route-group-content" tabIndex={-1}>
          <Outlet />
        </main>
      </div>
    )
  }

  const links = getRoleNavLinks(role)

  const roleAllowed =
    group === 'settings'
    || (group === 'operations' && (role === 'officer' || role === 'admin'))
    || (group === 'management' && role === 'admin')

  if (!roleAllowed) {
    return (
      <div className="route-group-shell">
        <header className="route-group-header">
          <Link className="route-group-brand" to="/public">
            <span className="brand-mark" aria-hidden="true"><ShieldCheck size={18} /></span>
            <span>Shromik<strong>Shield</strong></span>
          </Link>
          <div className="workspace-role-controls">
            <label htmlFor="workspace-role" className="workspace-role-label">
              <span>Role</span>
              <select
                id="workspace-role"
                value={role}
                onChange={(event) => setAuthRole(event.target.value as UserRole)}
              >
                <option value="worker">Worker</option>
                <option value="officer">Safety officer</option>
                <option value="admin">Admin</option>
              </select>
            </label>
            <Button variant="ghost" size="sm" onClick={logout}>
              <LogOut size={15} aria-hidden="true" /> Logout
            </Button>
          </div>
        </header>
        <main className="route-group-content">
          <section className="route-placeholder" aria-labelledby="permission-title">
            <PageHeader
              eyebrow="Restricted access"
              title="This role cannot open this area"
              titleId="permission-title"
              description="Your current account role does not have permission to view this workspace."
            />
            <StatusBadge label="Access restricted" variant="destructive" />
            <p>Switch to an authorized role or sign in with an account that has access to this workspace.</p>
            <div className="restricted-actions">
              <Button variant="outline" onClick={() => navigate('/worker/report')}>
                Go to Worker portal
              </Button>
              <Button onClick={logout}>
                Sign in with another account
              </Button>
            </div>
          </section>
        </main>
      </div>
    )
  }

  return (
    <div className="route-group-shell">
      <a className="skip-link" href="#route-main-content">Skip to main content</a>
      <header className="route-group-header">
        <Link className="route-group-brand" to="/public">
          <span className="brand-mark" aria-hidden="true"><ShieldCheck size={18} /></span>
          <span>Shromik<strong>Shield</strong></span>
        </Link>
        <nav aria-label={`${group} pages`} className="route-group-nav">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) => isActive ? 'active' : undefined}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
        <div className="workspace-role-controls">
          <label htmlFor="workspace-role" className="workspace-role-label">
            <span>Role</span>
            <select
              id="workspace-role"
              value={role}
              onChange={(event) => setAuthRole(event.target.value as UserRole)}
            >
              <option value="worker">Worker</option>
              <option value="officer">Safety officer</option>
              <option value="admin">Admin</option>
            </select>
          </label>
          <Button variant="ghost" size="sm" onClick={logout} title="Logout">
            <LogOut size={15} aria-hidden="true" />
            <span className="signout-label">Logout</span>
          </Button>
        </div>
      </header>

      <div className="workspace-with-right-sidebar">
        <main id="route-main-content" className="route-group-content" tabIndex={-1}>
          <Outlet />
        </main>

        <aside className="right-nav-sidebar" aria-label="Workspace quick navigation">
          <div className="right-sidebar-profile">
            <div className="right-sidebar-avatar" aria-hidden="true">
              {DEFAULT_USER_INFO[role].label.slice(0, 1)}
            </div>
            <div className="right-sidebar-identity">
              <strong>{userName}</strong>
              <span>{userEmail}</span>
              <StatusBadge label={DEFAULT_USER_INFO[role].label} variant="secondary" />
            </div>
          </div>

          <div className="right-sidebar-section-label">Navigation</div>
          <nav className="right-sidebar-nav" aria-label="Sidebar navigation">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  isActive ? 'right-sidebar-link active' : 'right-sidebar-link'
                }
              >
                {link.icon}
                <span>{link.label}</span>
              </NavLink>
            ))}
          </nav>

          <div className="right-sidebar-footer">
            <Button variant="outline" size="sm" className="right-sidebar-logout" onClick={logout}>
              <LogOut size={15} aria-hidden="true" /> Logout &amp; switch user
            </Button>
          </div>
        </aside>
      </div>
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
  const navigate = useNavigate()
  return (
    <section className="route-placeholder" aria-labelledby="route-placeholder-title">
      <PageHeader eyebrow={group} title={title} titleId="route-placeholder-title" />
      <StatusBadge label="Not found" variant="secondary" />
      <p>The page you requested could not be found.</p>
      <Button variant="outline" onClick={() => navigate('/public')}>
        Return to home
      </Button>
    </section>
  )
}

function CasePlaceholder() {
  const { caseId } = useParams()
  return <CaseDetailPage caseId={caseId || 'CASE-2026-024'} />
}

function WorkerRouteGroup() {
  const location = useLocation()
  if (location.pathname === '/worker/settings') {
    return <Navigate to="/settings" replace />
  }
  const isKnownWorkerRoute =
    location.pathname === '/worker/report' || location.pathname === '/worker/track'

  return isKnownWorkerRoute ? <App /> : <Navigate to="/worker/report" replace />
}

export default function RouteGroups() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<Navigate to="/public" replace />} />
        <Route path="/worker/*" element={<WorkerRouteGroup />} />

        <Route element={<RouteGroupLayout group="public" />}>
          <Route path="/public" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage initialMode="login" />} />
          <Route path="/signup" element={<LoginPage initialMode="signup" />} />
        </Route>

        <Route path="/operations" element={<RouteGroupLayout group="operations" />}>
          <Route index element={<OfficerDashboardPage />} />
          <Route path="hazard-link" element={<HazardLinkPage />} />
          <Route path="map" element={<HazardMapPage />} />
          <Route path="cases/:caseId" element={<CasePlaceholder />} />
          <Route path="settings" element={<Navigate to="/settings" replace />} />
        </Route>

        <Route path="/management" element={<RouteGroupLayout group="management" />}>
          <Route index element={<ManagementDashboardPage />} />
          <Route path="settings" element={<Navigate to="/settings" replace />} />
        </Route>

        <Route path="/settings" element={<RouteGroupLayout group="settings" />}>
          <Route index element={<SettingsPage />} />
        </Route>

        <Route
          path="*"
          element={<RoutePlaceholder group="404" title="Page not found" />}
        />
      </Routes>
    </AuthProvider>
  )
}
