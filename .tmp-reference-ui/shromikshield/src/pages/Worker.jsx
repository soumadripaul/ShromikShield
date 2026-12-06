import { useEffect, useRef, useState } from 'react'
import { useApp, areas, types, statuses, factories, buildings, floors, media } from '../store.jsx'
import { Title, Tick, Status } from '../ui.jsx'

const Select = ({ label, value, onChange, options }) => <label className="block">{label}<select className="field" value={value} onChange={(e) => onChange(e.target.value)}>{options.map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>

export function Report() {
  const { t, L, lang, add, user, prefs } = useApp()
  const pref = prefs.worker || {}
  const blank = { type: 'electrical', text: '', factory: user.facility || factories[0], building: buildings[0], floor: pref.floor || floors[2], area: pref.department || user.department || 'sewing', asset: '', anon: pref.protected ?? true, danger: false }
  const [f, setF] = useState(blank)
  const set = (k) => (v) => setF((x) => ({ ...x, [k]: v }))
  const [rec, setRec] = useState('idle'), [secs, setSecs] = useState(0), [audio, setAudio] = useState(''), [micError, setMicError] = useState('')
  const [tx, setTx] = useState('idle'), [transcript, setTranscript] = useState(''), [reviewed, setReviewed] = useState(false), [fail, setFail] = useState(false)
  const [photo, setPhoto] = useState(''), [analysis, setAnalysis] = useState('idle'), [done, setDone] = useState('')
  const recorder = useRef(null), alive = useRef(true)

  useEffect(() => { alive.current = true; return () => { alive.current = false; const r = recorder.current; if (r?.state === 'recording') r.stop() } }, [])
  useEffect(() => { if (rec !== 'on') return; const id = setInterval(() => setSecs((s) => s + 1), 1000); return () => clearInterval(id) }, [rec])
  useEffect(() => { if (tx !== 'busy') return; const id = setTimeout(() => { if (fail) return setTx('failed'); setTranscript(t('Sparks are coming from panel E-04 in the sewing section.', 'সেলাই সেকশনের ই-০৪ প্যানেল থেকে স্ফুলিঙ্গ বের হচ্ছে।')); setReviewed(false); setTx('done') }, 1800); return () => clearTimeout(id) }, [tx])
  useEffect(() => { if (analysis !== 'busy') return; const id = setTimeout(() => setAnalysis('done'), 1500); return () => clearTimeout(id) }, [analysis])

  const useAudio = (blob) => { setAudio(URL.createObjectURL(blob)); setTranscript(''); setTx('busy') }
  const start = async () => {
    setMicError('')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const r = new MediaRecorder(stream), chunks = []
      r.ondataavailable = (e) => chunks.push(e.data)
      r.onstop = () => { stream.getTracks().forEach((x) => x.stop()); if (alive.current) useAudio(new Blob(chunks, { type: r.mimeType })) }
      recorder.current = r; r.start(); setSecs(0); setRec('on'); setAudio(''); setTx('idle')
    } catch { setMicError(t('Microphone is not available. Upload an audio file or type instead.', 'মাইক্রোফোন পাওয়া যাচ্ছে না। অডিও ফাইল দিন অথবা লিখুন।')) }
  }
  const stop = () => { recorder.current?.stop(); setRec('idle') }
  const removeAudio = () => { setAudio(''); setTx('idle'); setTranscript('') }

  const words = (f.text + ' ' + transcript).trim()
  const missing = [!f.asset && t('Machine or spot', 'মেশিন বা জায়গা'), !photo && t('Photo', 'ছবি'), !words && t('Written description', 'লিখিত বিবরণ')].filter(Boolean)
  const submit = (e) => {
    e.preventDefault()
    const body = words || t('Voice report (audio only)', 'ভয়েস রিপোর্ট (শুধু অডিও)')
    const id = add({ ...f, asset: f.asset || '-', en: body, bn: body, original: f.text, transcript, transcriptReviewed: reviewed, hasAudio: !!audio, hasPhoto: !!photo, officer: '', ...(f.danger ? { s: 95 } : {}), e: null })
    media[id] = { audio, photo }; setDone(id)
  }
  const again = () => { setF(blank); removeAudio(); setPhoto(''); setAnalysis('idle'); setDone('') }

  if (done) return (<div className="panel max-w-md mx-auto text-center py-12"><div className="flex justify-center"><Tick size={96}/></div><h1 className="text-2xl mt-3">{t('Report submitted', 'রিপোর্ট জমা হয়েছে')}</h1><p>{t('Your reference number', 'আপনার রেফারেন্স নম্বর')}</p><p className="pop font-display text-3xl my-2">{done}</p>
    <a className="btn btn-main inline-block m-1" href="#/track">{t('Track report', 'রিপোর্ট ট্র্যাক করুন')}</a><button className="btn btn-line m-1" onClick={again}>{t('Submit another report', 'আরেকটি রিপোর্ট দিন')}</button></div>)

  return (<>
    <Title name="SafeVoice">{t('Record, upload or type. Recordings stay in this browser; transcription and analysis are simulated.', 'রেকর্ড করুন, ফাইল দিন বা লিখুন। রেকর্ডিং এই ব্রাউজারেই থাকে; ট্রান্সক্রিপশন ও বিশ্লেষণ কাল্পনিক।')}</Title>
    <form onSubmit={submit} className="grid lg:grid-cols-2 gap-4 items-start">
      <div className="space-y-4">
        <div className="panel text-center">
          <button type="button" onClick={rec === 'on' ? stop : start} aria-label={rec === 'on' ? 'Stop recording' : 'Start recording'} className={`size-24 rounded-full inline-grid place-items-center transition-transform hover:scale-105 ${rec === 'on' ? 'bg-alarm ring' : 'bg-hi'}`}>{rec === 'on' ? <span className="size-7 rounded bg-white"/> : <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="#13204a" strokeWidth="2"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/></svg>}</button>
          <div className="h-12 my-2 flex items-center justify-center gap-1" aria-hidden="true">{Array.from({ length: 28 }, (_, i) => <span key={i} className={`w-1 rounded bg-thread ${rec === 'on' ? 'wave h-10' : 'h-1'}`} style={{ animationDelay: `${(i % 7) * 0.11}s` }}/>)}</div>
          <p className="text-sm">{rec === 'on' ? t(`Recording ${secs}s. Tap to stop.`, `রেকর্ড হচ্ছে ${secs} সে.। থামাতে চাপুন।`) : audio ? t('Tap to record again', 'আবার রেকর্ড করতে চাপুন') : t('Tap to record', 'রেকর্ড করতে চাপুন')}</p>
          {micError && <p role="alert" className="text-alarm text-sm mt-2">{micError}</p>}
          <label className="block underline text-sm mt-2 cursor-pointer">{t('Upload an audio file', 'অডিও ফাইল আপলোড করুন')}<input type="file" accept="audio/*" className="sr-only" onChange={(e) => { if (e.target.files[0]) useAudio(e.target.files[0]); e.target.value = '' }}/></label>
          {audio && <div className="enter mt-3 space-y-2"><p className="text-sm font-semibold">{t('Original audio', 'মূল অডিও')}</p><audio controls src={audio} className="w-full"/><button type="button" className="underline text-sm text-alarm" onClick={removeAudio}>{t('Remove audio', 'অডিও মুছুন')}</button></div>}
          <label className="flex justify-center gap-2 text-xs mt-3 text-ink/60"><input type="checkbox" checked={fail} onChange={(e) => setFail(e.target.checked)}/>{t('Demo: make transcription fail', 'ডেমো: ট্রান্সক্রিপশন ব্যর্থ করুন')}</label>
          {tx === 'busy' && <p role="status" className="mt-3"><span className="hazard block h-2 rounded"/>{t('Transcribing (simulated)', 'ট্রান্সক্রাইব হচ্ছে (কাল্পনিক)')}</p>}
          {tx === 'failed' && <div role="alert" className="enter mt-3 rounded-xl bg-alarm/10 p-3 text-sm">{t('Transcription failed. You can still submit the original audio.', 'ট্রান্সক্রিপশন ব্যর্থ। মূল অডিওসহ জমা দিতে পারবেন।')} <button type="button" className="underline" onClick={() => setTx('busy')}>{t('Try again', 'আবার চেষ্টা')}</button></div>}
          {tx === 'done' && <div className="enter mt-3 text-left"><label>{t('Review and edit the transcript', 'ট্রান্সক্রিপ্ট দেখে ঠিক করুন')}<textarea className="field" rows="3" value={transcript} onChange={(e) => { setTranscript(e.target.value); setReviewed(false) }}/></label><label className="flex gap-2 text-sm"><input type="checkbox" checked={reviewed} onChange={(e) => setReviewed(e.target.checked)}/>{t('I checked this transcript', 'আমি ট্রান্সক্রিপ্টটি যাচাই করেছি')}</label></div>}
        </div>
        <div className="panel"><label>{t('Describe the hazard in text', 'লিখে ঝুঁকির বিবরণ দিন')}<textarea lang={lang} rows="3" className="field" value={f.text} onChange={(e) => set('text')(e.target.value)}/></label>
          <label className="mt-3 block rounded-xl border-2 border-dashed border-ink/20 p-4 text-center cursor-pointer hover:border-thread">{t('Add a photo (optional)', 'ছবি যোগ করুন (ঐচ্ছিক)')}<input type="file" accept="image/*" className="sr-only" onChange={(e) => { if (e.target.files[0]) setPhoto(URL.createObjectURL(e.target.files[0])); e.target.value = '' }}/></label>
          {photo && <div className="pop text-center mt-2"><img src={photo} alt={t('Photo preview', 'ছবির প্রিভিউ')} className="max-h-40 mx-auto rounded-lg"/><button type="button" className="underline text-sm text-alarm" onClick={() => setPhoto('')}>{t('Remove photo', 'ছবি মুছুন')}</button></div>}</div>
      </div>
      <div className="space-y-4">
        <div className="panel space-y-3">
          <Select label={t('Report category', 'রিপোর্টের ধরন')} value={f.type} onChange={set('type')} options={Object.entries(types).map(([k, v]) => [k, L(v)])}/>
          <div className="grid grid-cols-2 gap-3">
            <Select label={t('Factory', 'কারখানা')} value={f.factory} onChange={set('factory')} options={factories.map((x) => [x, x])}/>
            <Select label={t('Building', 'ভবন')} value={f.building} onChange={set('building')} options={buildings.map((x) => [x, x])}/>
            <Select label={t('Floor', 'তলা')} value={f.floor} onChange={set('floor')} options={floors.map((x) => [x, x])}/>
            <Select label={t('Department', 'বিভাগ')} value={f.area} onChange={set('area')} options={Object.entries(areas).map(([k, v]) => [k, L(v)])}/>
          </div>
          <label className="block">{t('Machine or spot (optional)', 'মেশিন বা জায়গা (ঐচ্ছিক)')}<input className="field" value={f.asset} placeholder="E-04" onChange={(e) => set('asset')(e.target.value)}/></label>
          <label className="flex gap-2"><input type="checkbox" checked={f.anon} onChange={(e) => set('anon')(e.target.checked)}/>{t('Request protected reporting', 'সুরক্ষিত রিপোর্টিং চাই')}</label>
          <label className="flex gap-2 text-alarm font-semibold"><input type="checkbox" checked={f.danger} onChange={(e) => set('danger')(e.target.checked)}/>{t('There is immediate danger', 'তাৎক্ষণিক বিপদ আছে')}</label>
          {f.danger && <p className="enter rounded-xl bg-alarm text-white p-3">{t('Move to safety first. Raise the alarm and call', 'আগে নিরাপদ স্থানে যান। সবাইকে সতর্ক করুন এবং কল করুন')} <a href="tel:999" className="underline font-bold">999</a></p>}
        </div>
        <div className="panel">
          <button type="button" className="btn btn-line" disabled={!words || analysis === 'busy'} onClick={() => setAnalysis('busy')}>{t('Run hazard analysis (simulated)', 'ঝুঁকি বিশ্লেষণ (কাল্পনিক)')}</button>
          {analysis === 'busy' && <div role="status" className="hazard h-2 rounded mt-3"/>}
          {analysis === 'done' && <dl className="enter mt-3 text-sm space-y-1">
            <div><dt className="inline font-semibold">{t('Suggested class: ', 'প্রস্তাবিত শ্রেণি: ')}</dt><dd className="inline">{L(types[f.type])}</dd> <span className="text-ink/60">({t('from your selection', 'আপনার বাছাই থেকে')})</span></div>
            <div><dt className="inline font-semibold">{t('Context: ', 'প্রসঙ্গ: ')}</dt><dd className="inline">{f.factory}, {f.building}, {f.floor}, {L(areas[f.area])}{f.asset && `, ${f.asset}`}</dd></div>
            <div><dt className="inline font-semibold">{t('Missing: ', 'অনুপস্থিত: ')}</dt><dd className="inline">{missing.join(', ') || t('Nothing obvious', 'তেমন কিছু নয়')}</dd></div>
            <p className="rounded-lg bg-hi/30 p-2">{t('Uncertain: this is a demonstration, not a diagnosis. A safety officer decides.', 'অনিশ্চিত: এটি ডেমো, চূড়ান্ত সিদ্ধান্ত নয়। কর্মকর্তা সিদ্ধান্ত নেবেন।')}</p></dl>}
        </div>
        <button className="btn btn-main w-full" disabled={(!words && !audio) || rec === 'on' || tx === 'busy' || (pref.transcriptReview && tx === 'done' && !reviewed)}>{t('Submit report', 'রিপোর্ট জমা দিন')}</button>
      </div>
    </form></>)
}

