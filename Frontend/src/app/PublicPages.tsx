import { useEffect, useState, type FormEvent } from 'react'
import {
  ArrowRight,
  HardHat,
  Shield,
  UserCog,
} from 'lucide-react'
import { useNavigate } from 'react-router'
import { PageHeader } from '@/components/shared/PageHeader'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { persistAuthSession, useAuth, type UserRole } from './roleContext'
import { Localized } from '@/i18n/I18nContext'
import './RouteGroups.css'
import './LandingPage.css'

const DEMO_ADMIN_VERIFICATION_CODE = '246810'

const ROLE_CREDENTIALS: Record<
  UserRole,
  {
    label: string
    email?: string
    workerId?: string
    officerId?: string
    password: string
    route: string
  }
> = {
  worker: {
    label: 'Worker',
    workerId: 'WRK-1001',
    password: 'worker123',
    route: '/worker/report',
  },
  officer: {
    label: 'Safety Officer',
    email: 'officer@shromikshield.org',
    officerId: 'OFF-1001',
    password: 'officer123',
    route: '/operations',
  },
  admin: {
    label: 'Admin',
    email: 'admin@shromikshield.org',
    password: 'admin123',
    route: '/management',
  },
}

const LANDING_FLOW: Array<{ name: string; desc: string; path: string }> = [
  {
    name: 'SafeVoice',
    desc: 'A worker reports by voice, text or photo.',
    path: 'M9 3h6v11H9zM5 11a7 7 0 0014 0M12 18v3',
  },
  {
    name: 'HazardLink AI',
    desc: 'Similar reports are suggested as one case.',
    path: 'M6 6l6 6 6-6M12 12v7',
  },
  {
    name: 'RiskPulse',
    desc: 'The case gets an explainable review priority.',
    path: 'M2 12h5l3-8 4 16 3-8h5',
  },
  {
    name: 'HazardMap',
    desc: 'Hotspots appear on the floor map.',
    path: 'M12 21s7-6 7-12a7 7 0 10-14 0c0 6 7 12 7 12zM12 9v.1',
  },
  {
    name: 'RecurrenceGuard',
    desc: 'A returning hazard is flagged.',
    path: 'M20 12a8 8 0 11-3-6M18 2v5h-5',
  },
  {
    name: 'ShieldVerify',
    desc: 'The fix is checked before the case closes.',
    path: 'M4 13l5 5L20 6',
  },
]

