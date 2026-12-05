import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { beforeEach, describe, expect, it } from 'vitest'
import { LandingPage } from './PublicPages'
import { I18nProvider } from '@/i18n/I18nContext'

describe('LandingPage', () => {
  beforeEach(() => window.localStorage.setItem('shromikshield-language', 'en'))

  it('shows the complete signature feature set and an approved SDG context without a derived impact score', () => {
    render(
      <I18nProvider>
        <MemoryRouter>
          <LandingPage />
        </MemoryRouter>
      </I18nProvider>,
    )

    expect(screen.getByText('RiskPulse')).toBeInTheDocument()
    expect(screen.getByText('RecurrenceGuard')).toBeInTheDocument()
    expect(screen.getByText('HazardMap')).toBeInTheDocument()
    expect(screen.getByText(/UN SDG 8, Target 8.8/i)).toBeInTheDocument()
    expect(screen.getByText(/no SDG score, causal claim or impact indicator is presented/i)).toBeInTheDocument()
  })
})
