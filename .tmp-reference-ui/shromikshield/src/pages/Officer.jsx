import { useState } from 'react'
import { useApp, areas, types, statuses, levels, level, score, officers, staff, today, media } from '../store.jsx'
import { Title, Row, Status, Risk, Count, Tick } from '../ui.jsx'
import { recurring } from './Features.jsx'
import { go } from '../App.jsx'

export const open = (i) => i.status !== 'closed'
export const overdue = (i) => open(i) && i.due && i.due < today()
export const Kpis = ({ items }) => <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">{items.map(([n, v, c, u], i) => <div key={n} className="panel enter border-l-4 transition-transform hover:-translate-y-1" style={{ borderLeftColor: c, animationDelay: `${i * 0.08}s` }}><p className="text-sm">{n}</p><p className="font-display text-4xl"><Count to={v} unit={u}/></p></div>)}</div>
const remember = (id) => { try { sessionStorage.setItem('ss-sel', id) } catch { /* optional */ } }
const recall = () => { try { return sessionStorage.getItem('ss-sel') } catch { return null } }
export const openCase = (id) => { remember(id); go('case') }

function Review({ i }) {
  const { t, L, update, setToast, incidents } = useApp()
  const [lv, setLv] = useState(i.override?.level || level(i)), [why, setWhy] = useState(i.override?.evidence || '')
  const rank = { low: 0, medium: 1, high: 2 }
  const suggested = level({ ...i, override: null })
  const lower = rank[lv] < rank[suggested]
  const group = recurring(incidents).find((g) => g.some((x) => x.id === i.id))
  return (<div className="space-y-3">
    {(i.danger || level(i) === 'high') && <p className="rounded-xl bg-alarm text-white p-3 text-sm">{t('Possible immediate danger: isolate the area, inform the fire safety officer and call 999 if needed. Do not wait for scoring.', 'সম্ভাব্য তাৎক্ষণিক বিপদ: এলাকা আলাদা করুন, ফায়ার সেফটি অফিসারকে জানান, প্রয়োজনে ৯৯৯ এ কল করুন। স্কোরের অপেক্ষা করবেন না।')}</p>}
    <div className="grid sm:grid-cols-2 gap-3 text-sm">
      <div className="rounded-xl bg-paper p-3"><b>{t('Original worker submission', 'শ্রমিকের মূল রিপোর্ট')}</b><p>{i.original || L([i.en, i.bn])}</p>{i.transcript && <p>{t('Transcript: ', 'ট্রান্সক্রিপ্ট: ')}{i.transcript}</p>}{media[i.id]?.audio && <audio controls src={media[i.id].audio} className="w-full mt-2"/>}{media[i.id]?.photo && <img src={media[i.id].photo} alt="" className="mt-2 max-h-28 rounded"/>}</div>
      <div className="rounded-xl border border-dashed border-thread p-3"><b>{t('AI-derived output (simulated)', 'AI আউটপুট (কাল্পনিক)')}</b><p>{t('Class: ', 'শ্রেণি: ')}{L(types[i.type])}</p><p>{t('Machine: ', 'মেশিন: ')}{i.asset}</p><p>{group ? t(`${group.length - 1} related reports`, `${group.length - 1}টি সম্পর্কিত রিপোর্ট`) : t('No related report found', 'সম্পর্কিত রিপোর্ট নেই')}</p></div>
    </div>
    <h3 className="text-lg">{t('RiskPulse review aid', 'RiskPulse রিভিউ সহায়ক')}</h3>
    <ul className="space-y-1">{[[t('Severity', 'তীব্রতা'), i.s], [t('Frequency', 'পুনঃঘটন'), i.f], [t('Unresolved duration', 'অমীমাংসিত সময়'), i.u], [t('Exposure', 'ঝুঁকিতে থাকা মানুষ'), i.e]].map(([n, v], k) => <li key={n} className="grid grid-cols-[8rem_1fr_4.5rem] gap-2 items-center text-sm"><span>{n}</span><span className="h-2.5 rounded bg-paper">{v != null && <span className="grow block h-full rounded bg-hi" style={{ width: v + '%', animationDelay: k * 0.1 + 's' }}/>}</span><span>{v ?? t('Unknown', 'অজানা')}</span></li>)}</ul>
    <p className="text-sm">{t(`Suggested priority: ${levels[suggested][0]} (score ${score(i)}). Based on the four factors above.`, `প্রস্তাবিত অগ্রাধিকার: ${levels[suggested][1]} (স্কোর ${score(i)})। উপরের চারটি বিষয়ের ভিত্তিতে।`)}{i.e == null && ' ' + t('Exposure is missing, so confirm it on site.', 'এক্সপোজার তথ্য নেই, সরেজমিনে নিশ্চিত করুন।')}</p>
    <div className="rounded-xl border p-3 space-y-2"><b>{t('Human priority override', 'মানুষের অগ্রাধিকার পরিবর্তন')}</b>
      <div className="flex flex-wrap gap-2">{Object.entries(levels).map(([k, v]) => <button type="button" key={k} aria-pressed={lv === k} className={`rounded-full border px-3 py-1 text-sm ${lv === k ? 'bg-ink text-white' : ''}`} onClick={() => setLv(k)}>{L(v)}</button>)}<button type="button" className="rounded-full bg-alarm text-white px-3 py-1 text-sm" onClick={() => { update(i.id, { danger: true, override: { level: 'high', evidence: 'Escalated' } }, 'Escalated to immediate review'); setLv('high'); setToast(t('Escalated', 'এস্কেলেট করা হয়েছে')) }}>{t('Escalate to immediate review', 'তাৎক্ষণিক রিভিউতে পাঠান')}</button></div>
      <input className="field" aria-label="Evidence" placeholder={lower ? t('Evidence required to lower priority', 'অগ্রাধিকার কমাতে প্রমাণ আবশ্যক') : t('Reason (optional)', 'কারণ (ঐচ্ছিক)')} value={why} onChange={(e) => setWhy(e.target.value)}/>
      <button type="button" className="btn btn-main text-sm" disabled={lower && !why.trim()} onClick={() => { update(i.id, { override: { level: lv, evidence: why }, ...(lv !== 'high' ? { danger: false } : {}) }, `Priority set to ${lv}${why ? `: ${why}` : ''}`); setToast(t('Override saved', 'সংরক্ষিত')) }}>{t('Save priority override', 'অগ্রাধিকার সংরক্ষণ')}</button></div>
  </div>)
}

