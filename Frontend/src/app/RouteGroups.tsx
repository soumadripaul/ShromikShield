import { Link, NavLink, Navigate, Outlet, Route, Routes, useLocation, useNavigate, useParams } from 'react-router'
import { useCallback, useEffect, useState, type ReactNode } from 'react'
import {
  ClipboardList,
  Compass,
  FileSearch,
  Gauge,
  History,
  LayoutDashboard,
  Link2,
  LogOut,
  MapPinned,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  Siren,
  ShieldCheck,
  UserCheck,
} from 'lucide-react'
import { PageHeader } from '@/components/shared/PageHeader'
import { SiteFooter } from '@/components/shared/SiteFooter'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { Button } from '@/components/ui/button'
import { CaseDetailPage } from './CaseDetailPage'
import { OfficerDashboardPage } from './OfficerDashboardPage'
import { HazardLinkPage } from './HazardLinkPage'
import { HazardMapPage } from './HazardMapPage'
import { LandingPage, LoginPage } from './PublicPages'
import { ManagementDashboardPage } from './ManagementDashboardPage'
import { SettingsPage } from './SettingsPage'
import {
  AllIncidentsPage,
  EmergencyPage,
  MyReportsPage,
  RecurrenceGuardPage,
  RiskPulsePage,
  ShieldVerifyPage,
} from './ReferenceFeaturePages'
import App from '../App'
import { LanguageToggle, Localized } from '@/i18n/I18nContext'
import {
  AuthContext,
  clearCredentialCache,
  DEFAULT_USER_INFO,
  getStoredRole,
  getStoredUserName,
  getStoredUserIdentifier,
  persistAuthSession,
  PreviewRoleContext,
  useAuth,
  type UserRole,
} from './roleContext'
import './RouteGroups.css'

type RouteGroup = 'public' | 'worker' | 'operations' | 'management' | 'settings'

interface NavLinkItem {
  to: string
  label: string
  icon: ReactNode
  end?: boolean
}

const operationsLinks: NavLinkItem[] = [
  { to: '/operations', label: 'Officer dashboard', icon: <LayoutDashboard size={15} />, end: true },
  { to: '/operations/incidents', label: 'All incidents', icon: <FileSearch size={15} /> },
  { to: '/operations/hazard-link', label: 'HazardLink', icon: <Link2 size={15} /> },
  { to: '/operations/risk-pulse', label: 'RiskPulse', icon: <Gauge size={15} /> },
  { to: '/operations/map', label: 'Hazard map', icon: <MapPinned size={15} /> },
  { to: '/operations/recurrence', label: 'RecurrenceGuard', icon: <History size={15} /> },
  { to: '/operations/cases/CASE-2026-024', label: 'Case management', icon: <ClipboardList size={15} /> },
  { to: '/operations/verify', label: 'ShieldVerify', icon: <ShieldCheck size={15} /> },
]

const officerNavbarLinks: NavLinkItem[] = [
  operationsLinks[0],
  operationsLinks[1],
  operationsLinks[6],
  operationsLinks[4],
]

const adminLinks: NavLinkItem[] = [
  { to: '/management', label: 'Admin console', icon: <UserCheck size={15} />, end: true },
  { to: '/management/incidents', label: 'All incidents', icon: <FileSearch size={15} /> },
]

const workerLinks: NavLinkItem[] = [
  { to: '/worker/report', label: 'New report', icon: <Compass size={15} /> },
  { to: '/worker/track', label: 'Find report', icon: <ClipboardList size={15} /> },
  { to: '/worker/reports', label: 'My reports', icon: <FileSearch size={15} /> },
  { to: '/worker/emergency', label: 'Emergency', icon: <Siren size={15} /> },
]

function getRoleHomeRoute(role: UserRole): string {
  if (role === 'admin') return '/management'
  if (role === 'officer') return '/operations'
  return '/worker/report'
}

function getNavbarLinks(role: UserRole): NavLinkItem[] {
  if (role === 'admin') return adminLinks
  if (role === 'officer') return officerNavbarLinks
  return workerLinks
}

