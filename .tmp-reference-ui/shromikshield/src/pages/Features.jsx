import { useEffect, useState } from 'react'
import { useApp, areas, score, level, levels } from '../store.jsx'
import { Title, Row, Status } from '../ui.jsx'
import { openCase } from './Officer.jsx'

export function Link() {
  const { t, L, incidents, update, setToast, prefs } = useApp()
  const group = ['SS-101', 'SS-104', 'SS-109'].map((id) => incidents.find((i) => i.id === id)).filter(Boolean)
  const [step, setStep] = useState(group.some((i) => i.link) ? 'found' : 'idle')
  const [sel, setSel] = useState('SS-101'), [ask, setAsk] = useState(null)
  useEffect(() => { if (step !== 'scan') return; const id = setTimeout(() => setStep('found'), 2200); return () => clearTimeout(id) }, [step])
  useEffect(() => { const esc = (e) => e.key === 'Escape' && setAsk(null); addEventListener('keydown', esc); return () => removeEventListener('keydown', esc) }, [])
  const cur = group.find((i) => i.id === sel) || group[0]
  const pos = [[90, 60], [90, 180], [90, 300]]
  const state = (i) => i.link === 'accepted' ? '#12805c' : i.link === 'rejected' ? '#8b97b5' : '#2f55d4'
  const decide = () => { update(ask.id, { link: ask.v }, `Officer ${ask.v} the suggested link`); setAsk(null); setToast(t('Decision saved', 'সিদ্ধান্ত সংরক্ষিত')) }
  const signals = { 'SS-101': [t('Sparks at E-04', 'E-04 এ স্ফুলিঙ্গ'), t('No burning smell mentioned', 'পোড়া গন্ধের উল্লেখ নেই')], 'SS-104': [t('Burning smell near E-04', 'E-04 এর কাছে পোড়া গন্ধ'), t('Says near the panel, not inside it', 'প্যানেলের ভেতরে নয়, কাছে বলা হয়েছে')], 'SS-109': [t('Repeated overheating at E-04', 'E-04 বারবার গরম'), t('No sparks mentioned', 'স্ফুলিঙ্গের উল্লেখ নেই')] }
  return (<><Title name="HazardLink AI">{t('Explainable, simulated matching. No trained model is connected; a person decides.', 'ব্যাখ্যাযোগ্য কাল্পনিক ম্যাচিং। কোনো মডেল যুক্ত নেই; সিদ্ধান্ত নেন মানুষ।')}</Title>
    <div className="grid lg:grid-cols-2 gap-4 items-start">
      <div className="panel text-center">
        <h2 className="text-xl text-left">{t('Investigation graph', 'তদন্ত গ্রাফ')}</h2>
        {step === 'idle' && <button className="btn btn-main my-24" onClick={() => setStep('scan')}>{t('Find related reports', 'সম্পর্কিত রিপোর্ট খুঁজুন')}</button>}
        {step === 'scan' && <div className="py-10"><svg width="150" height="150" viewBox="0 0 100 100" className="mx-auto" aria-hidden="true">{[48, 32, 16].map((r) => <circle key={r} cx="50" cy="50" r={r} fill="none" stroke="#2f55d4" opacity=".35"/>)}<path className="sweep" d="M50 50V2A48 48 0 0192 27z" fill="#2f55d4" opacity=".5"/></svg><p role="status">{t('Comparing meaning, machine, area and time', 'অর্থ, মেশিন, স্থান ও সময় মেলানো হচ্ছে')}</p></div>}
        {step === 'found' && <svg viewBox="0 0 440 360" className="w-full">
          {group.map((i, n) => <path key={i.id} className={i.link === 'rejected' ? '' : 'stitch'} d={`M${pos[n][0]} ${pos[n][1]}C220 ${pos[n][1]} 200 180 340 180`} fill="none" stroke={state(i)} strokeWidth="3" strokeDasharray={i.link === 'rejected' ? '3 9' : undefined}/>)}
          <g className="pop" style={{ transformOrigin: '340px 180px' }}><circle cx="340" cy="180" r="62" fill="#ffc21c"/><text x="340" y="176" textAnchor="middle" fontWeight="700" fill="#13204a">E-04</text><text x="340" y="196" textAnchor="middle" fontSize="12" fill="#13204a">{t('Possible hazard', 'সম্ভাব্য বিপদ')}</text></g>
          {group.map((i, n) => <g key={i.id} role="button" tabIndex="0" aria-pressed={sel === i.id} aria-label={i.id} className="cursor-pointer" onClick={() => setSel(i.id)} onKeyDown={(e) => e.key === 'Enter' && setSel(i.id)}><circle cx={pos[n][0]} cy={pos[n][1]} r={sel === i.id ? 46 : 38} fill={state(i)} stroke="#ffc21c" strokeWidth={sel === i.id ? 5 : 0} style={{ transition: 'all .3s' }}/><text x={pos[n][0]} y={pos[n][1] + 5} textAnchor="middle" fill="#fff" fontSize="14">{i.id}</text></g>)}
        </svg>}
        <h3 className="text-lg text-left mt-3">{t('Report arrival timeline', 'রিপোর্ট আসার সময়রেখা')}</h3>
        <ol className="grid grid-cols-3 gap-2 mt-2">{group.map((i, n) => <li key={i.id}><button className={`enter w-full border-t-4 pt-1 text-sm ${sel === i.id ? 'border-hi font-semibold' : 'border-thread/30'}`} style={{ animationDelay: n * 0.2 + 's' }} onClick={() => setSel(i.id)}>{i.date}<br/>{i.id}</button></li>)}</ol>
      </div>
      {step === 'found' && cur ? <div key={cur.id} className="panel enter space-y-3">
        <h2 className="text-xl">{t('Candidate', 'প্রার্থী রিপোর্ট')} {cur.id}</h2>
        <p className="rounded-lg bg-paper p-2">{t('Original report: ', 'মূল রিপোর্ট: ')}{L([cur.en, cur.bn])}</p>
        <p className="text-sm">{cur.factory} · {L(areas[cur.area])} · {t('Asset', 'মেশিন')} {cur.asset} · {cur.date}</p>
        {[[t('Supporting signals', 'পক্ষের সংকেত'), [t('Same machine and area', 'একই মেশিন ও স্থান'), t('Within 3 days', '৩ দিনের মধ্যে'), signals[cur.id][0]], 'border-safe'], [t('Contradicting evidence', 'বিপক্ষের প্রমাণ'), [signals[cur.id][1]], 'border-alarm'], [t('Unknown', 'অজানা'), [t('Root cause, load and last maintenance date', 'মূল কারণ, লোড ও শেষ রক্ষণাবেক্ষণ')], 'border-ink/30']].map(([h, items, c]) => <details key={h} open={!!prefs.officer?.expand || c === 'border-safe'} className={`border-l-4 pl-3 ${c}`}><summary className="cursor-pointer font-semibold">{h}</summary><ul className="text-sm">{items.map((x) => <li key={x}>{x}</li>)}</ul></details>)}
        <p className="rounded-lg bg-hi/30 p-2 text-sm">{t('Matching uncertainty: moderate (illustrative). A shared cause is not confirmed.', 'অনিশ্চয়তা: মাঝারি (কাল্পনিক)। একই কারণ নিশ্চিত নয়।')}</p>
        <p className="text-sm text-safe font-semibold">{t('Factory isolation check passed: only this factory is compared. 1 report from another factory excluded.', 'কারখানা পৃথকীকরণ ঠিক আছে: শুধু এই কারখানার রিপোর্ট তুলনা হয়। অন্য কারখানার ১টি বাদ।')}</p>
        <p>{t('Decision: ', 'সিদ্ধান্ত: ')}<b>{cur.link || t('Pending', 'বাকি')}</b></p>
        <div className="flex flex-wrap gap-2"><button className="btn btn-main" onClick={() => setAsk({ id: cur.id, v: 'accepted' })}>{t('Accept link', 'গ্রহণ')}</button><button className="btn btn-line" onClick={() => setAsk({ id: cur.id, v: 'rejected' })}>{t('Reject link', 'বাতিল')}</button><button className="underline text-sm" onClick={() => group.forEach((i) => i.link && update(i.id, { link: '' }, 'Matching decision reset'))}>{t('Reset decisions', 'সিদ্ধান্ত রিসেট')}</button></div>
        <button className="btn btn-hi" onClick={() => openCase(cur.id)}>{t('Open linked case', 'সংযুক্ত কেস খুলুন')}</button>
      </div> : <p className="panel">{t('Run the search to inspect candidates.', 'প্রার্থী দেখতে অনুসন্ধান চালান।')}</p>}
    </div>
    {ask && <div className="modal"><div role="dialog" aria-modal="true" aria-label="Confirm decision" className="panel pop max-w-sm"><h2 className="text-xl">{t('Confirm decision', 'সিদ্ধান্ত নিশ্চিত করুন')}</h2><p className="my-3">{ask.v === 'accepted' ? t(`Accept ${ask.id} as related?`, `${ask.id} সম্পর্কিত হিসেবে গ্রহণ করবেন?`) : t(`Reject the link for ${ask.id}?`, `${ask.id} এর লিংক বাতিল করবেন?`)}</p><button autoFocus className="btn btn-main mr-2" onClick={decide}>{t('Confirm', 'নিশ্চিত')}</button><button className="btn btn-line" onClick={() => setAsk(null)}>{t('Cancel', 'থাক')}</button></div></div>}
  </>)
}