export function LandingPage() {
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [auto, setAuto] = useState(true)

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!auto || prefersReducedMotion) return
    const id = window.setInterval(() => setStep((s) => (s + 1) % LANDING_FLOW.length), 2800)
    return () => window.clearInterval(id)
  }, [auto])

  return (
    <Localized>
    <div className="ss-landing-page">
      <section className="ss-landing-hero-wrap" aria-labelledby="landing-title">
        <div className="ss-landing-hero-inner">
          <div className="ss-landing-hero-copy landing-enter">
            <h1 id="landing-title">Every voice. Every hazard. Every life.</h1>
            <p>
              ShromikShield turns frontline worker reports into traceable, connected, and
              human-verified workplace safety actions across factory floors.
            </p>
            <div className="ss-landing-hero-actions">
              <Button size="lg" className="ss-btn-hi" onClick={() => navigate('/login')}>
                Login <ArrowRight aria-hidden="true" />
              </Button>
              <Button size="lg" variant="outline" className="ss-btn-outline-light" onClick={() => navigate('/signup')}>
                Sign up
              </Button>
            </div>
          </div>

          <div className="ss-landing-diagram" aria-label="Three reports connect into one possible hazard">
            <svg className="ss-landing-diagram-svg" viewBox="0 0 400 320" preserveAspectRatio="none" aria-hidden="true">
              {[45, 160, 275].map((y) => (
                <path
                  key={y}
                  className="landing-stitch"
                  d={`M180 ${y}C260 ${y} 230 160 300 160`}
                  fill="none"
                  stroke="#ffc21c"
                  strokeWidth="2.5"
                />
              ))}
            </svg>
            {[
              { worker: 'Worker A', text: 'Sparks at panel E-04' },
              { worker: 'Worker B', text: 'Burning smell near E-04' },
              { worker: 'Worker C', text: 'E-04 overheats again' },
            ].map((item, i) => (
              <div
                key={item.worker}
                className="ss-worker-card landing-float"
                style={{ top: `${i * 36 + 4}%`, animationDelay: `${i * 0.6}s` }}
              >
                <strong>{item.worker}</strong>
                <span>{item.text}</span>
              </div>
            ))}
            <div className="ss-hazard-pill-wrap">
              <div className="ss-hazard-pill landing-pop-ring" style={{ animationDelay: '1s' }}>
                Possible electrical hazard
              </div>
            </div>
          </div>
        </div>
        <div className="ss-hazard-stripe" aria-hidden="true" />
      </section>

      <section id="features" className="ss-landing-section" aria-labelledby="workflow-title">
        <h2 id="workflow-title">From one report to a verified fix</h2>
        <ol className="ss-flow-grid">
          {LANDING_FLOW.map((item, i) => {
            const isActive = step === i
            return (
              <li key={item.name}>
                <button
                  type="button"
                  onClick={() => {
                    setStep(i)
                    setAuto(false)
                  }}
                  aria-pressed={isActive}
                  className={`ss-flow-card ${isActive ? 'active' : ''}`}
                >
                  <svg
                    width="34"
                    height="34"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke={isActive ? '#ffc21c' : '#2f55d4'}
                    strokeWidth="2"
                    strokeLinecap="round"
                    aria-hidden="true"
                  >
                    <path
                      key={isActive ? 'on' : 'off'}
                      className={isActive ? 'landing-draw' : ''}
                      pathLength={100}
                      d={item.path}
                    />
                  </svg>
                  <span className="ss-flow-step-num">{i + 1}</span>
                  <span className="ss-flow-step-name">{item.name}</span>
                </button>
              </li>
            )
          })}
        </ol>
        <p key={step} className="ss-flow-caption landing-enter">
          {LANDING_FLOW[step].desc}
        </p>
        <button
          type="button"
          className="ss-flow-toggle-btn"
          onClick={() => setAuto((prev) => !prev)}
        >
          {auto ? 'Pause' : 'Play'}
        </button>
      </section>

      <section className="ss-landing-cards-band" aria-label="Platform impact">
        <div className="ss-landing-section">
          <h2>Built for frontline safety teams</h2>
          <p className="ss-landing-cards-sub">
            Connect fragmented reports, surface reviewable insights, and document verified closure.
          </p>
          <div className="ss-impact-grid">
            <div className="ss-impact-panel">
              <h3>Problem</h3>
              <p>Hazard reports can be fragmented across paper forms, shifts, and departments.</p>
            </div>
            <div className="ss-impact-panel">
              <h3>Solution</h3>
              <p>Preserve original worker reports, surface reviewable insights, and maintain a traceable investigation.</p>
            </div>
            <div className="ss-impact-panel">
              <h3>Human impact</h3>
              <p>Make unresolved hazards faster to investigate and verified closure easier to document.</p>
            </div>
          </div>
        </div>
      </section>

      <section id="pricing" className="ss-landing-section" aria-labelledby="pricing-title">
        <h2 id="pricing-title">Free for workers. Sustainable for factories.</h2>
        <p className="ss-pricing-subtitle">Proposed prices, still to be tested.</p>
        <div className="ss-pricing-grid">
          {[
            { name: 'Worker', price: 'Free', desc: 'Report, track, request review' },
            { name: 'Factory Basic', price: 'BDT 5,000', desc: 'Per site per month, core workflow' },
            { name: 'Factory Pro', price: 'BDT 12,000', desc: 'Per site per month, analytics' },
            { name: 'Enterprise', price: 'Custom', desc: 'Multi-site and buyer integrations' },
          ].map((tier) => (
            <div key={tier.name} className="ss-pricing-card">
              <h3>{tier.name}</h3>
              <p className="ss-pricing-price">{tier.price}</p>
              <p className="ss-pricing-desc">{tier.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
    </Localized>
  )
}

export function LoginPage({ initialMode = 'login' }: { initialMode?: 'login' | 'signup' }) {
  const navigate = useNavigate()
  const { syncAuthFromStorage } = useAuth()
  const [mode, setMode] = useState<'login' | 'signup' | 'forgot'>(initialMode)
  const [selectedRole, setSelectedRole] = useState<UserRole>('worker')
  const [fullName, setFullName] = useState('')
  const [department, setDepartment] = useState('Dhaka Unit A — Operations')
  const [email, setEmail] = useState('')
  const [workerId, setWorkerId] = useState('')
  const [officerId, setOfficerId] = useState('')
  const [password, setPassword] = useState('')
  const [verificationCode, setVerificationCode] = useState('')
  const [message, setMessage] = useState('')
  const [isError, setIsError] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  function applyRoleCredentials(role: UserRole) {
    const creds = ROLE_CREDENTIALS[role]
    setSelectedRole(role)
    setEmail(creds.email || '')
    setWorkerId(creds.workerId || '')
    setOfficerId(creds.officerId || '')
    setPassword(creds.password)
    setVerificationCode('')
    setMessage('')
    setIsError(false)
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setIsError(false)

    if (mode === 'forgot') {
      const hasRequiredIdentity =
        selectedRole === 'worker'
          ? Boolean(workerId.trim())
          : selectedRole === 'officer'
            ? Boolean(email.trim() && officerId.trim())
            : Boolean(email.trim())
      if (!hasRequiredIdentity) {
        setIsError(true)
        setMessage('Enter the account details required for your selected role.')
        return
      }
      setMessage('Password recovery is not connected in this demo. Contact your workspace administrator.')
      return
    }

    if (mode === 'signup') {
      const hasRequiredIdentity =
        selectedRole === 'worker'
          ? Boolean(workerId.trim())
          : selectedRole === 'officer'
            ? Boolean(email.trim() && officerId.trim())
            : Boolean(email.trim())
      if (!fullName.trim() || !hasRequiredIdentity || password.trim().length < 4 ||
        (selectedRole === 'admin' && verificationCode.trim() !== DEMO_ADMIN_VERIFICATION_CODE)) {
        setIsError(true)
        setMessage('Enter your full name, required account details, a password (at least 4 characters), and a valid admin verification code if required.')
        return
      }
      setSubmitting(true)
      setMessage('Creating your workspace account…')
      window.setTimeout(() => {
        persistAuthSession({
          role: selectedRole,
          name: fullName.trim(),
          email: selectedRole === 'worker' ? undefined : email.trim().toLowerCase(),
          workerId: selectedRole === 'worker' ? workerId.trim().toUpperCase() : undefined,
          officerId: selectedRole === 'officer' ? officerId.trim().toUpperCase() : undefined,
          department: department.trim(),
        })
        syncAuthFromStorage()
        setSubmitting(false)
        navigate(ROLE_CREDENTIALS[selectedRole].route)
      }, 300)
      return
    }

    const hasRequiredIdentity =
      selectedRole === 'worker'
        ? Boolean(workerId.trim())
        : selectedRole === 'officer'
          ? Boolean(email.trim() && officerId.trim())
          : Boolean(email.trim())
    if (!hasRequiredIdentity || !password.trim() ||
      (selectedRole === 'admin' && !verificationCode.trim())) {
      setIsError(true)
      setMessage('Enter all required account details, password, and verification code if requested.')
      return
    }

    setSubmitting(true)
    setMessage('Signing in…')

    window.setTimeout(() => {
      const creds = ROLE_CREDENTIALS[selectedRole]
      const normalizedEmail = email.trim().toLowerCase()
      const isValidCredentials =
        password === creds.password &&
        (selectedRole === 'worker'
          ? workerId.trim().toUpperCase() === creds.workerId
          : selectedRole === 'officer'
            ? normalizedEmail === creds.email && officerId.trim().toUpperCase() === creds.officerId
            : normalizedEmail === creds.email &&
              verificationCode.trim() === DEMO_ADMIN_VERIFICATION_CODE)

      if (!isValidCredentials) {
        setIsError(true)
        setMessage('The account details, password, or verification code are incorrect.')
        setSubmitting(false)
        return
      }

      persistAuthSession({
        role: selectedRole,
        email: selectedRole === 'worker' ? undefined : normalizedEmail,
        workerId: selectedRole === 'worker' ? workerId.trim().toUpperCase() : undefined,
        officerId: selectedRole === 'officer' ? officerId.trim().toUpperCase() : undefined,
      })
      syncAuthFromStorage()
      setSubmitting(false)
      navigate(creds.route)
    }, 300)
  }

  return (
    <Localized>
    <section className="login-page" aria-labelledby="login-title">
      <div className="auth-container">
        <Card className="login-card">
          <CardHeader>
            <div className="auth-mode-tabs" role="tablist" aria-label="Authentication mode">
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'login'}
                className={mode === 'login' ? 'auth-tab active' : 'auth-tab'}
                onClick={() => { setMode('login'); setMessage(''); setIsError(false) }}
              >
                Sign in
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'signup'}
                className={mode === 'signup' ? 'auth-tab active' : 'auth-tab'}
                onClick={() => { setMode('signup'); setMessage(''); setIsError(false) }}
              >
                Sign up
              </button>
            </div>
            <PageHeader
              eyebrow="ShromikShield Workspace"
              title={mode === 'login' ? 'Sign in' : mode === 'signup' ? 'Create account' : 'Forgot password'}
              titleId="login-title"
            />
          </CardHeader>
          <CardContent>
            <div className="role-selector-group" role="group" aria-label="Select role">
              <span className="role-selector-label">Select role</span>
              <div className="role-selector-grid">
                <button
                  type="button"
                  className={`role-option-card ${selectedRole === 'worker' ? 'selected' : ''}`}
                  onClick={() => mode === 'login' ? applyRoleCredentials('worker') : setSelectedRole('worker')}
                >
                  <HardHat size={18} aria-hidden="true" />
                  <strong>Worker</strong>
                </button>
                <button
                  type="button"
                  className={`role-option-card ${selectedRole === 'officer' ? 'selected' : ''}`}
                  onClick={() => mode === 'login' ? applyRoleCredentials('officer') : setSelectedRole('officer')}
                >
                  <Shield size={18} aria-hidden="true" />
                  <strong>Safety Officer</strong>
                </button>
                <button
                  type="button"
                  className={`role-option-card ${selectedRole === 'admin' ? 'selected' : ''}`}
                  onClick={() => mode === 'login' ? applyRoleCredentials('admin') : setSelectedRole('admin')}
                >
                  <UserCog size={18} aria-hidden="true" />
                  <strong>Admin</strong>
                </button>
              </div>
            </div>

            <form className="login-form" onSubmit={handleSubmit}>
              {mode === 'signup' && (
                <div className="signup-fields-row">
                  <div>
                    <label htmlFor="signup-name">Full name</label>
                    <Input
                      id="signup-name"
                      type="text"
                      placeholder="e.g. Rahim Uddin"
                      value={fullName}
                      onChange={(event) => setFullName(event.target.value)}
                    />
                  </div>
                  <div>
                    <label htmlFor="signup-dept">Facility / Department</label>
                    <Input
                      id="signup-dept"
                      type="text"
                      value={department}
                      onChange={(event) => setDepartment(event.target.value)}
                    />
                  </div>
                </div>
              )}
              {selectedRole === 'worker' ? (
                <div>
                  <label htmlFor="auth-worker-id">Worker ID</label>
                  <Input
                    id="auth-worker-id"
                    type="text"
                    autoCapitalize="characters"
                    placeholder="e.g. WRK-1001"
                    value={workerId}
                    onChange={(event) => setWorkerId(event.target.value)}
                  />
                </div>
              ) : (
                <div>
                  <label htmlFor="auth-email">Email address</label>
                  <Input
                    id="auth-email"
                    type="email"
                    placeholder={selectedRole === 'admin' ? 'admin@shromikshield.org' : 'name@shromikshield.org'}
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                  />
                </div>
              )}
              {selectedRole === 'officer' && (
                <div>
                  <label htmlFor="auth-officer-id">Officer ID</label>
                  <Input
                    id="auth-officer-id"
                    type="text"
                    autoCapitalize="characters"
                    placeholder="e.g. OFF-1001"
                    value={officerId}
                    onChange={(event) => setOfficerId(event.target.value)}
                  />
                </div>
              )}
              {mode !== 'forgot' && (
                <div>
                  <label htmlFor="auth-password">Password</label>
                  <Input
                    id="auth-password"
                    type="password"
                    placeholder="Enter password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                  />
                </div>
              )}
              {selectedRole === 'admin' && mode !== 'forgot' && (
                <div>
                  <label htmlFor="auth-verification-code">Verification code</label>
                  <Input
                    id="auth-verification-code"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    placeholder="Enter verification code"
                    value={verificationCode}
                    onChange={(event) => setVerificationCode(event.target.value)}
                  />
                  <p className="auth-helper-text">Demo code: {DEMO_ADMIN_VERIFICATION_CODE}. Admins must enter it to access the workspace and at every sign-in.</p>
                </div>
              )}
              <Button type="submit" size="lg" disabled={submitting} className="auth-submit-btn">
                {submitting
                  ? (mode === 'login' ? 'Signing in…' : mode === 'signup' ? 'Creating account…' : 'Submitting request…')
                  : mode === 'login'
                    ? 'Sign in to workspace'
                    : mode === 'signup'
                      ? `Create ${ROLE_CREDENTIALS[selectedRole].label} account`
                      : 'Get password help'}
              </Button>
              {mode === 'login' && (
                <button
                  type="button"
                  className="auth-text-button"
                  onClick={() => { setMode('forgot'); setMessage(''); setIsError(false) }}
                >
                  Forgot password?
                </button>
              )}
              {mode === 'forgot' && (
                <button
                  type="button"
                  className="auth-text-button"
                  onClick={() => { setMode('login'); setMessage(''); setIsError(false) }}
                >
                  Back to sign in
                </button>
              )}
              {message && (
                <p className={`login-feedback ${isError ? 'login-feedback-error' : ''}`} role="status">
                  {message}
                </p>
              )}
            </form>
          </CardContent>
        </Card>
      </div>
    </section>
    </Localized>
  )
}
