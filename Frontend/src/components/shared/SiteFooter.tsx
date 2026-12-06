import { useI18n } from '@/i18n/I18nContext'

export function SiteFooter() {
  const { language } = useI18n()
  const year = new Date().getFullYear()
  const formattedYear = new Intl.NumberFormat(language === 'bn' ? 'bn-BD' : 'en-GB', { useGrouping: false }).format(year)

  return (
    <footer className="site-footer">
      
      <span>© {formattedYear} {language === 'bn' ? 'টার্মিনাল_এক্স' : 'Terminal_X'}</span>
    </footer>
  )
}