export function Risk() {
  const { t, L, incidents, update } = useApp()
  const list = incidents.filter((i) => i.status !== 'closed').sort((a, b) => b.danger - a.danger || score(b) - score(a))
  const [id, setId] = useState(list[0]?.id)
  const i = list.find((x) => x.id === id) || list[0]
  if (!i) return <p className="panel">{t('No open cases to score.', 'স্কোর করার মতো খোলা কেস নেই।')}</p>
  const [en, bn, color] = levels[level(i)]
  return (<><Title name="RiskPulse">{t('Review priority = 40% severity + 25% frequency + 20% unresolved time + 15% exposure. It is not an accident probability.', 'অগ্রাধিকার = ৪০% তীব্রতা + ২৫% পুনঃঘটন + ২০% অমীমাংসিত সময় + ১৫% ঝুঁকিতে থাকা মানুষ। এটি দুর্ঘটনার সম্ভাবনা নয়।')}</Title>
    <div className="grid lg:grid-cols-3 gap-4 items-start"><div className="space-y-2 max-h-[32rem] overflow-auto p-1">{list.map((x) => <Row key={x.id} i={x} active={x.id === i.id} onClick={() => setId(x.id)}/>)}</div>
      <div className="panel text-center"><svg viewBox="0 0 200 115" className="w-full" role="img" aria-label={`${en} ${score(i)}`}><path d="M20 100A80 80 0 01180 100" fill="none" stroke="#e5eaf5" strokeWidth="18" strokeLinecap="round"/><path d="M20 100A80 80 0 01180 100" pathLength="100" fill="none" stroke={color} strokeWidth="18" strokeLinecap="round" strokeDasharray={`${score(i)} 100`} style={{ transition: 'all .6s' }}/><text x="100" y="98" textAnchor="middle" fontSize="40" fontWeight="700" fill="#13204a">{score(i)}</text></svg>
        <p className="font-display text-2xl" style={{ color }}>{i.danger ? t('Immediate danger: act now', 'তাৎক্ষণিক বিপদ: এখনই ব্যবস্থা') : L([en, bn])}</p>
        <svg viewBox="0 0 300 50" className="w-full mt-3" aria-hidden="true"><path className="stitch" d="M0 25H100l12-18 16 36 14-30 10 12h148" fill="none" stroke={color} strokeWidth="2.5" style={{ animationDuration: level(i) === 'high' ? '.35s' : '1.2s' }}/></svg></div>
      <div className="panel space-y-4">{[['s', t('Severity', 'তীব্রতা'), 40], ['f', t('Frequency', 'পুনঃঘটন'), 25], ['u', t('Unresolved time', 'অমীমাংসিত সময়'), 20], ['e', t('Exposure', 'ঝুঁকিতে থাকা মানুষ'), 15]].map(([k, n, w]) => <label key={k} className="block"><span className="flex justify-between"><b>{n} ({w}%)</b><span>{i[k] ?? t('Unknown', 'অজানা')}</span></span><input type="range" min="0" max="100" className="w-full accent-thread" value={i[k] ?? 50} onChange={(e) => update(i.id, { [k]: +e.target.value, override: null })}/></label>)}
        <label className="flex gap-2 rounded-xl border border-alarm p-3"><input type="checkbox" checked={i.danger} onChange={(e) => update(i.id, { danger: e.target.checked }, 'Danger flag changed')}/>{t('Active danger overrides the score', 'সক্রিয় বিপদ স্কোরকে অতিক্রম করে')}</label></div></div></>)
}