export function Track() {
  const { t, L, incidents, update, setToast } = useApp()
  const [q, setQ] = useState(''), [open, setOpen] = useState(''), [reason, setReason] = useState('')
  const mine = incidents.filter((i) => i.mine && i.id.toLowerCase().includes(q.trim().toLowerCase()))
  const order = Object.keys(statuses)
  const copy = async (id) => { try { await navigator.clipboard.writeText(id); setToast(t('Reference copied', 'রেফারেন্স কপি হয়েছে')) } catch { setToast(t(`Copy not available: ${id}`, `কপি করা যায়নি: ${id}`)) } }
  return (<><Title name={t('Track report', 'রিপোর্ট ট্র্যাক')}>{t('Search by reference number.', 'রেফারেন্স নম্বর দিয়ে খুঁজুন।')}</Title>
    <input className="field max-w-xs mb-4" aria-label="Reference" placeholder="SS-101" value={q} onChange={(e) => setQ(e.target.value)}/>
    <div className="space-y-3">{mine.map((i) => <article key={i.id} className="panel enter">
      <div className="flex flex-wrap justify-between gap-2"><span><b>{i.id}</b> <button className="underline text-sm ml-2" onClick={() => copy(i.id)}>{t('Copy', 'কপি')}</button></span><Status s={i.status}/></div>
      <p>{L([i.en, i.bn])}</p>
      <ol className="grid grid-cols-5 gap-1 mt-3">{order.map((s, n) => <li key={s} className="text-[11px] sm:text-sm"><span className="block h-2 rounded bg-paper overflow-hidden mb-1">{n <= order.indexOf(i.status) && <span className="grow block h-full bg-safe" style={{ animationDelay: `${n * 0.15}s` }}/>}</span>{L(statuses[s])}</li>)}</ol>
      <button className="underline text-sm mt-3" aria-expanded={open === i.id} onClick={() => { setOpen(open === i.id ? '' : i.id); setReason('') }}>{t('Details', 'বিস্তারিত')}</button>
      {open === i.id && <div className="enter mt-3 space-y-3">
        <dl className="grid sm:grid-cols-2 gap-x-4 gap-y-1 text-sm">{[[t('Category', 'ধরন'), L(types[i.type])], [t('Submitted', 'জমার তারিখ'), i.date], [t('Factory', 'কারখানা'), i.factory], [t('Floor', 'তলা'), `${i.building}, ${i.floor}`], [t('Department', 'বিভাগ'), L(areas[i.area])], [t('Privacy', 'গোপনীয়তা'), i.anon ? t('Protected requested', 'সুরক্ষিত অনুরোধ') : t('Standard', 'সাধারণ')], [t('Original submission', 'মূল রিপোর্ট'), i.original ?? L([i.en, i.bn])], [t('Reviewed transcript', 'যাচাইকৃত ট্রান্সক্রিপ্ট'), i.transcript ? `${i.transcript} ${i.transcriptReviewed ? '' : t('(not reviewed)', '(যাচাই হয়নি)')}` : t('None', 'নেই')], [t('Human review', 'মানব পর্যালোচনা'), i.status === 'new' ? t('Waiting', 'অপেক্ষমাণ') : t('Started', 'শুরু হয়েছে')], [t('Corrective action', 'সংশোধনী কাজ'), i.actionStatus || t('Not assigned', 'দেওয়া হয়নি')], [t('Verification', 'যাচাই'), i.status === 'closed' ? t('Verified', 'যাচাইকৃত') : t('Not verified', 'যাচাই হয়নি')]].map(([k, v]) => <div key={k}><dt className="font-semibold">{k}</dt><dd>{v || t('None', 'নেই')}</dd></div>)}</dl>
        {media[i.id]?.audio && <audio controls src={media[i.id].audio} className="w-full"/>}
        {i.reopen ? <p className="rounded-lg bg-hi/30 p-2 text-sm">{t('Reopening requested: ', 'পুনরায় খোলার অনুরোধ: ')}{i.reopen}</p> : <div><label>{t('Reason for reopening or review', 'পুনরায় খোলা বা রিভিউয়ের কারণ')}<textarea className="field" value={reason} onChange={(e) => setReason(e.target.value)}/></label><button className="btn btn-line text-sm mt-1" disabled={!reason.trim()} onClick={() => { update(i.id, { reopen: reason.trim() }, 'Worker requested reopening'); setToast(t('Request sent (demo)', 'অনুরোধ পাঠানো হয়েছে (ডেমো)')) }}>{t('Request reopening', 'পুনরায় খোলার অনুরোধ')}</button></div>}
      </div>}</article>)}
      {!mine.length && <p className="panel">{t('No report matches this reference.', 'এই রেফারেন্সে কোনো রিপোর্ট নেই।')}</p>}</div>
    <a href="#/report" className="btn btn-main inline-block mt-4">{t('Submit another report', 'আরেকটি রিপোর্ট দিন')}</a></>)
}