function getSidebarLinks(role: UserRole): NavLinkItem[] {
  const roleLinks = role === 'officer' ? operationsLinks : getNavbarLinks(role)
  return [
    ...roleLinks,
    { to: '/settings', label: 'Settings', icon: <Settings size={15} /> },
  ]
}

function AuthProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate()
  const [role, setRole] = useState<UserRole>(() => getStoredRole())
  const [userName, setUserName] = useState<string>(() => getStoredUserName(getStoredRole()))
  const [userIdentifier, setUserIdentifier] = useState<string>(() => getStoredUserIdentifier(getStoredRole()))

  const syncAuthFromStorage = useCallback(() => {
    const nextRole = getStoredRole()
    setRole(nextRole)
    setUserName(getStoredUserName(nextRole))
    setUserIdentifier(getStoredUserIdentifier(nextRole))
  }, [])

  const setAuthRole = useCallback((nextRole: UserRole) => {
    persistAuthSession({ role: nextRole })
    setRole(nextRole)
    setUserName(DEFAULT_USER_INFO[nextRole].name)
    setUserIdentifier(getStoredUserIdentifier(nextRole))
  }, [])

  const logout = useCallback(() => {
    clearCredentialCache()
    setRole('worker')
    setUserName(DEFAULT_USER_INFO.worker.name)
    setUserIdentifier(DEFAULT_USER_INFO.worker.workerId)
    navigate('/login')
  }, [navigate])

  return (
    <AuthContext.Provider value={{ role, userName, userIdentifier, setAuthRole, syncAuthFromStorage, logout }}>
      <PreviewRoleContext.Provider value={role}>{children}</PreviewRoleContext.Provider>
    </AuthContext.Provider>
  )
}

