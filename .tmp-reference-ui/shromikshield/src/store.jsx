import { createContext, useContext, useEffect, useState } from 'react'

// Demo state only. Nothing leaves the browser: no server, API, database or AI model.
const Ctx = createContext(null)
export const useApp = () => useContext(Ctx)

export const areas = { sewing: ['Sewing', 'সেলাই'], cutting: ['Cutting', 'কাটিং'], storage: ['Storage', 'স্টোর'], packing: ['Packing', 'প্যাকিং'], boiler: ['Boiler room', 'বয়লার রুম'] }
export const types = { electrical: ['Electrical', 'বৈদ্যুতিক'], fire: ['Fire', 'অগ্নি'], machine: ['Machinery', 'যন্ত্রপাতি'], exit: ['Blocked exit', 'বন্ধ পথ'], chemical: ['Chemical', 'রাসায়নিক'], other: ['Other', 'অন্যান্য'] }
export const statuses = { new: ['New', 'নতুন'], review: ['Under review', 'পর্যালোচনায়'], action: ['Action assigned', 'কাজ দেওয়া হয়েছে'], evidence: ['Awaiting verification', 'যাচাইয়ের অপেক্ষায়'], closed: ['Verified closed', 'যাচাই করে বন্ধ'] }
export const staff = ['Maintenance lead', 'Floor supervisor', 'Fire safety officer', 'Electrician']

// Missing exposure is treated as a middle value and flagged, never as zero risk.
export const score = (i) => Math.round(0.4 * i.s + 0.25 * i.f + 0.2 * i.u + 0.15 * (i.e ?? 50))
export const level = (i) => i.override ? i.override.level : i.danger || score(i) >= 70 ? 'high' : score(i) >= 40 ? 'medium' : 'low'
export const levels = { high: ['High', 'উচ্চ', '#d93a2b'], medium: ['Medium', 'মাঝারি', '#b77400'], low: ['Low', 'কম', '#12805c'] }

export const factories = ['DEMO-A (Gazipur)', 'DEMO-B (Savar)']
export const buildings = ['Building 1', 'Building 2']
export const floors = ['Ground floor', '2nd floor', '3rd floor']
export const officers = ['Officer Rahima', 'Officer Karim']
export const today = () => new Date().toISOString().slice(0, 10)
// Audio, photos and evidence files stay in memory only and disappear on reload.
export const media = {}
const mk = (id, area, type, asset, en, bn, status, date, s, f, u, e, extra = {}) => ({ id, area, type, asset, en, bn, status, date, s, f, u, e, mine: false, danger: false, anon: true, factory: factories[0], building: buildings[0], floor: floors[2], officer: officers[0], log: [['Report received', date]], ...extra })
const seed = [
  mk('SS-101', 'sewing', 'electrical', 'E-04', 'Sparks at electrical panel E-04', 'ই-০৪ প্যানেলে স্ফুলিঙ্গ', 'review', '2026-12-01', 90, 75, 60, 70, { mine: true }),
  mk('SS-104', 'sewing', 'electrical', 'E-04', 'Burning smell near panel E-04', 'ই-০৪ প্যানেলের কাছে পোড়া গন্ধ', 'new', '2026-12-02', 80, 70, 50, 70),
  mk('SS-109', 'sewing', 'electrical', 'E-04', 'Panel E-04 repeatedly overheats', 'ই-০৪ প্যানেল বারবার গরম হচ্ছে', 'new', '2026-12-03', 75, 80, 55, 60),
  mk('SS-087', 'sewing', 'electrical', 'E-04', 'Loose wire sparking at panel E-04', 'ই-০৪ প্যানেলে ঢিলা তার', 'closed', '2026-11-02', 70, 40, 20, 60),
  mk('SS-092', 'cutting', 'machine', 'C-02', 'Blade guard is loose on cutter C-02', 'সি-০২ কাটারের গার্ড ঢিলা', 'action', '2026-11-27', 70, 40, 60, 30, { owner: 'Floor supervisor', due: '2026-12-04', mine: true }),
  mk('SS-095', 'storage', 'exit', 'Door S-1', 'Cartons are blocking the exit door', 'কার্টন বের হওয়ার দরজা আটকে রেখেছে', 'evidence', '2026-11-29', 65, 50, 40, 55, { owner: 'Floor supervisor', due: '2026-12-07', evidence: 'Aisle cleared and floor marked.' }),
  mk('SS-078', 'boiler', 'chemical', 'B-01', 'Chemical drum left without a lid', 'রাসায়নিকের ড্রাম খোলা', 'closed', '2026-10-18', 60, 20, 10, 25),
  mk('SS-081', 'cutting', 'machine', 'C-02', 'Cutter C-02 guard came off', 'সি-০২ কাটারের গার্ড খুলে গেছে', 'closed', '2026-10-05', 60, 20, 10, null, { log: [['Report received', '2026-10-05'], ['Investigation started', '2026-10-07'], ['Verified and closed', '2026-10-12']], owner: 'Maintenance lead', actionStatus: 'Action completed' }),
  mk('SS-099', 'packing', 'other', 'Line P-3', 'Poor lighting over packing line 3', 'প্যাকিং লাইনে আলো কম', 'new', '2026-11-30', 25, 30, 30, 35),
]

const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } }
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* storage unavailable */ } }

export function Provider({ children }) {
  const [lang, setLang] = useState(() => load('ss-lang', 'en'))
  const [user, setUser] = useState(() => load('ss-user', null))
  const [incidents, setIncidents] = useState(() => load('ss-data2', seed))
  const [prefs, setPrefs] = useState(() => load('ss-prefs', {}))
  useEffect(() => save('ss-prefs', prefs), [prefs])
  const [toast, setToast] = useState('')
  useEffect(() => { save('ss-lang', lang); document.documentElement.lang = lang }, [lang])
  useEffect(() => save('ss-user', user), [user])
  useEffect(() => save('ss-data2', incidents), [incidents])
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(''), 2600); return () => clearTimeout(t) }, [toast])
  const t = (en, bn) => (lang === 'bn' ? bn : en)
  const L = (pair) => pair[lang === 'bn' ? 1 : 0]
  const update = (id, patch, note) => setIncidents((all) => all.map((i) => i.id === id ? { ...i, ...patch, log: note ? [...i.log, [note, today()]] : i.log } : i))
  const add = (data) => {
    const id = 'SS-' + (110 + incidents.filter((i) => Number(i.id.slice(3)) >= 110).length)
    const date = today()
    setIncidents((all) => [{ s: 60, f: 30, u: 5, e: 50, status: 'new', mine: true, date, log: [['Report received', date]], ...data, id }, ...all])
    return id
  }
  const reset = () => { setIncidents(seed); setToast(t('Demo data reset', 'ডেমো ডেটা রিসেট হয়েছে')) }
  return <Ctx.Provider value={{ prefs, setPrefs, lang, setLang, t, L, user, setUser, incidents, update, add, reset, setToast }}>{children}<div role="status" className="fixed bottom-4 inset-x-4 z-50 flex justify-center pointer-events-none">{toast && <span className="pop rounded-full bg-ink text-white px-5 py-2 shadow-lg">{toast}</span>}</div></Ctx.Provider>
}
