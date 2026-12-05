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

describe('preview route guard', () => {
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

  it('updates case action permissions when the preview role changes', async () => {
    const user = userEvent.setup()
    window.localStorage.setItem('shromikshield-demo-role', 'officer')

    render(
      <MemoryRouter initialEntries={['/operations/cases/CASE-2026-024']}>
        <RouteGroups />
      </MemoryRouter>,
    )

    expect(screen.getByLabelText('Verifier inspection note')).toBeDisabled()
    await user.selectOptions(screen.getByLabelText('Preview role'), 'verifier')
    expect(screen.getByLabelText('Verifier inspection note')).toBeEnabled()
    expect(screen.getByRole('button', { name: 'Save assignment' })).toBeDisabled()
  })
})
