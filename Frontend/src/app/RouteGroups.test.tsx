import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { MemoryRouter } from 'react-router'
import RouteGroups from './RouteGroups'

beforeEach(() => {
  window.localStorage.clear()
})

afterEach(() => {
  cleanup()
})

describe('role route guard', () => {
  it('opens the landing page first without SafeVoice Portal link and lets visitors navigate to login and sign up', async () => {
    const user = userEvent.setup()

    render(
      <MemoryRouter initialEntries={['/']}>
        <RouteGroups />
      </MemoryRouter>,
    )

    expect(screen.getByRole('heading', { name: 'Every voice. Every hazard. Every life.' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /SafeVoice Portal/i })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Open SafeVoice/i })).not.toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: 'Sign up' }).length).toBeGreaterThanOrEqual(1)
    await user.click(screen.getAllByRole('button', { name: 'Login' })[0])
    expect(screen.getByRole('heading', { name: 'Sign in' })).toBeInTheDocument()
  })

  it('allows Safety Officer and Admin to login using demo credentials and logout clears credential cache', async () => {
    const user = userEvent.setup()

    render(
      <MemoryRouter initialEntries={['/login']}>
        <RouteGroups />
      </MemoryRouter>,
    )

    // Login as Safety Officer using demo credentials
    await user.click(screen.getByRole('button', { name: /Safety Officer/i }))
    await user.click(screen.getByRole('button', { name: 'Sign in to workspace' }))

    expect(await screen.findByLabelText('Workspace quick navigation')).toBeInTheDocument()
    expect(window.localStorage.getItem('shromikshield-demo-role')).toBe('officer')
    expect(screen.getByRole('navigation', { name: 'Sidebar navigation' })).toBeInTheDocument()

    // Logout clears credential cache and returns to login
    await user.click(screen.getByRole('button', { name: 'Logout' }))
    expect(await screen.findByRole('heading', { name: 'Sign in' })).toBeInTheDocument()
    expect(window.localStorage.getItem('shromikshield-demo-role')).toBeNull()
    expect(window.localStorage.getItem('shromikshield-user-email')).toBeNull()

    // Login as Admin using demo credentials
    await user.click(screen.getByRole('button', { name: /Admin/i }))
    await user.click(screen.getByRole('button', { name: 'Sign in to workspace' }))

    expect(await screen.findByLabelText('Workspace quick navigation')).toBeInTheDocument()
    expect(window.localStorage.getItem('shromikshield-demo-role')).toBe('admin')
  })

  it('renders role-specific settings in the left sidebar only and allows toggling the left sidebar', async () => {
    const user = userEvent.setup()
    window.localStorage.setItem('shromikshield-demo-role', 'officer')

    render(
      <MemoryRouter initialEntries={['/operations']}>
        <RouteGroups />
      </MemoryRouter>,
    )

    const topNav = screen.getByRole('navigation', { name: 'operations pages' })
    const sidebarNav = screen.getByRole('navigation', { name: 'Sidebar navigation' })

    expect(topNav).not.toHaveTextContent('Settings')
    expect(sidebarNav).toHaveTextContent('Settings')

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
      <MemoryRouter initialEntries={['/worker/report']}>
        <RouteGroups />
      </MemoryRouter>,
    )

    const topNav = screen.getByRole('navigation', { name: 'Worker navigation' })
    const leftSidebar = screen.getByLabelText('Worker sidebar navigation')

    expect(topNav).not.toHaveTextContent('সেটিংস')
    expect(leftSidebar).toHaveTextContent('সেটিংস (Settings)')
    expect(screen.getByText('এখনই বিপদে আছেন?')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Close sidebar' }))
    expect(screen.queryByLabelText('Worker sidebar navigation')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Expand sidebar' }))
    expect(screen.getByLabelText('Worker sidebar navigation')).toBeInTheDocument()
  })

  it('blocks a worker from a direct management URL', () => {
    window.localStorage.setItem('shromikshield-demo-role', 'worker')

    render(
      <MemoryRouter initialEntries={['/management']}>
        <RouteGroups />
      </MemoryRouter>,
    )

    expect(screen.getByText('This role cannot open this area')).toBeInTheDocument()
  })

  it('blocks a worker from direct operations URLs', () => {
    window.localStorage.setItem('shromikshield-demo-role', 'worker')

    render(
      <MemoryRouter initialEntries={['/operations/hazard-link']}>
        <RouteGroups />
      </MemoryRouter>,
    )

    expect(screen.getByText('This role cannot open this area')).toBeInTheDocument()
  })

  it('isolates each role to its own dashboard and blocks access to other roles', () => {
    // Safety officer can open /operations/cases/...
    window.localStorage.setItem('shromikshield-demo-role', 'officer')
    const { unmount: unmountOfficer } = render(
      <MemoryRouter initialEntries={['/operations/cases/CASE-2026-024']}>
        <RouteGroups />
      </MemoryRouter>,
    )
    expect(screen.getByLabelText('Inspection note')).toBeEnabled()
    expect(screen.getByRole('button', { name: 'Save assignment' })).toBeEnabled()
    expect(screen.queryByLabelText('Role')).not.toBeInTheDocument()
    unmountOfficer()

    // Safety officer cannot open /management or /worker/report
    const { unmount: unmountOfficerMgmt } = render(
      <MemoryRouter initialEntries={['/management']}>
        <RouteGroups />
      </MemoryRouter>,
    )
    expect(screen.getByText('This role cannot open this area')).toBeInTheDocument()
    unmountOfficerMgmt()

    const { unmount: unmountOfficerWorker } = render(
      <MemoryRouter initialEntries={['/worker/report']}>
        <RouteGroups />
      </MemoryRouter>,
    )
    expect(screen.getByText('This role cannot open this area')).toBeInTheDocument()
    unmountOfficerWorker()

    // Admin cannot open /operations or /worker/report
    window.localStorage.setItem('shromikshield-demo-role', 'admin')
    const { unmount: unmountAdminOps } = render(
      <MemoryRouter initialEntries={['/operations']}>
        <RouteGroups />
      </MemoryRouter>,
    )
    expect(screen.getByText('This role cannot open this area')).toBeInTheDocument()
    unmountAdminOps()

    render(
      <MemoryRouter initialEntries={['/worker/report']}>
        <RouteGroups />
      </MemoryRouter>,
    )
    expect(screen.getByText('This role cannot open this area')).toBeInTheDocument()
  })
})
