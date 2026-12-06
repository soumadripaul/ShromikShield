import { useState } from 'react'
import { useApp, areas, statuses, officers, staff, floors } from '../store.jsx'
import { Title, Count } from '../ui.jsx'
import { Kpis, open, overdue } from './Officer.jsx'
import { recurring } from './Features.jsx'
import { go, roleName } from '../App.jsx'

const Bars = ({ rows }) => { const max = Math.max(1, ...rows.map((r) => r[1])); return <ul className="space-y-2 mt-3">{rows.map(([n, v], i) => <li key={n} className="grid grid-cols-[7rem_1fr_2rem] gap-2 items-center text-sm"><span>{n}</span><span className="h-3 rounded bg-paper"><span className="grow block h-3 rounded bg-thread" style={{ width: `${(v / max) * 100}%`, animationDelay: `${i * 0.1}s` }}/></span><b>{v}</b></li>)}</ul> }

const median = (a) => { if (!a.length) return 0; const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2 }
const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0)

export function Management() {
  const { t, L, incidents, update, setToast, prefs } = useApp()
  const p = prefs.admin || {}
  const [days, setDays] = useState(p.period ?? '90'), [hover, setHover] = useState(5)
  const [a, setA] = useState({ id: '', officer: officers[0], owner: staff[0] })
  const from = days === 'all' ? '' : new Date(Date.now() - days * 864e5).toISOString().slice(0, 10)
  const list = incidents.filter((i) => i.date >= from)
  const closed = list.filter((i) => !open(i)), assigned = list.filter((i) => i.owner)
  const responses = list.flatMap((i) => { const r = i.log.find((x) => x[0] === 'Investigation started'); return r ? [(new Date(r[1]) - new Date(i.date)) / 864e5] : [] })
  const reopened = (i) => i.log.some((x) => /reopen/i.test(x[0]))
  const repeats = recurring(incidents).flatMap((g) => g.slice(1))
  const months = Array.from({ length: 6 }, (_, k) => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - 5 + k); const key = d.toISOString().slice(0, 7); return [d.toLocaleString(t('en', 'bn'), { month: 'short' }), repeats.filter((i) => i.date.startsWith(key)).length] })
  const max = Math.max(1, ...months.map((m) => m[1]))
  const pts = months.map(([, v], i) => [30 + i * 88, 140 - (v / max) * 120])
  const dist = Object.keys(statuses).map((k, n) => [k, list.filter((i) => i.status === k).length, ['#2f55d4', '#ffc21c', '#b77400', '#13204a', '#12805c'][n]])
  const actives = incidents.filter(open)
  const cur = actives.find((i) => i.id === a.id) || actives[0]
  const late = actives.filter((i) => (Date.now() - new Date(i.date)) / 864e5 > (p.sla ?? 7) && i.status === 'new').length
  let off = 0
  const definitions = [[t('Verified resolution rate', 'যাচাইকৃত সমাধানের হার'), t('Verified closed reports divided by all reports in the period.', 'সময়কালের মোট রিপোর্টের মধ্যে যাচাই করে বন্ধ।')], [t('Median response time', 'সাড়ার মধ্যক সময়'), t('Middle value of days from report to the start of investigation.', 'রিপোর্ট থেকে তদন্ত শুরু পর্যন্ত দিনের মধ্যক।')], [t('Action completion rate', 'কাজ সম্পন্নের হার'), t('Assigned actions marked completed. This is not verified closure.', 'দেওয়া কাজের মধ্যে সম্পন্ন। এটি যাচাইকৃত সমাধান নয়।')], [t('Overdue actions', 'বিলম্বিত কাজ'), t('Open actions past their due date.', 'শেষ তারিখ পেরোনো খোলা কাজ।')]]
  return (<><Title name={t('Management and admin dashboard', 'ব্যবস্থাপনা ও অ্যাডমিন ড্যাশবোর্ড')}>{t('Aggregates from sample data. No individual worker is shown. These are not pilot results.', 'নমুনা ডেটার সমষ্টি। কোনো শ্রমিকের পরিচয় নেই। এগুলো পাইলট ফলাফল নয়।')}</Title>
    <div className="flex flex-wrap gap-2 mb-3">{[['30', t('30 days', '৩০ দিন')], ['90', t('90 days', '৯০ দিন')], ['all', t('All time', 'সব সময়')]].map(([k, n]) => <button key={k} aria-pressed={days === k} className={`btn text-sm ${days === k ? 'btn-main' : 'btn-line'}`} onClick={() => setDays(k)}>{n}</button>)}<button className="btn btn-line text-sm" disabled title="Needs server approval">{t('Compliance export (restricted: needs server approval)', 'কমপ্লায়েন্স এক্সপোর্ট (সীমিত: সার্ভার অনুমোদন লাগবে)')}</button></div>
    <div key={days} className="space-y-3">
      <Kpis items={[[t('Verified resolution rate', 'যাচাইকৃত সমাধানের হার'), pct(closed.length, list.length), '#12805c', '%'], [t('Median response (days)', 'মধ্যক সাড়া (দিন)'), Math.round(median(responses)), '#2f55d4'], [t('Verified closures', 'যাচাইকৃত বন্ধ'), closed.length, '#12805c'], [t('Open cases', 'খোলা কেস'), list.filter(open).length, '#13204a']]}/>
      <Kpis items={[[t('Overdue actions', 'বিলম্বিত কাজ'), list.filter(overdue).length, '#d93a2b'], [t('Action completion rate', 'কাজ সম্পন্নের হার'), pct(assigned.filter((i) => i.actionStatus === 'Action completed' || !open(i)).length, assigned.length), '#b77400', '%'], [t('Protected reports', 'সুরক্ষিত রিপোর্ট'), pct(list.filter((i) => i.anon).length, list.length), '#2f55d4', '%'], [t('Past SLA, unreviewed', 'SLA পেরোনো'), late, '#d93a2b']]}/>
    </div>
    <div className="grid lg:grid-cols-2 gap-4 mt-4">
      <div className="panel lg:col-span-2"><h2 className="text-xl">{t('Recurrence trend', 'পুনরাবৃত্তির প্রবণতা')}: {months[hover][0]}, {months[hover][1]}</h2>
        <svg viewBox="0 0 500 180" className="w-full mt-2" role="img" aria-label={months.map((m) => m.join(' ')).join(', ')}><path className="draw" pathLength="100" d={'M' + pts.join('L')} fill="none" stroke="#2f55d4" strokeWidth="3"/>{pts.map(([x, y], i) => <g key={i} onMouseEnter={() => setHover(i)} onClick={() => setHover(i)} className="cursor-pointer"><circle cx={x} cy={y} r="18" fill="transparent"/><circle cx={x} cy={y} r={hover === i ? 8 : 5} fill={hover === i ? '#ffc21c' : '#13204a'}/><text x={x} y="174" textAnchor="middle" fontSize="12">{months[i][0]}</text></g>)}</svg></div>
      <div className="panel"><h2 className="text-xl">{t('Case status', 'কেসের অবস্থা')}</h2><div className="flex flex-wrap items-center gap-5 mt-3"><svg viewBox="0 0 42 42" className="w-36 -rotate-90" aria-hidden="true">{dist.map(([k, n, c]) => { const v = pct(n, list.length), el = <circle key={k} cx="21" cy="21" r="15.915" fill="none" stroke={c} strokeWidth="7" strokeDasharray={`${v} ${100 - v}`} strokeDashoffset={-off}/>; off += v; return el })}</svg><ul className="text-sm">{dist.map(([k, n, c]) => <li key={k} className="flex items-center gap-2"><span className="size-3 rounded" style={{ background: c }}/>{L(statuses[k])}: {n}</li>)}</ul></div></div>
      <div className="panel"><h2 className="text-xl">{t('By department', 'বিভাগভিত্তিক')}</h2><Bars rows={Object.entries(areas).map(([k, v]) => [L(v), list.filter((i) => i.area === k).length])}/></div>
      <div className="panel !bg-ink text-white"><h2 className="text-xl">{t('SDG 8, Target 8.8 impact metrics', 'SDG ৮.৮ প্রভাব সূচক')}</h2><p className="text-sm text-white/70">{t('Safe and secure working environments. Demo values.', 'নিরাপদ কর্মপরিবেশ। ডেমো মান।')}</p>
        <dl className="mt-3 space-y-2">{[[t('Protected worker voices', 'সুরক্ষিত শ্রমিক কণ্ঠ'), list.filter((i) => i.anon).length], [t('Verified safe closures', 'যাচাইকৃত নিরাপদ সমাধান'), closed.length], [t('Cases reopened', 'পুনরায় খোলা কেস'), list.filter(reopened).length]].map(([n, v]) => <div key={n} className="flex justify-between border-l-4 border-hi pl-3"><dt>{n}</dt><dd className="font-display text-2xl"><Count to={v}/></dd></div>)}</dl></div>
      <div className="panel space-y-2"><h2 className="text-xl">{t('Task assignment', 'কাজ বণ্টন')}</h2>
        {cur ? <><label className="block">{t('Active case', 'চলমান কেস')}<select className="field" value={cur.id} onChange={(e) => setA({ ...a, id: e.target.value })}>{actives.map((i) => <option key={i.id} value={i.id}>{i.id}: {L([i.en, i.bn]).slice(0, 34)}</option>)}</select></label>
          <label className="block">{t('Safety Officer', 'কর্মকর্তা')}<select className="field" value={a.officer} onChange={(e) => setA({ ...a, officer: e.target.value })}>{officers.map((x) => <option key={x}>{x}</option>)}</select></label>
          <label className="block">{t('Action owner', 'দায়িত্বপ্রাপ্ত')}<select className="field" value={a.owner} onChange={(e) => setA({ ...a, owner: e.target.value })}>{staff.map((x) => <option key={x}>{x}</option>)}</select></label>
          <p className="text-sm">{t('Current: ', 'বর্তমান: ')}{cur.officer || '-'} / {cur.owner || '-'}</p>
          <button className="btn btn-main" onClick={() => { update(cur.id, { officer: a.officer, owner: a.owner }, `Assigned to ${a.officer} and ${a.owner}`); setToast(t('Assigned', 'বণ্টন হয়েছে')) }}>{t('Assign', 'বণ্টন করুন')}</button></> : <p>{t('No active cases.', 'চলমান কেস নেই।')}</p>}</div>
    </div>
    <details className="panel mt-4"><summary className="cursor-pointer font-semibold">{t('Metric definitions', 'সূচকের সংজ্ঞা')}</summary><dl className="mt-3 space-y-2">{definitions.map(([k, v]) => <div key={k}><dt className="font-semibold">{k}</dt><dd className="text-sm">{v}</dd></div>)}</dl></details></>)
}

