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

  it('renders role-specific settings pages from navbar or right sidebar', async () => {
    const user = userEvent.setup()
    window.localStorage.setItem('shromikshield-demo-role', 'officer')

    render(
      <MemoryRouter initialEntries={['/operations']}>
        <RouteGroups />
      </MemoryRouter>,
    )

    const sidebarNav = screen.getByRole('navigation', { name: 'Sidebar navigation' })
    expect(sidebarNav).toBeInTheDocument()

    await user.click(screen.getAllByRole('link', { name: 'Settings' })[0])
    expect(screen.getByRole('heading', { name: 'Safety Officer Settings' })).toBeInTheDocument()
    expect(screen.getByText('Safety Officer Workflow Settings')).toBeInTheDocument()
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

  it('grants safety officer both case management and ShieldVerify controls, and admin full authority', async () => {
    const user = userEvent.setup()
    window.localStorage.setItem('shromikshield-demo-role', 'officer')

    render(
      <MemoryRouter initialEntries={['/operations/cases/CASE-2026-024']}>
        <RouteGroups />
      </MemoryRouter>,
    )

    expect(screen.getByLabelText('Inspection note')).toBeEnabled()
    expect(screen.getByRole('button', { name: 'Save assignment' })).toBeEnabled()

    await user.selectOptions(screen.getByLabelText('Role'), 'admin')
    expect(screen.getByLabelText('Inspection note')).toBeEnabled()
    expect(screen.getByRole('button', { name: 'Save assignment' })).toBeEnabled()
  })
})