export function Overview() {
  const { t, L, incidents, prefs } = useApp()
  const p = prefs.officer || {}
  const [q, setQ] = useState(''), [lv, setLv] = useState(''), [st, setSt] = useState(''), [sel, setSel] = useState(recall)
  const bySort = p.sort === 'date' ? (a, b) => b.date.localeCompare(a.date) : (a, b) => b.danger - a.danger || score(b) - score(a)
  const list = incidents.filter((i) => (!lv || level(i) === lv) && (st ? i.status === st : open(i)) && `${i.id} ${i.en} ${i.bn} ${i.asset}`.toLowerCase().includes(q.toLowerCase())).sort(bySort)
  const cur = list.find((i) => i.id === sel) || list[0]
  const soon = new Date(Date.now() + (p.reminder ?? 2) * 864e5).toISOString().slice(0, 10)
  const alerts = [
    ...recurring(incidents).filter((g) => g.some(open)).map((g) => [t(`Recurring hazard at ${g[0].asset}`, `${g[0].asset} এ পুনরাবৃত্ত ঝুঁকি`), 'recurrence']),
    [t('AI-connected reports: SS-101, SS-104, SS-109', 'AI-সংযুক্ত রিপোর্ট: SS-101, SS-104, SS-109'), 'link'],
    ...incidents.filter(overdue).map((i) => [t(`Overdue action on ${i.id}`, `${i.id} এর কাজ বিলম্বিত`), 'case', i.id]),
    ...incidents.filter((i) => open(i) && i.due && !overdue(i) && i.due <= soon).map((i) => [t(`${i.id} is due ${i.due}`, `${i.id} এর শেষ তারিখ ${i.due}`), 'case', i.id]),
    ...incidents.filter((i) => i.reopen).map((i) => [t(`Reopening request on ${i.id}`, `${i.id} পুনরায় খোলার অনুরোধ`), 'case', i.id]),
  ]
  return (<><Title name={t('Safety Officer dashboard', 'নিরাপত্তা কর্মকর্তা ড্যাশবোর্ড')}/>
    <Kpis items={[[t('Total reports', 'মোট রিপোর্ট'), incidents.length, '#2f55d4'], [t('Unresolved', 'অমীমাংসিত'), incidents.filter(open).length, '#13204a'], [t('Priority review', 'অগ্রাধিকার রিভিউ'), incidents.filter((i) => open(i) && level(i) === 'high').length, '#d93a2b'], [t('Overdue actions', 'বিলম্বিত কাজ'), incidents.filter(overdue).length, '#b77400']]}/>
    <h2 className="text-xl mt-5 mb-2">{t('Needs attention', 'মনোযোগ প্রয়োজন')}</h2>
    <div className="flex gap-2 overflow-x-auto pb-2">{alerts.map(([a, to, id], n) => <button key={n} className="enter shrink-0 rounded-xl border-l-4 border-alarm bg-white px-3 py-2 text-sm hover:-translate-y-0.5 transition-transform" style={{ animationDelay: n * 0.07 + 's' }} onClick={() => id ? openCase(id) : go(to)}>{a}</button>)}</div>
    <h2 className="text-xl mt-4 mb-2">{t('Priority queue', 'অগ্রাধিকার তালিকা')}</h2>
    <div className="grid sm:grid-cols-3 gap-2 mb-3"><input className="field" aria-label="Search" placeholder={t('Search reports', 'রিপোর্ট খুঁজুন')} value={q} onChange={(e) => setQ(e.target.value)}/>
      <select className="field" aria-label="Priority" value={lv} onChange={(e) => setLv(e.target.value)}><option value="">{t('All priorities', 'সব অগ্রাধিকার')}</option>{Object.entries(levels).map(([k, v]) => <option key={k} value={k}>{L(v)}</option>)}</select>
      <select className="field" aria-label="Status" value={st} onChange={(e) => setSt(e.target.value)}><option value="">{t('All unresolved', 'সব অমীমাংসিত')}</option>{Object.entries(statuses).map(([k, v]) => <option key={k} value={k}>{L(v)}</option>)}</select></div>
    <div className="grid lg:grid-cols-[2fr_3fr] gap-4 items-start"><div className="space-y-2 max-h-[40rem] overflow-auto p-1">{list.map((i) => <Row key={i.id} i={i} active={cur?.id === i.id} onClick={() => { setSel(i.id); remember(i.id) }}/>)}{!list.length && <p className="panel">{t('No reports match.', 'কিছু মেলেনি।')}</p>}</div>
      {cur && <div key={cur.id} className="panel enter"><div className="flex justify-between gap-2"><h2 className="text-xl">{cur.id}, {L(areas[cur.area])}</h2><Status s={cur.status}/></div><p className="mb-2"><Risk i={cur}/></p><Review i={cur}/><button className="btn btn-hi mt-3" onClick={() => openCase(cur.id)}>{t('Open case management', 'কেস ম্যানেজমেন্ট খুলুন')}</button></div>}</div></>)
}

