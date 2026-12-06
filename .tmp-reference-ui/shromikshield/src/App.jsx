import { useEffect, useState } from 'react'
import { useApp } from './store.jsx'
import Landing from './pages/Landing.jsx'
import Auth from './pages/Auth.jsx'
import { Report, Track, Emergency } from './pages/Worker.jsx'
import { Overview, Case } from './pages/Officer.jsx'
import { Link, Risk, MapView, Recurrence } from './pages/Features.jsx'
import { Management, Settings } from './pages/Manage.jsx'

export const go = (p) => { location.hash = '/' + p }
export const Shield = () => <svg width="22" height="24" viewBox="0 0 22 24" aria-hidden="true"><path d="M11 1l10 4v7c0 6-4 9-10 11C5 21 1 18 1 12V5z" fill="#ffc21c"/></svg>
export const LangBtn = () => { const { lang, setLang } = useApp(); return <button type="button" className="rounded-full border border-current px-3 py-1 text-sm" onClick={() => setLang(lang === 'en' ? 'bn' : 'en')}>{lang === 'en' ? 'বাংলা' : 'English'}</button> }

const routes = {
  report: [Report, 'worker', 'SafeVoice', 'SafeVoice'], track: [Track, 'worker', 'Track report', 'রিপোর্ট ট্র্যাক'], emergency: [Emergency, 'worker', 'Emergency', 'জরুরি সহায়তা'],
  overview: [Overview, 'officer', 'Dashboard', 'ড্যাশবোর্ড'], link: [Link, 'officer', 'HazardLink AI', 'HazardLink AI'], risk: [Risk, 'officer', 'RiskPulse', 'RiskPulse'], map: [MapView, 'officer', 'HazardMap', 'HazardMap'], recurrence: [Recurrence, 'officer', 'RecurrenceGuard', 'RecurrenceGuard'], case: [Case, 'officer', 'Cases and ShieldVerify', 'কেস ও ShieldVerify'],
  analytics: [Management, 'admin', 'Management', 'ব্যবস্থাপনা'],
  settings: [Settings, 'any', 'Profile and settings', 'প্রোফাইল ও সেটিংস'],
}
export const home = { worker: 'report', officer: 'overview', admin: 'analytics' }
export const roleName = { worker: ['Worker', 'শ্রমিক'], officer: ['Safety Officer', 'নিরাপত্তা কর্মকর্তা'], admin: ['Admin', 'অ্যাডমিন'] }
const read = () => location.hash.replace(/^#\/?/, '')

function Notice({ code, text, to, label }) {
  return (<div className="min-h-screen grid place-items-center text-center p-6 bg-ink text-white"><div><div className="hazard h-4 w-64 mx-auto rounded"/><p className="pop font-display text-7xl mt-4">{code}</p><p>{text}</p><a href={'#/' + to} className="btn btn-hi inline-block mt-5">{label}</a></div></div>)
}

export default function App() {
  const { t, L, user, setUser } = useApp()
  const [path, setPath] = useState(read)
  useEffect(() => { const on = () => { setPath(read()); scrollTo(0, 0) }; addEventListener('hashchange', on); return () => removeEventListener('hashchange', on) }, [])
  if (path === '' || ['features', 'impact', 'pricing'].includes(path)) return <Landing section={path}/>
  if (path === 'login' || path === 'register') return <Auth key={path} mode={path}/>
  const route = routes[path]
  if (!route) return <Notice code="404" text={t('This area is not on the factory map.', 'এই জায়গাটি ম্যাপে নেই।')} to="" label={t('Back to home', 'হোমে ফিরুন')}/>
  const [Page, role] = route
  if (!user || !home[user.role]) return <Auth key={path} mode="login" want={role === 'any' ? undefined : role} next={path}/>
  if (role !== 'any' && user.role !== role) return <Notice code="403" text={t(`Restricted: this page is for the ${roleName[role][0]} role.`, `প্রবেশ সীমিত: এই পাতা ${roleName[role][1]} ভূমিকার জন্য।`)} to={home[user.role]} label={t('Go to my dashboard', 'আমার ড্যাশবোর্ডে যান')}/>
  const nav = Object.entries(routes).filter(([, r]) => r[1] === user.role || r[1] === 'any')
  const logout = () => { setUser(null); go('login') }
  return (
    <div className="min-h-screen lg:flex">
      <aside className="bg-ink text-white lg:w-60 lg:h-screen sticky top-0 z-30 flex flex-col p-3 gap-3 shrink-0">
        <div className="flex items-center justify-between gap-2"><a href="#/" className="font-display text-xl flex items-center gap-2"><Shield/>ShromikShield</a><span className="lg:hidden flex gap-2 items-center"><LangBtn/><button className="text-sm underline" onClick={logout}>{t('Log out', 'লগ আউট')}</button></span></div>
        <p className="hidden lg:block text-sm text-white/60">{user.name}, {L(roleName[user.role])}</p>
        <nav aria-label="Dashboard" className="flex lg:flex-col gap-1 overflow-x-auto">
          {nav.map(([k, r]) => <a key={k} href={'#/' + k} aria-current={k === path ? 'page' : undefined} className={`whitespace-nowrap rounded-lg px-3 py-2 text-sm transition-all ${k === path ? 'bg-hi text-ink font-semibold' : 'hover:bg-white/10 hover:translate-x-1'}`}>{L([r[2], r[3]])}</a>)}
        </nav>
        <div className="hidden lg:flex mt-auto items-center gap-3"><LangBtn/><button className="text-sm underline" onClick={logout}>{t('Log out', 'লগ আউট')}</button></div>
      </aside>
      <div className="flex-1 min-w-0">
        <p className="bg-hi/30 text-center text-xs px-3 py-1">{t('Static demo. Sign-in, data and AI results are simulated.', 'স্ট্যাটিক ডেমো। লগ ইন, ডেটা ও AI ফলাফল কাল্পনিক।')}</p>
        <main key={path} className="enter p-4 sm:p-7 max-w-6xl mx-auto"><Page/></main>
        {user.role === 'worker' && <a href="tel:999" className="lg:hidden sticky bottom-0 z-20 block text-center bg-alarm text-white font-semibold py-3">{t('Immediate danger? Move to safety, then call 999', 'বিপদে আছেন? নিরাপদে যান, তারপর ৯৯৯ এ কল করুন')}</a>}
      </div>
    </div>
  )
}