export function Settings() {
  const { t, L, user, setUser, lang, setLang, prefs, setPrefs, reset, setToast } = useApp()
  const role = user.role
  const base = { name: user.name, email: user.email || '', facility: user.facility || 'DEMO-A (Gazipur)', lang, emergency: true, caseAlerts: true }
  const defaults = { worker: { protected: true, transcriptReview: true, floor: floors[2], department: 'sewing' }, officer: { sort: 'priority', reminder: 2, expand: false }, admin: { period: '90', sla: 7, sensitivity: 'Medium' } }[role]
  const [f, setF] = useState({ ...base, ...defaults, ...prefs[role] })
  const set = (k, v) => setF({ ...f, [k]: v })
  const check = (k, n) => <label key={k} className="flex gap-2"><input type="checkbox" checked={f[k]} onChange={(e) => set(k, e.target.checked)}/>{n}</label>
  const pick = (k, n, options) => <label className="block">{n}<select className="field" value={f[k]} onChange={(e) => set(k, e.target.value)}>{options.map(([v, x]) => <option key={v} value={v}>{x}</option>)}</select></label>
  const num = (k, n) => <label className="block">{n}<input type="number" min="1" max="60" required className="field" value={f[k]} onChange={(e) => set(k, +e.target.value)}/></label>
  const save = (e) => { e.preventDefault(); const { name, email, facility, lang: l, ...mine } = f; setUser({ ...user, name, email, facility }); setLang(l); setPrefs({ ...prefs, [role]: { ...mine, ...(role === 'worker' ? {} : {}) } }); setToast(t('Settings saved on this device', 'এই ডিভাইসে সংরক্ষিত')) }
  const restore = () => { const next = { ...prefs }; delete next[role]; setPrefs(next); setF({ ...base, ...defaults }); setToast(t('Settings reset', 'সেটিংস রিসেট')) }
  return (<><Title name={t('Profile and settings', 'প্রোফাইল ও সেটিংস')}/>
    <form onSubmit={save} className="grid lg:grid-cols-2 gap-4 items-start">
      <div className="panel space-y-3"><h2 className="text-xl">{t('Common', 'সাধারণ')}</h2>
        <label className="block">{t('Display name', 'প্রদর্শিত নাম')}<input required className="field" value={f.name} onChange={(e) => set('name', e.target.value)}/></label>
        <label className="block">{t('Workspace email', 'ওয়ার্কস্পেস ইমেইল')}<input type="email" className="field" value={f.email} onChange={(e) => set('email', e.target.value)}/></label>
        {pick('facility', t('Assigned facility', 'নির্ধারিত কারখানা'), ['DEMO-A (Gazipur)', 'DEMO-B (Savar)'].map((x) => [x, x]))}
        {pick('lang', t('Language', 'ভাষা'), [['en', 'English'], ['bn', 'বাংলা']])}
        {check('emergency', t('Emergency alert preference', 'জরুরি সতর্কতার পছন্দ'))}{check('caseAlerts', t('Case status notification preference', 'কেস অবস্থার নোটিফিকেশন পছন্দ'))}
        <p className="text-sm text-ink/60">{t('Preferences only. No notifications are delivered.', 'শুধু পছন্দ। কোনো নোটিফিকেশন পাঠানো হয় না।')}</p></div>
      <div className="panel space-y-3"><h2 className="text-xl">{L(roleName[role])} {t('settings', 'সেটিংস')}</h2>
        {role === 'worker' && <>{check('protected', t('Protected reporting by default', 'ডিফল্টে সুরক্ষিত রিপোর্টিং'))}{check('transcriptReview', t('Prefer reviewing Bangla transcript', 'বাংলা ট্রান্সক্রিপ্ট যাচাই পছন্দ'))}{pick('floor', t('Default floor', 'ডিফল্ট তলা'), floors.map((x) => [x, x]))}{pick('department', t('Default department', 'ডিফল্ট বিভাগ'), Object.entries(areas).map(([k, v]) => [k, L(v)]))}</>}
        {role === 'officer' && <>{pick('sort', t('Default queue sorting', 'ডিফল্ট সাজানো'), [['priority', t('Priority', 'অগ্রাধিকার')], ['date', t('Newest', 'নতুন আগে')]])}{num('reminder', t('Overdue reminder window (days)', 'রিমাইন্ডার (দিন)'))}{check('expand', t('Expand HazardLink evidence', 'HazardLink প্রমাণ খোলা রাখুন'))}</>}
        {role === 'admin' && <>{pick('period', t('Default analytics period', 'ডিফল্ট সময়কাল'), [['30', '30'], ['90', '90'], ['all', t('All', 'সব')]])}{num('sla', t('Escalation SLA threshold (days)', 'SLA সীমা (দিন)'))}{pick('sensitivity', t('RecurrenceGuard sensitivity preference', 'RecurrenceGuard সেনসিটিভিটি'), ['Low', 'Medium', 'High'].map((x) => [x, x]))}</>}
        <button className="btn btn-main">{t('Save preferences', 'পছন্দ সংরক্ষণ')}</button></div>
    </form>
    <div className="flex flex-wrap gap-3 mt-4"><button className="btn btn-line" onClick={restore}>{t('Reset settings', 'সেটিংস রিসেট')}</button><button className="btn btn-line" onClick={reset}>{t('Reset demo data', 'ডেমো ডেটা রিসেট')}</button><button className="btn btn-line" onClick={() => { setUser(null); go('login') }}>{t('Log out', 'লগ আউট')}</button></div></>)
}
