import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { LandingPage } from './PublicPages'

describe('LandingPage', () => {
  it('shows the complete signature feature set and an approved SDG context without a derived impact score', () => {
    render(
      <MemoryRouter>
        <LandingPage />
      </MemoryRouter>,
    )

    expect(screen.getByText('RiskPulse')).toBeInTheDocument()
    expect(screen.getByText('RecurrenceGuard')).toBeInTheDocument()
    expect(screen.getByText('HazardMap')).toBeInTheDocument()
    expect(screen.getByText(/UN SDG 8, Target 8.8/i)).toBeInTheDocument()
    expect(screen.getByText(/no SDG score, causal claim or impact indicator is presented/i)).toBeInTheDocument()
  })
})
