import { useEffect, useState } from 'react'
import { useApp, statuses, levels, level, score, areas } from './store.jsx'

export const Title = ({ name, children }) => (<div className="mb-5 max-w-2xl"><h1 className="text-3xl">{name}</h1>{children && <p className="mt-1 text-ink/70">{children}</p>}</div>)
export const Tick = ({ size = 72 }) => (<svg width={size} height={size} viewBox="0 0 48 48" className="pop" aria-hidden="true"><circle cx="24" cy="24" r="23" fill="#12805c"/><path className="draw" pathLength="100" d="M13 25l8 8 15-17" fill="none" stroke="#fff" strokeWidth="4.5" strokeLinecap="round"/></svg>)
export const Status = ({ s }) => { const { L } = useApp(); const c = { new: 'bg-thread/12 text-thread', review: 'bg-hi/30', action: 'bg-hi/60', evidence: 'bg-ink/10', closed: 'bg-safe/15 text-safe' }[s]; return <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${c}`}>{L(statuses[s])}</span> }
export const Risk = ({ i }) => { const { L } = useApp(); const [en, bn, c] = levels[level(i)]; return <span className="inline-flex items-center gap-1.5 text-sm font-semibold whitespace-nowrap" style={{ color: c }}><span className={`size-2.5 rounded-full ${i.danger ? 'ring' : ''}`} style={{ background: c }}/>{L([en, bn])} {score(i)}</span> }
export function Row({ i, onClick, active }) {
  const { L } = useApp()
  return (<button onClick={onClick} className={`enter w-full text-left rounded-xl border bg-white p-3 transition-all hover:border-thread hover:translate-x-1 ${active ? 'border-thread border-2' : 'border-[#dbe2f0]'}`}>
    <span className="flex justify-between gap-2"><span className="text-sm text-ink/60">{i.id} · {L(areas[i.area])}</span><Status s={i.status}/></span>
    <span className="block font-semibold">{L([i.en, i.bn])}</span><Risk i={i}/></button>)
}
export function Count({ to, unit = '' }) {
  const [v, setV] = useState(0)
  useEffect(() => { let id, start; const tick = (t) => { start ??= t; const p = Math.min((t - start) / 900, 1); setV(Math.round(to * p)); if (p < 1) id = requestAnimationFrame(tick) }; id = requestAnimationFrame(tick); return () => cancelAnimationFrame(id) }, [to])
  return <>{v}{unit}</>
}
