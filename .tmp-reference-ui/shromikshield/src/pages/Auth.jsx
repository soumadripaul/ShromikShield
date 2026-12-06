import { useState } from 'react'
import { useApp, factories, areas } from '../store.jsx'
import { Shield, LangBtn, go, home, roleName } from '../App.jsx'

export default function Auth({ mode, want, next }) {
  const { t, L, setUser } = useApp()
  const reg = mode === 'register'
  const [f, setF] = useState({ role: want || 'worker', name: '', email: '', password: '', facility: factories[0], department: 'sewing' })
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  // The password is only checked for length. It is never saved or sent.
  const submit = (e) => { e.preventDefault(); const { password, ...user } = f; setUser({ ...user, name: user.name || user.email.split('@')[0] }); go(next && user.role === want ? next : home[user.role]) }
  return (<div className="min-h-screen grid place-items-center p-4 bg-ink">
    <form onSubmit={submit} className="panel enter w-full max-w-md space-y-3">
      <div className="flex justify-between"><a href="#/" className="flex gap-2 items-center font-display text-xl"><Shield/>ShromikShield</a><LangBtn/></div>
      <h1 className="text-3xl">{reg ? t('Sign up', 'সাইন আপ') : t('Log in', 'লগ ইন')}</h1>
      <p className="text-sm rounded-lg bg-hi/30 p-2">{t('Frontend demo, not real authentication. Do not use a real password.', 'ফ্রন্টএন্ড ডেমো, আসল অথেনটিকেশন নয়। আসল পাসওয়ার্ড দেবেন না।')}</p>
      <fieldset><legend className="font-semibold">{t('Choose your role', 'ভূমিকা বেছে নিন')}</legend><div className="grid grid-cols-3 gap-2 mt-1">{Object.keys(home).map((k) => <button type="button" key={k} aria-pressed={f.role === k} onClick={() => setF({ ...f, role: k })} className={`rounded-xl border-2 py-2 text-sm transition ${f.role === k ? 'border-ink bg-ink text-white' : 'border-ink/15'}`}>{L(roleName[k])}</button>)}</div></fieldset>
      {reg && <label className="block">{t('Full name', 'পূর্ণ নাম')}<input required className="field" value={f.name} onChange={set('name')}/></label>}
      <label className="block">{t('Email', 'ইমেইল')}<input required type="email" className="field" placeholder="demo@example.com" value={f.email} onChange={set('email')}/></label>
      <label className="block">{t('Password', 'পাসওয়ার্ড')}<input required type="password" minLength="6" autoComplete="off" className="field" placeholder="demo123" value={f.password} onChange={set('password')}/></label>
      {reg && <div className="grid grid-cols-2 gap-2"><label>{t('Facility', 'কারখানা')}<select className="field" value={f.facility} onChange={set('facility')}>{factories.map((x) => <option key={x}>{x}</option>)}</select></label><label>{t('Department', 'বিভাগ')}<select className="field" value={f.department} onChange={set('department')}>{Object.entries(areas).map(([k, v]) => <option key={k} value={k}>{L(v)}</option>)}</select></label></div>}
      <button className="btn btn-main w-full">{reg ? t('Create demo account', 'ডেমো অ্যাকাউন্ট খুলুন') : t('Log in', 'লগ ইন')}</button>
      <a className="block text-center underline text-sm" href={reg ? '#/login' : '#/register'}>{reg ? t('I already have an account', 'আমার অ্যাকাউন্ট আছে') : t('Sign up', 'সাইন আপ')}</a>
    </form></div>)
}
