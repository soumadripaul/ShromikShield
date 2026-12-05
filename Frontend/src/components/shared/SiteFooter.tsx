import { useI18n } from '@/i18n/I18nContext'

export function SiteFooter() {
  const { language } = useI18n()
  const year = new Date().getFullYear()

  return (
    <footer className="site-footer">
      <span>{language === 'bn' ? `© ${year} Terminal_X` : `© ${year} Terminal_X`}</span>
    </footer>
  )
}
