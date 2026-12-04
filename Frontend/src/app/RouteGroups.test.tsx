import { cleanup, render, screen } from '@testing-library/react'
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
})