export function Emergency() {
  const { t } = useApp()
  return (<><Title name={t('Emergency guidance', 'জরুরি নির্দেশনা')}>{t('Safety first: do not stop to record or photograph. Your factory emergency plan comes first.', 'আগে নিরাপত্তা: রেকর্ড বা ছবি তুলতে থামবেন না। কারখানার জরুরি পরিকল্পনা আগে মানুন।')}</Title>
    <a href="tel:999" className="ring btn bg-alarm text-white inline-block text-2xl mb-2">{t('Call 999', '৯৯৯ এ কল করুন')}</a>
    <p className="mb-5">{t('Also tell your floor supervisor and fire safety officer.', 'ফ্লোর সুপারভাইজার ও ফায়ার সেফটি অফিসারকেও জানান।')}</p>
    <div className="grid md:grid-cols-3 gap-4">{[[t('Fire or smoke', 'আগুন বা ধোঁয়া'), t('Raise the alarm. Leave by the nearest safe exit. Stay low in smoke. Do not use lifts.', 'অ্যালার্ম বাজান। কাছের নিরাপদ পথে বের হন। ধোঁয়ায় নিচু হয়ে চলুন। লিফট ব্যবহার করবেন না।')], [t('Electric shock', 'বিদ্যুৎস্পৃষ্ট'), t('Do not touch the person while power is on. Switch off power only if safe. Call for help.', 'বিদ্যুৎ চালু থাকলে ব্যক্তিকে স্পর্শ করবেন না। নিরাপদ হলে সংযোগ বন্ধ করুন। সাহায্য ডাকুন।')], [t('Chemical leak', 'রাসায়নিক লিক'), t('Move away and upwind. Do not touch or smell it. Warn others and call a trained person.', 'দূরে সরে যান। স্পর্শ বা গন্ধ নেবেন না। অন্যদের সতর্ক করে প্রশিক্ষিত ব্যক্তিকে ডাকুন।')]].map(([h, p], i) => <div key={i} className="panel enter border-t-4 !border-t-alarm" style={{ animationDelay: `${i * 0.15}s` }}><h2 className="text-xl">{h}</h2><p className="mt-2">{p}</p></div>)}</div></>)
}
