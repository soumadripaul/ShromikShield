import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { I18nProvider, LanguageToggle, Localized } from './I18nContext'

describe('application language', () => {
  beforeEach(() => window.localStorage.clear())

  it('defaults to Bangla and switches the localized surface immediately', async () => {
    const user = userEvent.setup()
    render(
      <I18nProvider>
        <LanguageToggle />
        <Localized><h1>Every voice. Every hazard. Every life.</h1></Localized>
      </I18nProvider>,
    )

    expect(screen.getByRole('heading', { name: 'প্রতিটি কণ্ঠ। প্রতিটি ঝুঁকি। প্রতিটি জীবন।' })).toBeInTheDocument()
    expect(document.documentElement.lang).toBe('bn')

    await user.click(screen.getByRole('button', { name: 'English' }))
    expect(screen.getByRole('heading', { name: 'Every voice. Every hazard. Every life.' })).toBeInTheDocument()
    expect(window.localStorage.getItem('shromikshield-language')).toBe('en')
    expect(document.documentElement.lang).toBe('en')
  })

  it('restores a saved English preference', () => {
    window.localStorage.setItem('shromikshield-language', 'en')
    render(
      <I18nProvider>
        <Localized><p>Login</p></Localized>
      </I18nProvider>,
    )
    expect(screen.getByText('Login')).toBeInTheDocument()
    expect(document.documentElement.lang).toBe('en')
  })
})