export function MapView() {
  const { t, L, incidents } = useApp()
  const [dept, setDept] = useState(''), [pri, setPri] = useState('')
  const [sel, setSel] = useState('sewing'), [heat, setHeat] = useState(true), [all, setAll] = useState(false)
  const shown = incidents.filter((i) => (all || i.status !== 'closed') && (!dept || i.area === dept) && (!pri || level(i) === pri))
  const bay = { sewing: 'Bay A', cutting: 'Bay B', storage: 'Bay C', packing: 'Bay D', boiler: 'Bay E' }
  const box = { sewing: [10, 10, 260, 170], cutting: [280, 10, 150, 170], storage: [10, 190, 140, 120], packing: [160, 190, 150, 120], boiler: [320, 190, 110, 120] }
  const here = shown.filter((i) => i.area === sel)
  return (<><Title name="HazardMap">{t('Select an area. No reports does not mean an area is safe. Sample floor plan.', 'একটি এলাকা বেছে নিন। রিপোর্ট না থাকা মানেই নিরাপদ নয়। নমুনা ফ্লোর প্ল্যান।')}</Title>
    <div className="flex flex-wrap gap-4 mb-3 items-center"><select className="field !w-auto" aria-label="Department" value={dept} onChange={(e) => { setDept(e.target.value); if (e.target.value) setSel(e.target.value) }}><option value="">{t('All departments', 'সব বিভাগ')}</option>{Object.entries(areas).map(([k, v]) => <option key={k} value={k}>{L(v)}</option>)}</select><select className="field !w-auto" aria-label="Priority" value={pri} onChange={(e) => setPri(e.target.value)}><option value="">{t('All priorities', 'সব অগ্রাধিকার')}</option>{Object.entries(levels).map(([k, v]) => <option key={k} value={k}>{L(v)}</option>)}</select><label className="flex gap-2"><input type="checkbox" checked={heat} onChange={(e) => setHeat(e.target.checked)}/>{t('Heatmap', 'হিটম্যাপ')}</label><label className="flex gap-2"><input type="checkbox" checked={all} onChange={(e) => setAll(e.target.checked)}/>{t('Include closed', 'বন্ধ কেসসহ')}</label></div>
    <div className="grid lg:grid-cols-[2fr_1fr] gap-4 items-start"><div className="panel"><svg viewBox="0 0 440 320" className="w-full rounded-lg" style={{ backgroundImage: 'linear-gradient(#2f55d414 1px,transparent 1px),linear-gradient(90deg,#2f55d414 1px,transparent 1px)', backgroundSize: '20px 20px' }}>
      <defs><radialGradient id="hot"><stop offset="0" stopColor="#d93a2b" stopOpacity=".85"/><stop offset=".5" stopColor="#ffc21c" stopOpacity=".5"/><stop offset="1" stopColor="#ffc21c" stopOpacity="0"/></radialGradient></defs>
      {Object.entries(box).map(([k, [x, y, w, h]]) => { const n = shown.filter((i) => i.area === k).length; return (<g key={k} role="button" tabIndex="0" aria-pressed={sel === k} aria-label={`${L(areas[k])} ${n}`} onClick={() => setSel(k)} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), setSel(k))} className="cursor-pointer">
        <rect x={x} y={y} width={w} height={h} rx="10" fill={sel === k ? '#dce4fb' : '#f3f6fb'} stroke="#13204a" strokeWidth={sel === k ? 3 : 1} style={{ transition: 'all .3s' }}/>
        {heat && n > 0 && <circle className="breathe" cx={x + w / 2} cy={y + h / 2} r={Math.min(h / 2, 30 + n * 14)} fill="url(#hot)" opacity={Math.min(1, 0.45 + n * 0.15)}/>}
        <text x={x + 10} y={y + 22} fontSize="14" fontWeight="600" fill="#13204a">{L(areas[k])}</text><text x={x + 10} y={y + h - 8} fontSize="11" fill="#13204a" opacity=".6">{bay[k]}</text>
        {n > 0 && <g transform={`translate(${x + w / 2} ${y + h / 2})`}><circle r="15" fill="#13204a"/><text y="5" textAnchor="middle" fill="#fff" fontWeight="700">{n}</text></g>}</g>) })}
    </svg>
      <div className="flex flex-wrap items-center gap-3 text-sm mt-3"><span>{t('Heat: fewer', 'হিট: কম')}</span><span className="h-3 w-28 rounded" style={{ background: 'linear-gradient(90deg,#ffc21c33,#ffc21c,#d93a2b)' }}/><span>{t('more reports', 'বেশি রিপোর্ট')}</span>{Object.entries(levels).map(([k, v]) => <span key={k} className="flex items-center gap-1"><span className="size-3 rounded-full" style={{ background: v[2] }}/>{L(v)}</span>)}</div>
      <p className="mt-2 rounded-lg bg-hi/30 p-2 text-sm">{t('Safety notice: an area without reports is not necessarily safe.', 'সতর্কতা: রিপোর্ট নেই মানেই এলাকা নিরাপদ নয়।')}</p></div><div key={sel} className="enter space-y-2"><h2 className="text-xl">{L(areas[sel])}, {bay[sel]}</h2><p>{t('Observations', 'পর্যবেক্ষণ')}: <b>{here.length}</b> · {t('High priority', 'উচ্চ অগ্রাধিকার')}: <b>{here.filter((i) => level(i) === 'high').length}</b></p>{here.map((i) => <Row key={i.id} i={i}/>)}{!here.length && <p className="panel">{t('Nothing reported here. Keep inspecting.', 'এখানে রিপোর্ট নেই। পরিদর্শন চালিয়ে যান।')}</p>}</div></div></>)
}