function RouteGroupLayout({ group }: { group: RouteGroup }) {
  const navigate = useNavigate()
  const location = useLocation()
  const { role, userName, userIdentifier, logout } = useAuth()
  const [sidebarOpen, setSidebarOpen] = useState(true)

  if (group === 'public') {
    const isLanding = location.pathname === '/public'
    return (
      <Localized>
      <div className="route-group-shell">
        <a className="skip-link" href="#route-main-content">Skip to main content</a>
        <header className={`route-group-header route-group-header-public ${isLanding ? 'route-group-header-landing' : ''}`}>
          <Link className="route-group-brand" to="/public">
            <span className="brand-mark" aria-hidden="true"><ShieldCheck size={18} /></span>
            <span>Shromik<strong>Shield</strong></span>
          </Link>
          <nav aria-label="Public navigation" className="route-group-nav-actions">
            <LanguageToggle compact />
            <Button
              variant="outline"
              size="sm"
              className={isLanding ? 'landing-header-login-btn' : undefined}
              onClick={() => navigate('/login')}
            >
              Login
            </Button>
            <Button
              size="sm"
              className={isLanding ? 'landing-header-signup-btn' : undefined}
              onClick={() => navigate('/signup')}
            >
              Sign up
            </Button>
          </nav>
        </header>
        <main id="route-main-content" className={`route-group-content ${isLanding ? 'route-group-content-landing' : ''}`} tabIndex={-1}>
          <Outlet />
        </main>
        <SiteFooter />
      </div>
      </Localized>
    )
  }

  const sidebarLinks = getSidebarLinks(role)

  const roleAllowed =
    group === 'settings'
    || (group === 'worker' && role === 'worker')
    || (group === 'operations' && role === 'officer')
    || (group === 'management' && role === 'admin')

  if (!roleAllowed) {
    return (
      <Localized>
      <div className="route-group-shell">
        <header className="route-group-header">
          <Link className="route-group-brand" to="/public">
            <span className="brand-mark" aria-hidden="true"><ShieldCheck size={18} /></span>
            <span>Shromik<strong>Shield</strong></span>
          </Link>
          <div className="workspace-role-controls">
            <LanguageToggle compact />
            <StatusBadge label={`Role: ${DEFAULT_USER_INFO[role].label}`} variant="secondary" />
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
              description="Your current account role does not have permission to view another role's dashboard."
            />
            <StatusBadge label="Access restricted" variant="destructive" />
            <p>Return to your assigned dashboard or log out to sign in with an authorized role.</p>
            <div className="restricted-actions">
              <Button variant="outline" onClick={() => navigate(getRoleHomeRoute(role))}>
                Go to my dashboard
              </Button>
              <Button onClick={logout}>
                Sign in with another account
              </Button>
            </div>
          </section>
        </main>
        <SiteFooter />
      </div>
      </Localized>
    )
  }

  return (
    <Localized>
    <div className="route-group-shell">
      <a className="skip-link" href="#route-main-content">Skip to main content</a>
      <header className="route-group-header workspace-topbar">
        <Link className="route-group-brand" to={getRoleHomeRoute(role)}>
          <span className="brand-mark" aria-hidden="true"><ShieldCheck size={18} /></span>
          <span>Shromik<strong>Shield</strong></span>
        </Link>
        <nav aria-label={`${group} pages`} className="route-group-nav workspace-topbar-links">
          {getNavbarLinks(role).map((link) => (
            <NavLink key={link.to} to={link.to} end={link.end}>
              {link.label}
            </NavLink>
          ))}
        </nav>
        <div className="workspace-role-controls">
          <LanguageToggle compact />
          <StatusBadge label={DEFAULT_USER_INFO[role].label} variant="secondary" />
          <Button variant="ghost" size="sm" onClick={logout}>
            <LogOut size={15} aria-hidden="true" /> Logout
          </Button>
        </div>
      </header>
      <div className={`workspace-with-left-sidebar ${sidebarOpen ? '' : 'sidebar-collapsed'}`}>
        {sidebarOpen ? (
          <aside className="left-nav-sidebar" aria-label="Workspace quick navigation">
            <div className="left-sidebar-top-bar">
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                onClick={() => setSidebarOpen(false)}
                aria-expanded={true}
                aria-label="Close sidebar"
                title="Close sidebar"
              >
                <PanelLeftClose size={16} aria-hidden="true" />
              </Button>
            </div>
            <div className="left-sidebar-profile">
              <div className="left-sidebar-avatar" aria-hidden="true">
                {DEFAULT_USER_INFO[role].label.slice(0, 1)}
              </div>
              <div className="left-sidebar-identity">
                <strong>{userName}</strong>
                <span>{userIdentifier}</span>
                <StatusBadge label={DEFAULT_USER_INFO[role].label} variant="secondary" />
              </div>
            </div>

            <div className="left-sidebar-section-label">Navigation</div>
            <nav className="left-sidebar-nav" aria-label="Sidebar navigation">
              {sidebarLinks.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.end}
                  className={({ isActive }) =>
                    isActive ? 'left-sidebar-link active' : 'left-sidebar-link'
                  }
                >
                  {link.icon}
                  <span>{link.label}</span>
                </NavLink>
              ))}
            </nav>

            <div className="left-sidebar-footer">
              <LanguageToggle compact />
              <Button variant="outline" size="sm" className="left-sidebar-logout" onClick={logout}>
                <LogOut size={15} aria-hidden="true" /> Logout
              </Button>
            </div>
          </aside>
        ) : (
          <div className="collapsed-sidebar-rail">
            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              onClick={() => setSidebarOpen(true)}
              aria-expanded={false}
              aria-label="Expand sidebar"
              title="Expand sidebar"
            >
              <PanelLeftOpen size={16} aria-hidden="true" />
            </Button>
          </div>
        )}

        <main id="route-main-content" className="route-group-content" tabIndex={-1}>
          <Outlet />
        </main>
      </div>
      <SiteFooter />
    </div>
    </Localized>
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
    <Localized>
    <div className="route-group-shell">
      <main className="route-group-content">
        <section className="route-placeholder" aria-labelledby="route-placeholder-title">
          <PageHeader eyebrow={group} title={title} titleId="route-placeholder-title" />
          <StatusBadge label="Not found" variant="secondary" />
          <p>The page you requested could not be found.</p>
          <Button variant="outline" onClick={() => navigate('/public')}>
            Return to home
          </Button>
        </section>
      </main>
      <SiteFooter />
    </div>
    </Localized>
  )
}

