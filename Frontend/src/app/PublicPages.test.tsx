import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { beforeEach, describe, expect, it } from 'vitest'
import { LandingPage } from './PublicPages'
import { I18nProvider, LanguageToggle } from '@/i18n/I18nContext'

describe('LandingPage', () => {
  beforeEach(() => window.localStorage.setItem('shromikshield-language', 'en'))

  it('shows the complete signature feature set without an SDG block', () => {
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
    expect(screen.queryByText(/UN SDG/i)).not.toBeInTheDocument()
  })

  it('keeps the removed hero label and alignment heading absent in both languages', async () => {
    window.localStorage.setItem('shromikshield-language', 'bn')
    const user = userEvent.setup()

    render(
      <I18nProvider>
        <MemoryRouter>
          <LanguageToggle />
          <LandingPage />
        </MemoryRouter>
      </I18nProvider>,
    )

    expect(screen.queryByText('বাংলাদেশের তৈরি পোশাক কারখানার কর্মক্ষেত্র নিরাপত্তা প্ল্যাটফর্ম')).not.toBeInTheDocument()
    expect(screen.queryByText('সামাজিক প্রভাবের সামঞ্জস্য')).not.toBeInTheDocument()
    expect(screen.queryByText(/টেকসই উন্নয়ন লক্ষ্যমাত্রা/)).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'English' }))
    expect(screen.queryByText('Bangladesh RMG Workplace Safety Platform')).not.toBeInTheDocument()
    expect(screen.queryByText('Social-impact alignment')).not.toBeInTheDocument()
    expect(screen.queryByText(/UN SDG/i)).not.toBeInTheDocument()
  })
})