export function recurring(incidents) {
  const g = {}
  incidents.forEach((i) => { if (i.asset !== '-') (g[`${i.area}|${i.asset.toUpperCase()}`] ||= []).push(i) })
  return Object.values(g).filter((x) => x.length > 1).map((x) => [...x].sort((a, b) => a.date.localeCompare(b.date)))
}

export function Recurrence() {
  const { t, L, incidents, update, setToast, prefs } = useApp()
  const groups = recurring(incidents)
  const decide = (i, v, note, patch = {}) => { update(i.id, { recurrence: v, ...patch }, note); setToast(t('Decision saved', 'সিদ্ধান্ত সংরক্ষিত')) }
  return (<><Title name="RecurrenceGuard">{t('Current hazards compared with previous cases in the same area and machine. A person confirms.', 'একই স্থান ও মেশিনের আগের কেসের সাথে তুলনা। নিশ্চিত করেন মানুষ।')}</Title>
    {prefs.admin?.sensitivity && <p className="mb-3 text-sm">{t('Sensitivity preference (not yet applied): ', 'সেনসিটিভিটি পছন্দ (এখনও প্রযোজ্য নয়): ')}{prefs.admin.sensitivity}</p>}
    {groups.map((g) => { const old = g.find((i) => i.status === 'closed'), now = g[g.length - 1]; return (<div key={g[0].id} className="panel mb-4">
      <div className="flex flex-wrap items-center gap-3"><span className="ring size-3 rounded-full bg-alarm"/><h2 className="text-xl">{g[0].asset}, {L(areas[g[0].area])}: {g.length} {t('reports', 'টি রিপোর্ট')}</h2></div>
      <ol className="mt-4 border-l-4 border-thread/30 pl-4 space-y-3">{g.map((i, n) => <li key={i.id} className="enter relative" style={{ animationDelay: `${n * 0.2}s` }}><span className="absolute -left-[1.6rem] top-1.5 size-3.5 rounded-full" style={{ background: i.status === 'closed' ? '#12805c' : '#d93a2b' }}/><span className="text-sm text-ink/60">{i.date} · {i.id}</span> <Status s={i.status}/><p>{L([i.en, i.bn])}</p></li>)}</ol>
      <div className="mt-4 rounded-xl bg-hi/25 p-3">
        <p><b>{old ? t(`Previously verified closure: ${old.id}. `, `আগের যাচাইকৃত সমাধান: ${old.id}। `) : t('No earlier verified closure. ', 'আগে যাচাইকৃত সমাধান নেই। ')}</b>{t('Suggestion: investigate a possible recurrence. Uncertain: matching location does not prove the same cause or a failed repair.', 'প্রস্তাব: সম্ভাব্য পুনরাবৃত্তি তদন্ত করুন। অনিশ্চিত: একই স্থান মানেই একই কারণ বা ব্যর্থ মেরামত নয়।')}</p>
        {now.recurrence ? <p className="pop mt-2"><b>{now.recurrence === 'confirmed' ? t('Confirmed for investigation', 'তদন্তের জন্য নিশ্চিত') : t('Suggestion rejected', 'প্রস্তাব বাতিল')}</b> <button className="underline ml-2" onClick={() => decide(now, '', 'Recurrence decision reset')}>{t('Reset', 'রিসেট')}</button></p>
          : <div className="flex flex-wrap gap-2 mt-2"><button className="btn btn-main" onClick={() => decide(now, 'confirmed', 'Recurrence confirmed for investigation', { status: now.status === 'new' || now.status === 'closed' ? 'review' : now.status })}>{t('Confirm for investigation', 'তদন্তের জন্য নিশ্চিত')}</button><button className="btn btn-line" onClick={() => decide(now, 'rejected', 'Recurrence suggestion rejected')}>{t('Reject suggestion', 'প্রস্তাব বাতিল')}</button></div>}
      </div></div>) })}
    {!groups.length && <p className="panel">{t('No repeated hazards yet.', 'এখনও কোনো পুনরাবৃত্তি নেই।')}</p>}</>)
}
