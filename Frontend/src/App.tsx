import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { useLocation, useNavigate } from 'react-router'
import {
  AlertTriangle,
  AudioLines,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock3,
  Copy,
  FileAudio2,
  FileSearch,
  ImagePlus,
  Info,
  LockKeyhole,
  LogOut,
  MapPin,
  Mic,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  Siren,
  Shield,
  ShieldCheck,
  Sparkles,
  StopCircle,
  Upload,
  X,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { SiteFooter } from '@/components/shared/SiteFooter'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
  createDemoReport,
  findDemoReport,
  requestDemoReopening,
  type DemoReport,
} from '@/demo/demoWorkflow'
import { useAuth } from './app/roleContext'
import type { ReportType } from '@/types/report'
import { LanguageToggle, Localized, useI18n } from '@/i18n/I18nContext'
import './App.css'

type Page = 'report' | 'track'

function App() {
  const { t } = useI18n()
  const reportTypes: { id: ReportType; label: string; detail: string }[] = [
    { id: 'incident', label: t('Incident'), detail: t('Someone was injured or property was damaged') },
    { id: 'near-miss', label: t('Near miss'), detail: t('An accident almost happened, but did not') },
    { id: 'hazard', label: t('Hazard'), detail: t('A possible danger in the workplace') },
  ]
  const { locale } = useI18n()
  const location = useLocation()
  const navigate = useNavigate()
  const { userName, userIdentifier, logout } = useAuth()
  const initialReference = location.pathname === '/worker/track'
    ? new URLSearchParams(location.search).get('reference') ?? ''
    : ''
  const initialTrackedReport = initialReference ? findDemoReport(initialReference) : null
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const page: Page = location.pathname === '/worker/track' ? 'track' : 'report'
  const [reportType, setReportType] = useState<ReportType>('hazard')
  const [description, setDescription] = useState('')
  const [protectedReport, setProtectedReport] = useState(false)
  const [locationFactory, setLocationFactory] = useState('Dhaka Unit A — Garments Factory')
  const [locationBuilding, setLocationBuilding] = useState('Building A')
  const [locationFloor, setLocationFloor] = useState('3rd floor')
  const [locationDepartment, setLocationDepartment] = useState('Sewing department')
  const [machineAssetId, setMachineAssetId] = useState('')
  const [immediateDanger, setImmediateDanger] = useState(
    () => location.pathname === '/worker/report' && new URLSearchParams(location.search).get('immediate') === '1',
  )
  const [transcriptReview, setTranscriptReview] = useState('')
  const [reopeningRequested, setReopeningRequested] = useState(false)
  const [reopeningReason, setReopeningReason] = useState('')
  const [audioFile, setAudioFile] = useState<File | null>(null)
  const [audioUrl, setAudioUrl] = useState<string | null>(null)
  const [photoFile, setPhotoFile] = useState<File | null>(null)
  const [photoUrl, setPhotoUrl] = useState<string | null>(null)
  const [recording, setRecording] = useState(false)
  const [recordingSeconds, setRecordingSeconds] = useState(0)
  const [recordingError, setRecordingError] = useState('')
  const [submitError, setSubmitError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [report, setReport] = useState<DemoReport | null>(initialTrackedReport)
  const [referenceInput, setReferenceInput] = useState(initialReference)
  const [trackState, setTrackState] = useState<'idle' | 'found' | 'not-found'>(
    initialReference ? (initialTrackedReport ? 'found' : 'not-found') : 'idle',
  )
  const [copyMessage, setCopyMessage] = useState('')
  const [transcriptionState, setTranscriptionState] = useState<'idle' | 'processing' | 'ready' | 'failed'>('idle')
  const [analysisVisible, setAnalysisVisible] = useState(false)

  const recorderRef = useRef<MediaRecorder | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const discardRecordingRef = useRef(false)
  const recordingRequestRef = useRef(false)
  const audioInputRef = useRef<HTMLInputElement>(null)
  const photoInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!recording) return
    const timer = window.setInterval(() => setRecordingSeconds((seconds) => seconds + 1), 1000)
    return () => window.clearInterval(timer)
  }, [recording])

  useEffect(() => {
    return () => {
      recordingRequestRef.current = false
      streamRef.current?.getTracks().forEach((track) => track.stop())
    }
  }, [])

  useEffect(() => {
    if (!audioUrl) return
    return () => URL.revokeObjectURL(audioUrl)
  }, [audioUrl])

  useEffect(() => {
    if (!photoUrl) return
    return () => URL.revokeObjectURL(photoUrl)
  }, [photoUrl])

  async function startRecording() {
    setRecordingError('')
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setRecordingError('এই ব্রাউজারে অডিও রেকর্ড করা যাচ্ছে না। চাইলে নিচে লিখে রিপোর্ট দিন।')
      return
    }

    recordingRequestRef.current = true
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      if (!recordingRequestRef.current) {
        stream.getTracks().forEach((track) => track.stop())
        return
      }
      recordingRequestRef.current = false
      discardRecordingRef.current = false
      const recorder = new MediaRecorder(stream)
      const chunks: BlobPart[] = []
      streamRef.current = stream
      recorderRef.current = recorder
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunks.push(event.data)
      }
      recorder.onstop = () => {
        stream.getTracks().forEach((track) => track.stop())
        streamRef.current = null
        if (discardRecordingRef.current) {
          discardRecordingRef.current = false
          setRecording(false)
          setRecordingSeconds(0)
          return
        }
        const recordingBlob = new Blob(chunks, { type: recorder.mimeType || 'audio/webm' })
        const file = new File([recordingBlob], `safevoice-${Date.now()}.webm`, {
          type: recordingBlob.type,
        })
        setAudioFile(file)
        setAudioUrl(URL.createObjectURL(recordingBlob))
        setTranscriptionState('idle')
        setRecording(false)
        setRecordingSeconds(0)
      }
      recorder.start()
      setRecording(true)
    } catch {
      recordingRequestRef.current = false
      streamRef.current?.getTracks().forEach((track) => track.stop())
      streamRef.current = null
      setRecordingError('মাইক্রোফোন চালু করা যায়নি। অনুমতি দিন, অথবা লিখে রিপোর্ট করুন।')
    }
  }

  function stopRecording() {
    if (recorderRef.current?.state === 'recording') recorderRef.current.stop()
  }

  function removeAudio() {
    setAudioFile(null)
    setAudioUrl(null)
    setTranscriptionState('idle')
    setTranscriptReview('')
  }

  function handlePhotoChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return
    setPhotoFile(file)
    setPhotoUrl(URL.createObjectURL(file))
    event.target.value = ''
  }

  function removePhoto() {
    setPhotoFile(null)
    setPhotoUrl(null)
  }

  async function submitReport(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSubmitting) return
    setSubmitError('')
    if (!description.trim() && !audioFile) {
      setSubmitError('রিপোর্ট লিখুন অথবা কণ্ঠে রেকর্ড করুন।')
      return
    }

    setIsSubmitting(true)
    try {
      const newReport = createDemoReport({
        type: reportType,
        originalText: description,
        originalAudio: audioFile,
        photoEvidence: photoFile,
        protectedReportingRequested: protectedReport,
        location: {
          factory: locationFactory,
          building: locationBuilding,
          floor: locationFloor,
          department: locationDepartment,
        },
        transcriptReview: transcriptReview.trim() || undefined,
        machineAssetId: machineAssetId.trim() || undefined,
        immediateDanger,
      })
      setReport(newReport)
      setReferenceInput(newReport.reference)
      setTrackState('found')
      navigate('/worker/track')
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? `রিপোর্ট জমা দেওয়া যায়নি: ${error.message}`
          : 'রিপোর্ট জমা দেওয়া যায়নি। আবার চেষ্টা করুন।',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  async function findReport(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!referenceInput.trim()) {
      setTrackState('idle')
      return
    }
    const matchedReport = findDemoReport(referenceInput)
    setReport(matchedReport)
    setTrackState(matchedReport ? 'found' : 'not-found')
  }

  async function copyReference() {
    if (!report) return
    try {
      await navigator.clipboard.writeText(report.reference)
      setCopyMessage('রেফারেন্স কপি হয়েছে')
    } catch {
      setCopyMessage('কপি করা যায়নি—রেফারেন্সটি হাতে লিখে রাখুন')
    }
  }

  function startNewReport() {
    if (recording || recordingRequestRef.current) {
      discardRecordingRef.current = true
      recordingRequestRef.current = false
      stopRecording()
    }
    removeAudio()
    removePhoto()
    setReportType('hazard')
    setDescription('')
    setProtectedReport(false)
    setMachineAssetId('')
    setImmediateDanger(false)
    setSubmitError('')
    setRecordingError('')
    setCopyMessage('')
    setTrackState('idle')
    setTranscriptReview('')
    setTranscriptionState('idle')
    setAnalysisVisible(false)
    setReopeningRequested(false)
    setReopeningReason('')
    navigate('/worker/report')
  }

  function openTracking() {
    if (recording || recordingRequestRef.current) {
      discardRecordingRef.current = true
      recordingRequestRef.current = false
      stopRecording()
    }
    navigate('/worker/track')
    setTrackState('idle')
  }

  const reportTypeLabel = (type: ReportType) =>
    reportTypes.find((option) => option.id === type)?.label ?? t('Report')

  function simulateTranscript(result: 'ready' | 'failed') {
    setTranscriptionState('processing')
    window.setTimeout(() => {
      setTranscriptionState(result)
      if (result === 'ready') {
        setTranscriptReview(t('I saw a hazard in the workplace that needs attention.'))
      } else {
        setTranscriptReview('')
      }
    }, 450)
  }

  return (
    <Localized>
    <div className="app-shell">
      <a className="skip-link" href="#worker-main-content">Skip to main content</a>
      <header className="route-group-header">
        <button className="route-group-brand" type="button" onClick={startNewReport} aria-label="ShromikShield home">
          <span className="brand-mark" aria-hidden="true"><ShieldCheck size={18} /></span>
          <span>Shromik<strong>Shield</strong></span>
        </button>
        <nav className="route-group-nav" aria-label="Worker navigation">
          <button
            type="button"
            className={page === 'report' ? 'active' : undefined}
            onClick={startNewReport}
          >
            New report
          </button>
          <button
            type="button"
            className={page === 'track' ? 'active' : undefined}
            onClick={openTracking}
          >
            Find report
          </button>
          <button type="button" onClick={() => navigate('/worker/reports')}>My reports</button>
          <button type="button" onClick={() => navigate('/worker/emergency')}>Emergency</button>
        </nav>
        <div className="workspace-role-controls">
          <LanguageToggle compact />
          <StatusBadge label="Worker" variant="secondary" />
          <Button variant="ghost" size="sm" onClick={logout} title="Logout">
            <LogOut size={15} aria-hidden="true" />
            <span className="signout-label">Logout</span>
          </Button>
        </div>
      </header>

      <div className={`workspace ${sidebarOpen ? '' : 'sidebar-collapsed'}`}>
        {sidebarOpen ? (
          <aside className="sidebar" aria-label="Worker sidebar navigation">
            <div className="sidebar-top-bar">
              <button
                type="button"
                className="sidebar-toggle-btn"
                onClick={() => setSidebarOpen(false)}
                aria-expanded={true}
                aria-label="Close sidebar"
                title="Close sidebar"
              >
                <PanelLeftClose size={16} aria-hidden="true" />
              </button>
            </div>
            <div className="worker-profile">
              <div className="profile-avatar" aria-hidden="true">W</div>
              <div className="worker-profile-details">
                <strong title={userName}>{userName}</strong>
                <span className="worker-id">{userIdentifier}</span>
                <span className="worker-role">Worker</span>
              </div>
            </div>
            <div className="sidebar-label">Navigation</div>
            <nav className="side-nav" aria-label="প্রধান নেভিগেশন">
              <button
                className={`nav-item ${page === 'report' ? 'active' : ''}`}
                type="button"
                onClick={startNewReport}
              >
                <span className="nav-icon"><AudioLines size={17} /></span>
                <span>New report</span>
                {page === 'report' && <span className="nav-indicator" />}
              </button>
              <button
                className={`nav-item ${page === 'track' ? 'active' : ''}`}
                type="button"
                onClick={openTracking}
              >
                <span className="nav-icon"><Clock3 size={17} /></span>
                <span>Find report</span>
                {page === 'track' && <span className="nav-indicator" />}
              </button>
              <button className="nav-item" type="button" onClick={() => navigate('/worker/reports')}>
                <span className="nav-icon"><FileSearch size={17} /></span>
                <span>My reports</span>
              </button>
              <button className="nav-item emergency-nav-item" type="button" onClick={() => navigate('/worker/emergency')}>
                <span className="nav-icon"><Siren size={17} /></span>
                <span>Emergency</span>
              </button>
              <button
                className="nav-item"
                type="button"
                onClick={() => navigate('/settings')}
              >
                <span className="nav-icon"><Settings size={17} /></span>
                <span>Settings</span>
              </button>
            </nav>
            <div className="worker-sidebar-footer">
              <LanguageToggle compact />
              <Button variant="outline" size="sm" onClick={logout}>
                <LogOut size={15} aria-hidden="true" /> Logout
              </Button>
            </div>
          </aside>
        ) : (
          <div className="worker-collapsed-rail">
            <button
              type="button"
              className="sidebar-toggle-btn"
              onClick={() => setSidebarOpen(true)}
              aria-expanded={false}
              aria-label="Expand sidebar"
              title="Expand sidebar"
            >
              <PanelLeftOpen size={16} aria-hidden="true" />
            </button>
          </div>
        )}

        <main id="worker-main-content" className="main-content" tabIndex={-1}>
          <div className="mobile-heading">
            <span className="eyebrow"><span className="eyebrow-dot" /> নিরাপদ কর্মস্থল, সবার অধিকার</span>
            <h1>{page === 'report' ? 'আপনার কথা জানান' : 'আপনার রিপোর্ট খুঁজুন'}</h1>
          </div>
          {page === 'report' ? (
            <section className="report-page" aria-labelledby="report-title">
              <div className="page-heading desktop-heading">
                <div>
                  <span className="eyebrow"><span className="eyebrow-dot" /> নিরাপদ কর্মস্থল, সবার অধিকার</span>
                  <h1 id="report-title">আপনার কথা জানান</h1>
                  <p>কর্মস্থলে কোনো ঝুঁকি দেখলে বা দুর্ঘটনা ঘটলে আমাদের জানান।</p>
                </div>
                <div className="step-counter"><span>১</span><i />২</div>
              </div>

              {report && (
                <div className="success-banner" role="status">
                  <CheckCircle2 size={19} />
                  <div><strong>আপনার আগের রিপোর্ট আছে</strong><span>রেফারেন্স: {report.reference}</span></div>
                  <Button type="button" variant="outline" size="sm" onClick={() => navigate('/worker/track')}>দেখুন</Button>
                </div>
              )}

              <form className="report-form" onSubmit={submitReport}>
                <Card className="form-card">
                  <CardHeader className="section-header">
                    <div className="section-number">01</div>
                    <div>
                      <CardTitle>কী ঘটেছে?</CardTitle>
                      <p>রিপোর্টের ধরন বেছে নিন</p>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="type-grid" role="group" aria-label="রিপোর্টের ধরন">
                      {reportTypes.map((option) => (
                        <button
                          key={option.id}
                          className={`type-option ${reportType === option.id ? 'selected' : ''}`}
                          type="button"
                          aria-pressed={reportType === option.id}
                          onClick={() => setReportType(option.id)}
                        >
                          <span className={`type-radio ${reportType === option.id ? 'checked' : ''}`}>
                            {reportType === option.id && <Check size={12} />}
                          </span>
                          <strong>{option.label}</strong>
                          <small>{option.detail}</small>
                        </button>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card className="form-card">
                  <CardHeader className="section-header">
                    <div className="section-number">02</div>
                    <div>
                      <CardTitle>আপনার অভিজ্ঞতা বলুন</CardTitle>
                      <p>লিখুন বা কণ্ঠে রেকর্ড করুন—যেটি আপনার জন্য সহজ</p>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="recording-panel">
                      <div className={`mic-orbit ${recording ? 'is-recording' : ''}`}>
                        <span className="mic-inner">{recording ? <AudioLines size={22} /> : <Mic size={22} />}</span>
                      </div>
                      <div className="record-copy">
                        <strong>{recording ? 'রেকর্ড হচ্ছে…' : audioFile ? 'আপনার অডিও রেকর্ড হয়েছে' : 'কণ্ঠে বলুন'}</strong>
                        <span>
                          {recording
                            ? `${String(Math.floor(recordingSeconds / 60)).padStart(2, '0')}:${String(recordingSeconds % 60).padStart(2, '0')} · থামাতে বোতাম চাপুন`
                            : 'আপনার কথা অডিও হিসেবে থাকবে; কোনো AI ট্রান্সক্রিপশন চালু নেই'}
                        </span>
                      </div>
                      {recording ? (
                        <Button type="button" className="stop-button" onClick={stopRecording}>
                          <StopCircle size={16} /> থামান
                        </Button>
                      ) : audioFile ? (
                        <Button type="button" variant="outline" onClick={removeAudio}>আবার রেকর্ড</Button>
                      ) : (
                        <Button type="button" className="record-button" onClick={startRecording}>
                          <Mic size={16} /> রেকর্ড শুরু
                        </Button>
                      )}
                    </div>
                    {recordingError && <p className="inline-error" role="alert">{recordingError}</p>}
                    {audioUrl && (
                      <div className="audio-preview">
                        <FileAudio2 size={17} />
                        <audio controls src={audioUrl} aria-label="মূল রেকর্ড করা অডিও" />
                        <button type="button" aria-label="অডিও সরান" onClick={removeAudio}><X size={16} /></button>
                      </div>
                    )}
                    {audioFile && (
                      <div className="transcript-review">
                        <label htmlFor="transcript-review">
                          <strong>এআই ট্রান্সক্রিপ্ট পর্যালোচনা</strong>
                          <span>মূল অডিও অপরিবর্তিত থাকবে</span>
                        </label>
                        <div className="demo-ai-controls" aria-label="ট্রান্সক্রিপ্ট পরীক্ষা">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            disabled={transcriptionState === 'processing'}
                            onClick={() => simulateTranscript('ready')}
                          >
                            ট্রান্সক্রিপ্ট তৈরি করুন
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            disabled={transcriptionState === 'processing'}
                            onClick={() => simulateTranscript('failed')}
                          >
                            অডিও অস্পষ্ট হলে
                          </Button>
                        </div>
                        {transcriptionState === 'processing' && (
                          <p className="ai-state ai-processing" role="status">ট্রান্সক্রিপশন প্রক্রিয়াধীন… রিপোর্ট জমা দেওয়া এখনো সম্ভব।</p>
                        )}
                        {transcriptionState === 'failed' && (
                          <p className="ai-state ai-failed" role="alert">এআই অডিও বুঝতে পারেনি। মূল অডিওসহ রিপোর্ট জমা দেওয়া যাবে।</p>
                        )}
                        {transcriptionState === 'ready' && (
                          <p className="ai-state ai-ready" role="status">ট্রান্সক্রিপ্ট তৈরি হয়েছে—জমা দেওয়ার আগে প্রয়োজনে সংশোধন করুন।</p>
                        )}
                        <Textarea
                          id="transcript-review"
                          value={transcriptReview}
                          onChange={(event) => setTranscriptReview(event.target.value)}
                          placeholder="রেকর্ডে কী বলা হয়েছে তা লিখে সংশোধন করুন"
                          rows={3}
                          disabled={transcriptionState === 'processing'}
                        />
                        {!transcriptReview && transcriptionState !== 'processing' && (
                          <p>ট্রান্সক্রিপ্ট না পেলেও মূল অডিওসহ রিপোর্ট জমা দেওয়া যাবে।</p>
                        )}
                      </div>
                    )}
                    <div className="or-divider"><span>অথবা লিখুন</span></div>
                    <label className="field-label" htmlFor="description">
                      আপনার বর্ণনা <span>{audioFile ? '(ঐচ্ছিক, অডিও সংযুক্ত)' : '(অডিও না দিলে লিখুন)'}</span>
                    </label>
                    <Textarea
                      id="description"
                      value={description}
                      onChange={(event) => setDescription(event.target.value)}
                      placeholder="কী দেখেছেন বা কী ঘটেছে, নিজের ভাষায় লিখুন…"
                      rows={4}
                      maxLength={1000}
                      aria-describedby="description-help"
                    />
                    <div className="field-footer">
                      <span id="description-help">যতটুকু জানেন লিখুন—সব তথ্য এখনই না থাকলেও রিপোর্ট করতে পারেন।</span>
                      <span>{description.length}/1000</span>
                    </div>
                    <input
                      className="visually-hidden"
                      ref={audioInputRef}
                      type="file"
                      accept="audio/*"
                      aria-label="অডিও ফাইল নির্বাচন করুন"
                      onChange={(event) => {
                        const file = event.target.files?.[0]
                        if (!file) return
                        removeAudio()
                        setAudioFile(file)
                        setAudioUrl(URL.createObjectURL(file))
                        setTranscriptionState('idle')
                        event.target.value = ''
                      }}
                    />
                    <button className="text-action" type="button" onClick={() => audioInputRef.current?.click()}>
                      <Upload size={15} /> আগে থেকে থাকা অডিও যোগ করুন
                    </button>
                    {(description.trim() || transcriptReview.trim()) && (
                      <div className="demo-analysis-panel">
                        <div>
                          <strong>AI ঝুঁকি বিশ্লেষণ (সহায়ক তথ্য)</strong>
                          <span>মূল জমা দেওয়া তথ্য থেকে আলাদা</span>
                        </div>
                        {!analysisVisible ? (
                          <Button type="button" variant="outline" size="sm" onClick={() => setAnalysisVisible(true)}>
                            বিশ্লেষণ দেখুন
                          </Button>
                        ) : (
                          <dl>
                            <div><dt>Suggested category</dt><dd>H04 · Machinery hazards</dd></div>
                            <div><dt>Extracted context</dt><dd>Machine guard · Sewing area</dd></div>
                            <div><dt>Missing information</dt><dd>Machine/asset ID not provided</dd></div>
                            <div><dt>Uncertainty</dt><dd>Worker correction and officer review required</dd></div>
                          </dl>
                        )}
                      </div>
                    )}
                  </CardContent>
                </Card>

                <Card className="form-card">
                  <CardHeader className="section-header">
                    <div className="section-number">03</div>
                    <div>
                      <CardTitle>আরও তথ্য</CardTitle>
                      <p>ছবি যোগ করুন বা স্থান নির্বাচন করুন</p>
                    </div>
                    <span className="optional-tag">ঐচ্ছিক</span>
                  </CardHeader>
                  <CardContent className="details-content">
                    <div className="detail-row">
                      <div className="detail-icon photo-icon"><ImagePlus size={19} /></div>
                      <div className="detail-copy">
                        <strong>ছবি যুক্ত করুন</strong>
                        <span>ছবি শুধু প্রমাণ হিসেবে রাখা হবে; স্বয়ংক্রিয়ভাবে ঝুঁকি শনাক্ত করা হয় না।</span>
                      </div>
                      <input
                        className="visually-hidden"
                        ref={photoInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoChange}
                        aria-label="প্রমাণের ছবি নির্বাচন করুন"
                      />
                      <Button type="button" variant="outline" size="sm" onClick={() => photoInputRef.current?.click()}>
                        <ImagePlus size={15} /> ছবি বাছুন
                      </Button>
                    </div>
                    {photoUrl && (
                      <div className="photo-preview">
                        <img src={photoUrl} alt="আপনার নির্বাচিত প্রমাণের ছবি" />
                        <span>{photoFile?.name}</span>
                        <button type="button" aria-label="ছবি সরান" onClick={removePhoto}><X size={16} /></button>
                      </div>
                    )}
                    <div className="location-picker">
                      <div className="location-picker-heading">
                        <MapPin size={18} />
                        <div><strong>Factory and work location</strong><span>Select from the list</span></div>
                      </div>
                      <div className="location-grid">
                        <label>
                          Machine or asset ID (optional)
                          <Input
                            value={machineAssetId}
                            onChange={(event) => setMachineAssetId(event.target.value)}
                            placeholder="Example: E-04 or C-02"
                          />
                        </label>
                        <label>
                          Factory
                          <select value={locationFactory} onChange={(event) => setLocationFactory(event.target.value)}>
                            <option>Dhaka Unit A — Garments Factory</option>
                            <option>Dhaka Unit B — Dyeing & Finishing</option>
                          </select>
                        </label>
                        <label>
                          Building
                          <select value={locationBuilding} onChange={(event) => setLocationBuilding(event.target.value)}>
                            <option>Building A</option>
                            <option>Building B</option>
                          </select>
                        </label>
                        <label>
                          Floor
                          <select value={locationFloor} onChange={(event) => setLocationFloor(event.target.value)}>
                            <option>3rd floor</option>
                            <option>4th floor</option>
                            <option>Ground floor</option>
                          </select>
                        </label>
                        <label>
                          Department
                          <select value={locationDepartment} onChange={(event) => setLocationDepartment(event.target.value)}>
                            <option>Sewing department</option>
                            <option>Finishing department</option>
                            <option>Storage department</option>
                          </select>
                        </label>
                      </div>
                    </div>
                    <div className={`immediate-danger-option ${immediateDanger ? 'is-active' : ''}`}>
                      <label>
                        <Checkbox
                          checked={immediateDanger}
                          onCheckedChange={(checked) => setImmediateDanger(checked === true)}
                          aria-label="Mark this report as an immediate danger"
                        />
                        <span><strong>Immediate danger</strong><small>Escalate this report for priority human review.</small></span>
                      </label>
                      {immediateDanger && (
                        <div role="alert">
                          <AlertTriangle size={18} />
                          <span><strong>Move to safety first.</strong> A report does not contact emergency services. Call <a href="tel:999">999</a> when emergency help is needed.</span>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>

                <Card className="privacy-card">
                  <div className="privacy-icon"><LockKeyhole size={18} /></div>
                  <div className="privacy-copy">
                    <strong>আপনার পরিচয় গোপন রাখার অনুরোধ</strong>
                    <p>এটি বেছে নিলে পরিচয় গোপন রাখার অনুরোধ হিসেবে চিহ্নিত হবে। কে রিপোর্ট দেখতে পারবেন বা সম্পূর্ণ বেনামি রাখা যাবে কি না—তা বাস্তব সিস্টেমের নীতির ওপর নির্ভর করে।</p>
                    <label className="privacy-choice">
                      <Checkbox
                        checked={protectedReport}
                        onCheckedChange={(checked) => setProtectedReport(checked === true)}
                        aria-label="পরিচয় গোপন রাখার অনুরোধ করুন"
                      />
                      <span>পরিচয় গোপন রাখার অনুরোধ করছি</span>
                    </label>
                  </div>
                </Card>

                {submitError && <div className="form-error" role="alert"><AlertTriangle size={17} />{submitError}</div>}
                <div className="submit-row">
                  <div className="submit-note"><Shield size={17} /><span>আপনার রিপোর্ট সুরক্ষিতভাবে সংরক্ষিত হবে<br />এবং নিরাপত্তা দল পর্যালোচনা করবে।</span></div>
                  <Button className="submit-button" type="submit" disabled={recording || isSubmitting}>
                    {isSubmitting ? 'রিপোর্ট তৈরি হচ্ছে…' : 'রিপোর্ট জমা দিন'} <ChevronRight size={17} />
                  </Button>
                </div>
              </form>
            </section>
          ) : (
            <section className="track-page" aria-labelledby="track-title">
              <div className="page-heading">
                <div>
                  <span className="eyebrow"><span className="eyebrow-dot" /> আপনার রিপোর্টের তথ্য</span>
                  <h1 id="track-title">রিপোর্টের খোঁজ</h1>
                  <p>রেফারেন্স নম্বর দিয়ে আপনার রিপোর্ট খুঁজুন।</p>
                </div>
              </div>
              <Card className="track-card">
                <CardHeader>
                  <div className="track-icon"><Clock3 size={20} /></div>
                  <CardTitle>রেফারেন্স নম্বর লিখুন</CardTitle>
                </CardHeader>
                <CardContent>
                  <form className="track-form" onSubmit={findReport}>
                    <label htmlFor="reference">রিপোর্ট রেফারেন্স</label>
                    <div className="track-input-row">
                      <Input
                        id="reference"
                        value={referenceInput}
                        onChange={(event) => {
                          setReferenceInput(event.target.value)
                          setTrackState('idle')
                        }}
                        placeholder="যেমন: SS-2026-000001"
                        autoComplete="off"
                        required
                      />
                      <Button type="submit">খুঁজুন <ChevronRight size={16} /></Button>
                    </div>
                    <p>আপনার জমা দেওয়া রিপোর্টের রেফারেন্স নম্বরটি লিখুন।</p>
                  </form>
                  {trackState === 'found' && report && (
                    <div className="track-result">
                      <div className="track-result-head">
                        <span className="received-mark"><CheckCircle2 size={17} /></span>
                        <div><strong>রিপোর্ট সফলভাবে গ্রহণ করা হয়েছে</strong><span>নিরাপত্তা দল পর্যালোচনার জন্য প্রস্তুত</span></div>
                      </div>
                      <div className="reference-display">
                        <div><span>রিপোর্ট রেফারেন্স</span><strong>{report.reference}</strong></div>
                        <Button type="button" variant="outline" size="sm" onClick={copyReference}>
                          {copyMessage.startsWith('রেফারেন্স কপি') ? <Check size={15} /> : <Copy size={15} />}
                          {copyMessage || 'কপি'}
                        </Button>
                      </div>
                      <div className="report-summary">
                        <span><strong>ধরন</strong>{reportTypeLabel(report.type)}</span>
                        <span>
                          <strong>তৈরি হয়েছে</strong>
                          {new Intl.DateTimeFormat(locale, {
                            dateStyle: 'medium',
                            timeStyle: 'short',
                          }).format(new Date(report.createdAt))}
                        </span>
                        {report.protectedReportingRequested && <span><strong>গোপনীয়তা</strong>পরিচয় গোপন রাখার অনুরোধ</span>}
                        {report.location && (
                          <span><strong>স্থান</strong>{report.location.factory} · {report.location.floor} · {report.location.department}</span>
                        )}
                      </div>
                      <div className="original-submission" data-i18n-skip>
                        <strong>মূল জমাদেওয়া বিষয়বস্তু</strong>
                        {report.originalText && <p>{report.originalText}</p>}
                        {report.originalAudio && <span>অডিও: {report.originalAudio.name}</span>}
                        {report.photoEvidence && <span>ছবি: {report.photoEvidence.name}</span>}
                        {report.transcriptReview && <p><strong>সংশোধিত ট্রান্সক্রিপ্ট:</strong> {report.transcriptReview}</p>}
                      </div>
                      <div className="track-status-list">
                        <div><CheckCircle2 size={16} /><span><strong>রিপোর্ট গ্রহণ করা হয়েছে</strong><small>সিস্টেমে সংরক্ষিত</small></span></div>
                        <div><Clock3 size={16} /><span><strong>মানুষের পর্যালোচনা চলছে</strong><small>নিরাপত্তা কর্মকর্তা ও HazardLink পর্যালোচনা</small></span></div>
                        <div><Shield size={16} /><span><strong>সমাধান ও যাচাই বাকি</strong><small>কর্মসম্পন্ন হয়েছে কি না, যাচাই করা হবে</small></span></div>
                      </div>
                      <div className="reopening-panel">
                        {reopeningRequested ? (
                          <div className="reopening-success" role="status">
                            <CheckCircle2 size={16} />
                            <div><strong>পুনরায় খোলার অনুরোধ রেকর্ড করা হয়েছে</strong><span>{reopeningReason}</span></div>
                          </div>
                        ) : (
                          <form onSubmit={(event) => {
                            event.preventDefault()
                            requestDemoReopening(report.reference, reopeningReason.trim())
                            setReopeningRequested(true)
                          }}>
                            <label htmlFor="reopening-reason">সমাধান সম্পূর্ণ হয়নি—অনুরোধ লিখুন</label>
                            <Textarea
                              id="reopening-reason"
                              value={reopeningReason}
                              onChange={(event) => setReopeningReason(event.target.value)}
                              required
                              rows={3}
                              placeholder="কোনো ঝুঁকি এখনো আছে বা কাজটি ঠিক হয়নি লিখুন"
                            />
                            <Button type="submit" variant="outline" size="sm">
                              পুনরায় খোলার অনুরোধ দিন
                            </Button>
                          </form>
                        )}
                      </div>
                      <Button className="new-report-button" type="button" variant="outline" onClick={startNewReport}>নতুন আরেকটি রিপোর্ট করুন</Button>
                    </div>
                  )}
                  {trackState === 'not-found' && (
                    <div className="track-not-found" role="status">
                      <Info size={18} /><span>এই রেফারেন্স নম্বরটি খুঁজে পাওয়া যায়নি। সঠিক রেফারেন্স দিয়ে আবার চেষ্টা করুন।</span>
                    </div>
                  )}
                </CardContent>
              </Card>
            </section>
          )}
        </main>

        <aside className="right-rail">
          <div className="rail-heading">
            <span>নিরাপত্তার কথা</span>
            <span className="rail-live"><span /> সহায়তা</span>
          </div>
          <Card className="emergency-card">
            <div className="emergency-top"><span><AlertTriangle size={17} /></span><small>জরুরি নির্দেশনা</small></div>
            <h2>এখনই বিপদে আছেন?</h2>
            <p>AI বা রিপোর্ট প্রক্রিয়ার জন্য অপেক্ষা করবেন না। নিরাপদ হলে বিপদের জায়গা থেকে সরে যান এবং কাছের দায়িত্বপ্রাপ্ত ব্যক্তি বা নিরাপত্তা প্রতিনিধিকে জানান।</p>
            <div className="emergency-contacts">
              <strong>জরুরি যোগাযোগ নির্দেশিকা</strong>
              <span>অন-সাইট সেফটি ডেস্ক: কারখানার নির্ধারিত জরুরি নম্বরে যোগাযোগ করুন</span>
              <a href="https://rsc-bd.org/health-safety/" target="_blank" rel="noreferrer">স্বাধীন নিরাপত্তা সহায়তা তথ্য (RSC)</a>
            </div>
            <div className="emergency-foot"><ShieldCheck size={15} /> আপনার নিরাপত্তা আগে</div>
          </Card>
          <div className="rail-section-title"><span>রিপোর্ট করার ধাপ</span></div>
          <div className="journey-list">
            <div className="journey-step active"><span className="journey-number">01</span><div><strong>আপনার কথা</strong><small>ঘটনা বা ঝুঁকি জানান</small></div><span className="journey-state"><Check size={12} /></span></div>
            <div className="journey-line" />
            <div className="journey-step"><span className="journey-number">02</span><div><strong>মানুষের পর্যালোচনা</strong><small>নিরাপত্তা টিম যাচাই করবে</small></div></div>
            <div className="journey-line" />
            <div className="journey-step"><span className="journey-number">03</span><div><strong>সমাধান ও যাচাই</strong><small>কাজ শেষে যাচাই হবে</small></div></div>
          </div>
          <div className="rail-note">
            <Sparkles size={16} />
            <p><strong>AI শুধু সহায়ক</strong><br />রিপোর্টের সংযোগ বা ঝুঁকি AI সাজেস্ট করতে পারে, কিন্তু সিদ্ধান্ত নেন মানুষ।</p>
          </div>
          <div className="rail-footer"><LockKeyhole size={14} /> আপনার রিপোর্টের গোপনীয়তা গুরুত্বপূর্ণ</div>
        </aside>
      </div>

      <footer className="mobile-emergency">
        <AlertTriangle size={17} />
        <span>তাৎক্ষণিক বিপদে নিরাপদ জায়গায় যান—AI-এর জন্য অপেক্ষা করবেন না।</span>
      </footer>
      <SiteFooter />
    </div>
    </Localized>
  )
}

export default App
