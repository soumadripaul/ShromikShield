import { useEffect, useState } from 'react'
import { useApp } from '../store.jsx'
import { Shield, LangBtn, go, home } from '../App.jsx'

export default function Landing({ section }) {
  const { t, L, setUser } = useApp()
  const [step, setStep] = useState(0)
  const [auto, setAuto] = useState(true)
  useEffect(() => { if (section) document.getElementById(section)?.scrollIntoView({ behavior: 'smooth' }) }, [section])
  useEffect(() => { if (!auto || matchMedia('(prefers-reduced-motion: reduce)').matches) return; const id = setInterval(() => setStep((s) => (s + 1) % 6), 2800); return () => clearInterval(id) }, [auto])
  const enter = (role) => { setUser({ name: t('Demo user', 'ডেমো ব্যবহারকারী'), role }); go(home[role]) }
  const flow = [
    ['SafeVoice', 'A worker reports by voice, text or photo.', 'শ্রমিক কণ্ঠ, লেখা বা ছবিতে রিপোর্ট করেন।', 'M9 3h6v11H9zM5 11a7 7 0 0014 0M12 18v3'],
    ['HazardLink AI', 'Similar reports are suggested as one case.', 'মিল থাকা রিপোর্টগুলো একটি কেস হিসেবে প্রস্তাব করা হয়।', 'M6 6l6 6 6-6M12 12v7'],
    ['RiskPulse', 'The case gets an explainable review priority.', 'কেসটির ব্যাখ্যাযোগ্য অগ্রাধিকার ঠিক হয়।', 'M2 12h5l3-8 4 16 3-8h5'],
    ['HazardMap', 'Hotspots appear on the floor map.', 'ফ্লোর ম্যাপে ঝুঁকিপূর্ণ স্থান দেখা যায়।', 'M12 21s7-6 7-12a7 7 0 10-14 0c0 6 7 12 7 12zM12 9v.1'],
    ['RecurrenceGuard', 'A returning hazard is flagged.', 'পুরনো ঝুঁকি ফিরে এলে সতর্ক করা হয়।', 'M20 12a8 8 0 11-3-6M18 2v5h-5'],
    ['ShieldVerify', 'The fix is checked before the case closes.', 'সমাধান যাচাইয়ের পরেই কেস বন্ধ হয়।', 'M4 13l5 5L20 6'],
  ]
  return (
    <div>
      <header className="bg-ink text-white sticky top-0 z-30"><div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-4">
        <span className="font-display text-xl flex items-center gap-2 mr-auto"><Shield/>ShromikShield</span>
        <nav className="hidden md:flex gap-5 text-sm"><a href="#/features">{t('How it works', 'যেভাবে কাজ করে')}</a><a href="#/impact">{t('Impact', 'প্রভাব')}</a><a href="#/pricing">{t('Pricing', 'মূল্য')}</a></nav>
        <LangBtn/><a href="#/login" className="btn btn-hi !py-1.5 text-sm whitespace-nowrap">{t('Log in', 'লগ ইন')}</a></div></header>

      <section className="bg-ink text-white overflow-hidden"><div className="max-w-6xl mx-auto px-4 py-14 grid lg:grid-cols-2 gap-10 items-center">
        <div className="enter"><h1 className="text-4xl sm:text-6xl">{t('Three warning signs. One hidden hazard?', 'তিনটি সতর্ক সংকেত। একটি লুকানো বিপদ?')}</h1>
          <p className="mt-4 text-lg text-white/80 max-w-md">{t('A Bangla-first safety platform for garment factories that helps teams connect reports, act and verify the fix.', 'পোশাক কারখানার জন্য বাংলা-প্রথম নিরাপত্তা প্ল্যাটফর্ম: রিপোর্ট যুক্ত করুন, ব্যবস্থা নিন, সমাধান যাচাই করুন।')}</p>
          <div className="mt-7 flex flex-wrap gap-3"><button className="btn btn-hi" onClick={() => enter('worker')}>{t('Report a hazard', 'ঝুঁকি রিপোর্ট করুন')}</button><button className="btn border border-white" onClick={() => enter('officer')}>{t('Officer dashboard', 'কর্মকর্তা ড্যাশবোর্ড')}</button><button className="btn underline" onClick={() => enter('admin')}>{t('Management view', 'ব্যবস্থাপনা ভিউ')}</button></div></div>
        <div className="relative h-80" aria-label="Three reports connect into one possible hazard">
          <svg className="absolute inset-0 size-full" viewBox="0 0 400 320" preserveAspectRatio="none" aria-hidden="true">{[45, 160, 275].map((y) => <path key={y} className="stitch" d={`M180 ${y}C260 ${y} 230 160 300 160`} fill="none" stroke="#ffc21c" strokeWidth="2.5"/>)}</svg>
          {[t('Sparks at panel E-04', 'ই-০৪ প্যানেলে স্ফুলিঙ্গ'), t('Burning smell near E-04', 'ই-০৪ এর কাছে পোড়া গন্ধ'), t('E-04 overheats again', 'ই-০৪ আবার গরম হচ্ছে')].map((x, i) => <div key={i} className="float absolute left-0 w-[46%] rounded-xl bg-white text-ink p-3 text-sm shadow-xl" style={{ top: `${i * 36 + 4}%`, animationDelay: `${i * 0.6}s` }}><b>{t('Worker', 'শ্রমিক')} {'ABC'[i]}</b><br/>{x}</div>)}
          <div className="absolute right-0 top-1/2 -translate-y-1/2 w-[27%]"><div className="pop ring rounded-2xl bg-hi text-ink p-3 text-center font-display" style={{ animationDelay: '1s' }}>{t('Possible electrical hazard', 'সম্ভাব্য বৈদ্যুতিক বিপদ')}</div></div>
        </div></div><div className="hazard h-3"/></section>

      <section id="features" className="max-w-6xl mx-auto px-4 py-14 scroll-mt-16">
        <h2 className="text-3xl">{t('From one report to a verified fix', 'একটি রিপোর্ট থেকে যাচাইকৃত সমাধান')}</h2>
        <ol className="mt-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">{flow.map(([name, , , d], i) => <li key={name}><button onClick={() => { setStep(i); setAuto(false) }} aria-pressed={step === i} className={`w-full h-full rounded-2xl p-4 text-left border-2 transition-all duration-500 hover:-translate-y-1 ${step === i ? 'bg-ink text-white border-hi -translate-y-2 shadow-xl' : 'bg-white border-transparent'}`}>
          <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke={step === i ? '#ffc21c' : '#2f55d4'} strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path key={step === i ? 'on' : 'off'} className={step === i ? 'draw' : ''} pathLength="100" d={d}/></svg>
          <span className="block mt-3 text-sm opacity-60">{i + 1}</span><b className="text-sm break-words">{name}</b></button></li>)}</ol>
        <p key={step} className="enter mt-6 text-xl font-semibold">{L([flow[step][1], flow[step][2]])}</p>
        <button className="underline text-sm mt-1" onClick={() => setAuto(!auto)}>{auto ? t('Pause', 'থামান') : t('Play', 'চালান')}</button>
      </section>

      <section id="impact" className="bg-white scroll-mt-16"><div className="max-w-6xl mx-auto px-4 py-14 grid md:grid-cols-2 gap-8">
        <div><h2 className="text-3xl">{t('Why Bangladesh, why now', 'কেন বাংলাদেশ, কেন এখন')}</h2>
          <dl className="mt-5 space-y-3">{[['4.4M', t('garment workers (Better Work Bangladesh)', 'পোশাক শ্রমিক (Better Work Bangladesh)')], ['$38.7B', t('RMG export earnings, FY 2025–26', 'তৈরি পোশাক রপ্তানি আয়, অর্থবছর ২০২৫–২৬')], ['12.7%', t('used grievance systems (CPD–Christian Aid 2021, 600 workers, general grievances)', 'অভিযোগ ব্যবস্থা ব্যবহার করেছেন (CPD–Christian Aid ২০২১, ৬০০ শ্রমিক, সাধারণ অভিযোগ)')]].map(([n, x]) => <div key={n} className="flex gap-4 items-baseline"><dt className="font-display text-3xl text-thread w-28 shrink-0">{n}</dt><dd>{x}</dd></div>)}</dl></div>
        <div className="panel !bg-ink text-white"><h2 className="text-2xl">{t('UN SDG 8, Target 8.8', 'জাতিসংঘ SDG ৮, লক্ষ্যমাত্রা ৮.৮')}</h2><p className="text-white/75">{t('Safe and secure working environments for all workers. These are proposed pilot targets, not results.', 'সকল শ্রমিকের জন্য নিরাপদ কর্মপরিবেশ। এগুলো প্রস্তাবিত পাইলট লক্ষ্য, অর্জিত ফল নয়।')}</p>
          <ul className="mt-4 space-y-2">{[t('30% shorter median review time', 'পর্যালোচনার মধ্যক সময় ৩০% কমানো'), t('90% verified closure of due cases', 'নির্ধারিত কেসের ৯০% যাচাইকৃত সমাধান'), t('25% fewer overdue actions', 'বিলম্বিত কাজ ২৫% কমানো'), t('80% worker satisfaction', '৮০% শ্রমিক সন্তুষ্টি'), t('Track confirmed recurrence rate', 'নিশ্চিত পুনরাবৃত্তির হার পর্যবেক্ষণ')].map((x) => <li key={x} className="border-l-4 border-hi pl-3">{x}</li>)}</ul></div></div></section>

      <section id="pricing" className="max-w-6xl mx-auto px-4 py-14 scroll-mt-16"><h2 className="text-3xl">{t('Free for workers. Sustainable for factories.', 'শ্রমিকের জন্য ফ্রি। কারখানার জন্য টেকসই।')}</h2><p>{t('Proposed prices, still to be tested.', 'প্রস্তাবিত মূল্য, এখনও যাচাই বাকি।')}</p>
        <div className="mt-6 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">{[[t('Worker', 'শ্রমিক'), t('Free', 'ফ্রি'), t('Report, track, request review', 'রিপোর্ট, ট্র্যাক, রিভিউ অনুরোধ')], ['Factory Basic', 'BDT 5,000', t('Per site per month, core workflow', 'প্রতি সাইট প্রতি মাস, মূল ওয়ার্কফ্লো')], ['Factory Pro', 'BDT 12,000', t('Per site per month, analytics', 'প্রতি সাইট প্রতি মাস, অ্যানালিটিক্স')], ['Enterprise', t('Custom', 'কাস্টম'), t('Multi-site and buyer integrations', 'বহু-সাইট ও ক্রেতা ইন্টিগ্রেশন')]].map(([n, p, d]) => <div key={n} className="panel transition-transform hover:-translate-y-2"><h3 className="text-lg">{n}</h3><p className="font-display text-3xl my-2">{p}</p><p className="text-sm">{d}</p></div>)}</div></section>
      <footer className="bg-ink text-white text-center text-sm p-6">{t('Static frontend prototype by Team Terminal X. No backend or AI model is connected. It does not replace RSC or other complaint channels.', 'টিম Terminal X-এর স্ট্যাটিক ফ্রন্টএন্ড প্রোটোটাইপ। কোনো ব্যাকএন্ড বা AI মডেল যুক্ত নেই। এটি RSC বা অন্য অভিযোগ মাধ্যমের বিকল্প নয়।')}</footer>
    </div>
  )
}
