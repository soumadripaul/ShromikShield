import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import RouteGroups from './app/RouteGroups'
import { I18nProvider } from './i18n/I18nContext'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <I18nProvider>
      <BrowserRouter>
        <RouteGroups />
      </BrowserRouter>
    </I18nProvider>
  </StrictMode>,
)
