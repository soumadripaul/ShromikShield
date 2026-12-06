import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import RouteGroups from './app/RouteGroups'
import { I18nProvider } from './i18n/I18nContext'
import '@fontsource/hind-siliguri/400.css'
import '@fontsource/hind-siliguri/500.css'
import '@fontsource/hind-siliguri/600.css'
import '@fontsource/anek-bangla/600.css'
import '@fontsource/anek-bangla/700.css'
import './index.css'
import './reference-theme.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <I18nProvider>
      <BrowserRouter>
        <RouteGroups />
      </BrowserRouter>
    </I18nProvider>
  </StrictMode>,
)