const actionStatuses = ['Planned', 'In progress', 'Action completed']

function CaseBody({ i }) {
  const { t, L, incidents, update, setToast } = useApp()
  const [a, setA] = useState({ officer: i.officer || officers[0], owner: i.owner || staff[0], due: i.due || '', action: i.action || '' })
  const [evidence, setEvidence] = useState(i.evidence || ''), [notes, setNotes] = useState(i.notes || ''), [file, setFile] = useState(media[i.id]?.proof || '')
  const [checks, setChecks] = useState({ done: false, proof: false, auth: false })
  const group = recurring(incidents).find((g) => g.some((x) => x.id === i.id)) || [i]
  const closed = i.status === 'closed'
  const set = (k) => (e) => setA({ ...a, [k]: e.target.value })
  const assign = () => { update(i.id, { ...a, status: 'action', actionStatus: i.actionStatus || 'Planned' }, `Action assigned to ${a.owner}, due ${a.due}`); setToast(t('Action saved', 'সংরক্ষিত')) }
  const move = (s) => update(i.id, { actionStatus: s, status: 'action' }, 'Action status: ' + s)
  const verify = () => update(i.id, { status: 'closed', notes, reopen: '' }, 'Verified and closed')
  const reopen = (why) => { update(i.id, { status: 'review', reopen: '', actionStatus: 'Planned' }, why); setChecks({ done: false, proof: false, auth: false }) }
  return (<div className="grid lg:grid-cols-2 gap-4 items-start">
    <div className="space-y-4">
      <section className="panel"><div className="flex justify-between gap-2"><h2 className="text-xl">{t('Case summary', 'কেস সারাংশ')} {i.id}</h2><Status s={i.status}/></div>
        <dl className="grid grid-cols-2 gap-2 text-sm mt-2">{[[t('Category', 'ধরন'), L(types[i.type])], [t('Location', 'স্থান'), `${i.factory}, ${i.floor}, ${L(areas[i.area])}, ${i.asset}`], [t('Priority', 'অগ্রাধিকার'), <Risk i={i}/>], [t('Safety Officer', 'কর্মকর্তা'), i.officer], [t('Action owner', 'দায়িত্বপ্রাপ্ত'), i.owner], [t('Due date', 'শেষ তারিখ'), i.due]].map(([k, v]) => <div key={k}><dt className="font-semibold">{k}</dt><dd>{v || t('Not set', 'নেই')}</dd></div>)}</dl></section>
      <section className="panel"><h3 className="text-lg">{t('Linked source reports and original evidence', 'সংযুক্ত রিপোর্ট ও মূল প্রমাণ')}</h3><ul className="mt-2 space-y-2">{group.map((x) => <li key={x.id} className="rounded-lg bg-paper p-2 text-sm"><b>{x.id}</b> {x.date}<br/>{x.original || L([x.en, x.bn])}{media[x.id]?.audio && <audio controls src={media[x.id].audio} className="w-full"/>}{media[x.id]?.photo && <img src={media[x.id].photo} alt="" className="max-h-24 rounded"/>}</li>)}</ul></section>
      <section className="panel"><h3 className="text-lg">{t('Case timeline and audit trail', 'টাইমলাইন ও অডিট ট্রেইল')}</h3><ol className="mt-2 text-sm">{i.log.map(([x, d], n) => <li key={n} className="enter border-l-4 border-safe pl-3 py-1">{d}: {x}</li>)}</ol></section>
    </div>
    <div className="space-y-4">
      <section className="panel space-y-2"><h3 className="text-lg">{t('Corrective action', 'সংশোধনী কাজ')}</h3>
        <div className="grid grid-cols-2 gap-2"><label>{t('Safety Officer', 'কর্মকর্তা')}<select className="field" value={a.officer} onChange={set('officer')}>{officers.map((x) => <option key={x}>{x}</option>)}</select></label><label>{t('Action owner', 'দায়িত্বপ্রাপ্ত')}<select className="field" value={a.owner} onChange={set('owner')}>{staff.map((x) => <option key={x}>{x}</option>)}</select></label></div>
        <label className="block">{t('Action description', 'কাজের বিবরণ')}<textarea className="field" value={a.action} onChange={set('action')}/></label>
        <label className="block">{t('Deadline', 'শেষ তারিখ')}<input type="date" className="field" value={a.due} onChange={set('due')}/></label>
        <button className="btn btn-main" disabled={closed || !a.due || !a.action.trim()} onClick={assign}>{t('Assign action', 'কাজ দিন')}</button>
        <div className="flex flex-wrap gap-2" aria-label="Action status">{actionStatuses.map((s) => <button key={s} aria-pressed={i.actionStatus === s} disabled={closed || !i.owner} className={`rounded-full border px-3 py-1 text-sm transition ${i.actionStatus === s ? 'bg-ink text-white' : ''}`} onClick={() => move(s)}>{s}</button>)}</div>
        <label className="block">{t('Remediation evidence', 'সমাধানের প্রমাণ')}<textarea className="field" value={evidence} onChange={(e) => setEvidence(e.target.value)}/></label>
        <label className="block text-sm">{t('Attach photo or file (stays in this browser)', 'ছবি বা ফাইল (এই ব্রাউজারেই থাকে)')}<input type="file" className="block" onChange={(e) => { const x = e.target.files[0]; if (x) { media[i.id] = { ...media[i.id], proof: x.name }; setFile(x.name) } }}/></label>
        {file && <p className="text-sm">{file}</p>}
        <button className="btn btn-line" disabled={closed || !evidence.trim() || i.actionStatus !== 'Action completed'} onClick={() => update(i.id, { evidence, status: 'evidence' }, 'Remediation evidence submitted')}>{t('Submit for verification', 'যাচাইয়ের জন্য পাঠান')}</button>
        {i.actionStatus !== 'Action completed' && !closed && <p className="text-sm text-ink/60">{t('Mark the action completed before sending it for verification.', 'যাচাইয়ে পাঠানোর আগে কাজ সম্পন্ন চিহ্নিত করুন।')}</p>}
      </section>
      <section className="panel space-y-2 border-t-4 !border-t-safe"><h3 className="text-lg">ShieldVerify</h3>
        <p className="text-sm">{t('Completing an action is not the same as verified closure.', 'কাজ সম্পন্ন হওয়া মানেই যাচাইকৃত সমাধান নয়।')} <b>{closed ? t('Verified', 'যাচাইকৃত') : i.status === 'evidence' ? t('Awaiting verification', 'যাচাইয়ের অপেক্ষায়') : t('Not ready', 'প্রস্তুত নয়')}</b></p>
        {i.reopen && <div role="alert" className="rounded-xl bg-hi/30 p-3 text-sm"><b>{t('Worker reopening request', 'শ্রমিকের অনুরোধ')}</b><p>{i.reopen}</p><button className="underline mr-3" onClick={() => reopen('Reopening request accepted')}>{t('Accept and reopen', 'গ্রহণ করে খুলুন')}</button><button className="underline" onClick={() => update(i.id, { reopen: '' }, 'Reopening request declined')}>{t('Decline', 'প্রত্যাখ্যান')}</button></div>}
        {closed ? <div className="flex flex-wrap items-center gap-3"><Tick size={52}/><b>{t('Verified closure', 'যাচাইকৃত সমাধান')}</b><button className="btn btn-line" onClick={() => reopen('Case reopened')}>{t('Reopen case', 'কেস পুনরায় খুলুন')}</button></div> : <>
          <label className="block">{t('Inspection notes', 'পরিদর্শন নোট')}<textarea className="field" value={notes} onChange={(e) => setNotes(e.target.value)}/></label>
          {i.status === 'evidence' && <p className="rounded-lg bg-paper p-2 text-sm">{t('Evidence to review: ', 'প্রমাণ: ')}{i.evidence}</p>}
          {[['done', t('Corrective action completion reviewed', 'কাজ সম্পন্ন হয়েছে দেখেছি')], ['proof', t('Remediation evidence reviewed', 'প্রমাণ যাচাই করেছি')], ['auth', t('I am an authorized verifier (demo)', 'আমি অনুমোদিত যাচাইকারী (ডেমো)')]].map(([k, n]) => <label key={k} className="flex gap-2 text-sm"><input type="checkbox" checked={checks[k]} onChange={(e) => setChecks({ ...checks, [k]: e.target.checked })}/>{n}</label>)}
          <button className="btn btn-main mr-2" disabled={i.status !== 'evidence' || !notes.trim() || !Object.values(checks).every(Boolean)} onClick={verify}>{t('Verify and close', 'যাচাই করে বন্ধ করুন')}</button>
          {i.status === 'evidence' && <button className="btn btn-line" onClick={() => update(i.id, { status: 'action', actionStatus: 'In progress' }, 'Evidence returned')}>{t('Send back', 'ফেরত দিন')}</button>}</>}
      </section>
    </div></div>)
}

export function Case() {
  const { t, L, incidents, update } = useApp()
  const [id, setId] = useState(() => recall() || 'SS-095')
  const i = incidents.find((x) => x.id === id) || incidents[0]
  return (<><Title name={t('Case management', 'কেস ম্যানেজমেন্ট')}/>
    <div className="flex flex-wrap gap-2 items-center mb-4"><select className="field !w-auto max-w-full" aria-label="Active case" value={i.id} onChange={(e) => { setId(e.target.value); remember(e.target.value) }}>{incidents.map((x) => <option key={x.id} value={x.id}>{x.id}: {L([x.en, x.bn]).slice(0, 40)}</option>)}</select>
      {i.status === 'new' && <button className="btn btn-hi" onClick={() => update(i.id, { status: 'review' }, 'Investigation started')}>{t('Start investigation', 'তদন্ত শুরু')}</button>}</div>
    <CaseBody key={i.id + i.status} i={i}/></>)
}
