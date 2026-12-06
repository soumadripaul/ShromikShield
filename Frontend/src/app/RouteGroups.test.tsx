import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { MemoryRouter } from 'react-router'
import RouteGroups from './RouteGroups'
import { I18nProvider } from '@/i18n/I18nContext'

beforeEach(() => {
  window.localStorage.clear()
  window.localStorage.setItem('shromikshield-language', 'en')
})

function TestApp({ initialEntries }: { initialEntries: string[] }) {
  return (
    <I18nProvider>
      <MemoryRouter initialEntries={initialEntries}>
        <RouteGroups />
      </MemoryRouter>
    </I18nProvider>
  )
}

afterEach(() => {
  cleanup()
})

describe('role route guard', () => {
  it('opens the landing page first without SafeVoice Portal link and lets visitors navigate to login and sign up', async () => {
    const user = userEvent.setup()

    render(
      <TestApp initialEntries={['/']} />,
    )

    expect(screen.getByRole('heading', { name: 'Every voice. Every hazard. Every life.' })).toBeInTheDocument()
    expect(screen.queryByText('Bangladesh RMG Workplace Safety Platform')).not.toBeInTheDocument()
    expect(screen.queryByText('Social-impact alignment')).not.toBeInTheDocument()
    expect(screen.queryByText(/UN SDG/i)).not.toBeInTheDocument()
    expect(screen.getByText('Credit: Terminal_X')).toBeInTheDocument()
    expect(screen.getByText(/© \d{4} Terminal_X/)).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /SafeVoice Portal/i })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Open SafeVoice/i })).not.toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: 'Sign up' }).length).toBeGreaterThanOrEqual(1)
    await user.click(screen.getAllByRole('button', { name: 'Login' })[0])
    expect(screen.getByRole('heading', { name: 'Sign in' })).toBeInTheDocument()
  })

  it('allows Safety Officer and Admin to login using their role-specific demo credentials', async () => {
    const user = userEvent.setup()

    render(
      <TestApp initialEntries={['/login']} />,
    )

    // Login as Safety Officer using demo credentials
    await user.click(screen.getByRole('button', { name: /Safety Officer/i }))
    expect(screen.getByRole('button', { name: 'Safety Officer' })).not.toHaveTextContent('Cases & ShieldVerify')
    await user.click(screen.getByRole('button', { name: 'Sign in to workspace' }))

    expect(await screen.findByLabelText('Workspace quick navigation')).toBeInTheDocument()
    expect(window.localStorage.getItem('shromikshield-demo-role')).toBe('officer')
    expect(screen.getByRole('navigation', { name: 'Sidebar navigation' })).toBeInTheDocument()

    // Logout clears credential cache and returns to login
    await user.click(screen.getAllByRole('button', { name: 'Logout' })[0])
    expect(await screen.findByRole('heading', { name: 'Sign in' })).toBeInTheDocument()
    expect(window.localStorage.getItem('shromikshield-demo-role')).toBeNull()
    expect(window.localStorage.getItem('shromikshield-user-email')).toBeNull()

    // Login as Admin using demo credentials
    await user.click(screen.getByRole('button', { name: /Admin/i }))
    await user.click(screen.getByRole('button', { name: 'Sign in to workspace' }))
    expect(await screen.findByText('Enter all required account details, password, and verification code if requested.')).toBeInTheDocument()
    await user.type(screen.getByLabelText('Verification code'), '246810')
    await user.click(screen.getByRole('button', { name: 'Sign in to workspace' }))

    expect(await screen.findByLabelText('Workspace quick navigation')).toBeInTheDocument()
    expect(window.localStorage.getItem('shromikshield-demo-role')).toBe('admin')
  })

  it('signs workers in with a Worker ID and shows the ID on their dashboard', async () => {
    const user = userEvent.setup()

    render(
      <TestApp initialEntries={['/login']} />,
    )

    await user.click(screen.getByRole('button', { name: 'Worker' }))
    expect(screen.getByLabelText('Worker ID')).toHaveValue('WRK-1001')
    expect(screen.queryByLabelText('Email address')).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Sign in to workspace' }))

    expect(await screen.findByText('WRK-1001')).toBeInTheDocument()
    expect(window.localStorage.getItem('shromikshield-worker-id')).toBe('WRK-1001')
    expect(window.localStorage.getItem('shromikshield-user-email')).toBeNull()
  })

  it('signs workers up using a Worker ID rather than an email', async () => {
    const user = userEvent.setup()

    render(
      <TestApp initialEntries={['/signup']} />,
    )

    expect(screen.getByLabelText('Worker ID')).toBeInTheDocument()
    expect(screen.queryByLabelText('Email address')).not.toBeInTheDocument()
    await user.type(screen.getByLabelText('Full name'), 'Worker Demo')
    await user.type(screen.getByLabelText('Worker ID'), 'wrk-2042')
    await user.type(screen.getByLabelText('Password'), 'worker2042')
    await user.click(screen.getByRole('button', { name: 'Create worker account' }))

    expect(await screen.findByText('WRK-2042')).toBeInTheDocument()
    expect(window.localStorage.getItem('shromikshield-worker-id')).toBe('WRK-2042')
    expect(window.localStorage.getItem('shromikshield-user-email')).toBeNull()
  })

  it('requires and stores both officer identifiers at sign-up', async () => {
    const user = userEvent.setup()

    render(
      <TestApp initialEntries={['/signup']} />,
    )

    await user.click(screen.getByRole('button', { name: 'Safety Officer' }))
    expect(screen.getByLabelText('Email address')).toBeInTheDocument()
    expect(screen.getByLabelText('Officer ID')).toBeInTheDocument()
    expect(screen.queryByLabelText('Worker ID')).not.toBeInTheDocument()

    await user.type(screen.getByLabelText('Full name'), 'Officer Demo')
    await user.type(screen.getByLabelText('Email address'), 'safety.officer@shromikshield.org')
    await user.type(screen.getByLabelText('Officer ID'), 'off-2042')
    await user.type(screen.getByLabelText('Password'), 'officer2042')
    await user.click(screen.getByRole('button', { name: /Create safety officer account/i }))

    expect(await screen.findByLabelText('Workspace quick navigation')).toBeInTheDocument()
    expect(window.localStorage.getItem('shromikshield-demo-role')).toBe('officer')
    expect(window.localStorage.getItem('shromikshield-officer-id')).toBe('OFF-2042')
    expect(window.localStorage.getItem('shromikshield-user-email')).toBe('safety.officer@shromikshield.org')
  })

  it('offers password help for an officer and explains the demo recovery boundary', async () => {
    const user = userEvent.setup()

    render(
      <TestApp initialEntries={['/login']} />,
    )

    await user.click(screen.getByRole('button', { name: 'Safety Officer' }))
    await user.click(screen.getByRole('button', { name: 'Forgot password?' }))
    expect(screen.getByRole('heading', { name: 'Forgot password' })).toBeInTheDocument()
    expect(screen.getByLabelText('Email address')).toBeInTheDocument()
    expect(screen.getByLabelText('Officer ID')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Get password help' }))
    expect(screen.getByText(/Password recovery is not connected in this demo/)).toBeInTheDocument()
  })

  it('renders role-specific settings in the left sidebar only and allows toggling the left sidebar', async () => {
    const user = userEvent.setup()
    window.localStorage.setItem('shromikshield-demo-role', 'officer')

    render(
      <TestApp initialEntries={['/operations']} />,
    )

    const topNav = screen.getByRole('navigation', { name: 'operations pages' })
    const sidebarNav = screen.getByRole('navigation', { name: 'Sidebar navigation' })
    const sidebar = screen.getByLabelText('Workspace quick navigation')

    expect(screen.getByText('Credit: Terminal_X')).toBeInTheDocument()
    expect(topNav).not.toHaveTextContent('Settings')
    expect(topNav).toHaveTextContent('Officer dashboard')
    expect(topNav).toHaveTextContent('All incidents')
    expect(topNav).toHaveTextContent('Case management')
    expect(topNav).toHaveTextContent('Hazard map')
    expect(topNav).not.toHaveTextContent('HazardLink')
    expect(topNav).not.toHaveTextContent('RiskPulse')
    expect(topNav).not.toHaveTextContent('RecurrenceGuard')
    expect(topNav).not.toHaveTextContent('ShieldVerify')
    expect(sidebarNav).toHaveTextContent('HazardLink')
    expect(sidebarNav).toHaveTextContent('RiskPulse')
    expect(sidebarNav).toHaveTextContent('RecurrenceGuard')
    expect(sidebarNav).toHaveTextContent('ShieldVerify')
    expect(sidebarNav).toHaveTextContent('Settings')
    expect(within(sidebar).queryByRole('link', { name: /ShromikShield/i })).not.toBeInTheDocument()
    expect(screen.queryByText(/Static demo workspace/)).not.toBeInTheDocument()

    // Toggle sidebar closed and expanded again
    await user.click(screen.getByRole('button', { name: 'Close sidebar' }))
    expect(screen.queryByRole('navigation', { name: 'Sidebar navigation' })).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Expand sidebar' }))
    expect(screen.getByRole('navigation', { name: 'Sidebar navigation' })).toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: 'Settings' }))
    expect(screen.getByRole('heading', { name: 'Safety Officer Settings' })).toBeInTheDocument()
    expect(screen.getByText('Safety Officer Workflow Settings')).toBeInTheDocument()
  })

  it('keeps worker settings in left sidebar, extra features in right rail, and supports sidebar toggle', async () => {
    const user = userEvent.setup()
    window.localStorage.setItem('shromikshield-demo-role', 'worker')

    render(
      <TestApp initialEntries={['/worker/report']} />,
    )

    const topNav = screen.getByRole('navigation', { name: 'Worker navigation' })
    const leftSidebar = screen.getByLabelText('Worker sidebar navigation')

    expect(screen.getByText('Credit: Terminal_X')).toBeInTheDocument()
    expect(screen.getByText('Worker (Dhaka Unit A)')).toBeInTheDocument()
    expect(screen.getByText('WRK-1001')).toBeInTheDocument()
    expect(topNav).not.toHaveTextContent('Settings')
    expect(leftSidebar).toHaveTextContent('New report')
    expect(leftSidebar).toHaveTextContent('Find report')
    expect(leftSidebar).toHaveTextContent('Settings')
    expect(screen.getByText('Are you in immediate danger?')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Close sidebar' }))
    expect(screen.queryByLabelText('Worker sidebar navigation')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Expand sidebar' }))
    expect(screen.getByLabelText('Worker sidebar navigation')).toBeInTheDocument()

    const expandedSidebar = screen.getByLabelText('Worker sidebar navigation')
    await user.click(within(expandedSidebar).getByRole('button', { name: 'Find report' }))
    expect(within(screen.getByRole('main')).getByRole('heading', { name: 'Find report' })).toBeInTheDocument()

    await user.click(within(expandedSidebar).getByRole('button', { name: 'New report' }))
    expect(
      within(screen.getByRole('region', { name: 'Tell us what happened' })).getByRole('heading', {
        name: 'Tell us what happened',
      }),
    ).toBeInTheDocument()

    await user.click(within(expandedSidebar).getByRole('button', { name: 'Settings' }))
    expect(screen.getByRole('heading', { name: 'Worker Settings' })).toBeInTheDocument()
    const workerSettingsNav = screen.getByRole('navigation', { name: 'Sidebar navigation' })
    expect(workerSettingsNav).toHaveTextContent('New report')
    expect(workerSettingsNav).toHaveTextContent('Find report')
  })

  it('blocks a worker from a direct management URL', () => {
    window.localStorage.setItem('shromikshield-demo-role', 'worker')

    render(
      <TestApp initialEntries={['/management']} />,
    )

    expect(screen.getByText('This role cannot open this area')).toBeInTheDocument()
  })

  it('blocks a worker from direct operations URLs', () => {
    window.localStorage.setItem('shromikshield-demo-role', 'worker')

    render(
      <TestApp initialEntries={['/operations/hazard-link']} />,
    )

    expect(screen.getByText('This role cannot open this area')).toBeInTheDocument()
  })

  it('exposes the dedicated worker reports and emergency routes without weakening role access', () => {
    window.localStorage.setItem('shromikshield-demo-role', 'worker')
    const { unmount } = render(<TestApp initialEntries={['/worker/reports']} />)
    expect(screen.getByRole('heading', { name: 'My reports' })).toBeInTheDocument()
    expect(screen.getAllByRole('link', { name: 'Emergency' }).length).toBeGreaterThanOrEqual(1)
    unmount()

    render(<TestApp initialEntries={['/worker/emergency']} />)
    expect(screen.getByRole('heading', { name: 'Emergency' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Call 999' })).toHaveAttribute('href', 'tel:999')
  })

  it('provides officer-only incident, RiskPulse, recurrence, and verification routes', () => {
    window.localStorage.setItem('shromikshield-demo-role', 'officer')
    const routes = [
      ['/operations/incidents', 'All incidents'],
      ['/operations/risk-pulse', 'RiskPulse'],
      ['/operations/recurrence', 'RecurrenceGuard'],
      ['/operations/verify', 'ShieldVerify'],
    ] as const

    routes.forEach(([route, heading]) => {
      const view = render(<TestApp initialEntries={[route]} />)
      expect(screen.getByRole('heading', { name: heading })).toBeInTheDocument()
      view.unmount()
    })
  })

  it('renders the new worker and incident pages without mixing English into Bangla navigation', () => {
    window.localStorage.setItem('shromikshield-language', 'bn')
    window.localStorage.setItem('shromikshield-demo-role', 'worker')
    const workerView = render(<TestApp initialEntries={['/worker/reports']} />)
    expect(screen.getByRole('heading', { name: 'আমার রিপোর্টসমূহ' })).toBeInTheDocument()
    expect(screen.getAllByText('জরুরি সহায়তা').length).toBeGreaterThanOrEqual(1)
    expect(screen.queryByRole('heading', { name: 'My reports' })).not.toBeInTheDocument()
    workerView.unmount()

    window.localStorage.setItem('shromikshield-demo-role', 'admin')
    render(<TestApp initialEntries={['/management/incidents']} />)
    expect(screen.getByRole('heading', { name: 'সব ঘটনা' })).toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: 'অ্যাডমিন পৃষ্ঠা' })).toHaveTextContent('অ্যাডমিন কনসোল')
    expect(screen.queryByRole('heading', { name: 'All incidents' })).not.toBeInTheDocument()
  })

  it('isolates each role to its own dashboard and blocks access to other roles', () => {
    // Safety officer can open /operations/cases/...
    window.localStorage.setItem('shromikshield-demo-role', 'officer')
    const { unmount: unmountOfficer } = render(
      <TestApp initialEntries={['/operations/cases/CASE-2026-024']} />,
    )
    expect(screen.getByLabelText('Inspection note')).toBeEnabled()
    expect(screen.getByRole('button', { name: 'Save assignment' })).toBeEnabled()
    expect(screen.queryByLabelText('Role')).not.toBeInTheDocument()
    unmountOfficer()

    // Safety officer cannot open /management or /worker/report
    const { unmount: unmountOfficerMgmt } = render(
      <TestApp initialEntries={['/management']} />,
    )
    expect(screen.getByText('This role cannot open this area')).toBeInTheDocument()
    unmountOfficerMgmt()

    const { unmount: unmountOfficerWorker } = render(
      <TestApp initialEntries={['/worker/report']} />,
    )
    expect(screen.getByText('This role cannot open this area')).toBeInTheDocument()
    unmountOfficerWorker()

    // Admin is limited to Admin console, All incidents, and Settings.
    window.localStorage.setItem('shromikshield-demo-role', 'admin')
    const { unmount: unmountAdminCase } = render(
      <TestApp initialEntries={['/operations/cases/CASE-2026-024']} />,
    )
    expect(screen.getByText('This role cannot open this area')).toBeInTheDocument()
    expect(screen.getByText('Credit: Terminal_X')).toBeInTheDocument()
    unmountAdminCase()

    const { unmount: unmountAdminManagement } = render(
      <TestApp initialEntries={['/management']} />,
    )
    expect(screen.getByRole('heading', { name: 'Management & Impact Dashboard' })).toBeInTheDocument()
    expect(screen.getByText('Credit: Terminal_X')).toBeInTheDocument()
    const adminTopNav = screen.getByRole('navigation', { name: 'management pages' })
    expect(adminTopNav).toHaveTextContent('Admin console')
    expect(adminTopNav).toHaveTextContent('All incidents')
    expect(adminTopNav).not.toHaveTextContent('Officer dashboard')
    expect(screen.getByRole('navigation', { name: 'Sidebar navigation' })).toHaveTextContent('Settings')
    expect(screen.queryByText('Operations Queue')).not.toBeInTheDocument()
    expect(screen.queryByText(/SDG|UN SDG/i)).not.toBeInTheDocument()
    unmountAdminManagement()

    render(
      <TestApp initialEntries={['/worker/report']} />,
    )
    expect(screen.getByText('This role cannot open this area')).toBeInTheDocument()
  })
})