function CasePlaceholder() {
  const { caseId } = useParams()
  return <CaseDetailPage caseId={caseId || 'CASE-2026-024'} />
}

function WorkerRouteGroup() {
  const location = useLocation()
  const navigate = useNavigate()
  const { role, logout } = useAuth()

  if (location.pathname === '/worker/settings') {
    return <Navigate to="/settings" replace />
  }

  if (role !== 'worker') {
    return (
      <Localized>
      <div className="route-group-shell">
        <header className="route-group-header">
          <Link className="route-group-brand" to="/public">
            <span className="brand-mark" aria-hidden="true"><ShieldCheck size={18} /></span>
            <span>Shromik<strong>Shield</strong></span>
          </Link>
          <div className="workspace-role-controls">
            <LanguageToggle compact />
            <StatusBadge label={`Role: ${DEFAULT_USER_INFO[role].label}`} variant="secondary" />
            <Button variant="ghost" size="sm" onClick={logout}>
              <LogOut size={15} aria-hidden="true" /> Logout
            </Button>
          </div>
        </header>
        <main className="route-group-content">
          <section className="route-placeholder" aria-labelledby="worker-permission-title">
            <PageHeader
              eyebrow="Restricted access"
              title="This role cannot open this area"
              titleId="worker-permission-title"
              description="Your current account role does not have permission to view another role's dashboard."
            />
            <StatusBadge label="Access restricted" variant="destructive" />
            <p>Return to your assigned dashboard or log out to sign in with an authorized role.</p>
            <div className="restricted-actions">
              <Button variant="outline" onClick={() => navigate(getRoleHomeRoute(role))}>
                Go to my dashboard
              </Button>
              <Button onClick={logout}>
                Sign in with another account
              </Button>
            </div>
          </section>
        </main>
        <SiteFooter />
      </div>
      </Localized>
    )
  }

  const isKnownWorkerRoute =
    location.pathname === '/worker/report' || location.pathname === '/worker/track'

  return isKnownWorkerRoute ? <App /> : <Navigate to="/worker/report" replace />
}

export default function RouteGroups() {
  return (
    <AuthProvider>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Navigate to="/public" replace />} />
        <Route path="/worker/report" element={<WorkerRouteGroup />} />
        <Route path="/worker/track" element={<WorkerRouteGroup />} />

        <Route path="/worker" element={<RouteGroupLayout group="worker" />}>
          <Route path="reports" element={<MyReportsPage />} />
          <Route path="emergency" element={<EmergencyPage />} />
        </Route>

        <Route element={<RouteGroupLayout group="public" />}>
          <Route path="/public" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage initialMode="login" />} />
          <Route path="/signup" element={<LoginPage initialMode="signup" />} />
        </Route>

        <Route path="/operations" element={<RouteGroupLayout group="operations" />}>
          <Route index element={<OfficerDashboardPage />} />
          <Route path="incidents" element={<AllIncidentsPage />} />
          <Route path="hazard-link" element={<HazardLinkPage />} />
          <Route path="risk-pulse" element={<RiskPulsePage />} />
          <Route path="map" element={<HazardMapPage />} />
          <Route path="recurrence" element={<RecurrenceGuardPage />} />
          <Route path="cases/:caseId" element={<CasePlaceholder />} />
          <Route path="verify" element={<ShieldVerifyPage />} />
          <Route path="settings" element={<Navigate to="/settings" replace />} />
        </Route>

        <Route path="/management" element={<RouteGroupLayout group="management" />}>
          <Route index element={<ManagementDashboardPage />} />
          <Route path="incidents" element={<AllIncidentsPage />} />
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

function ScrollToTop() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [pathname])

  return null
}
