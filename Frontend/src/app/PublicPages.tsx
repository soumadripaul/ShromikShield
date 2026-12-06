import { useState, type FormEvent } from 'react'
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Gauge,
  HardHat,
  Link2,
  MapPinned,
  Repeat2,
  Shield,
  ShieldCheck,
  TriangleAlert,
  UserCog,
} from 'lucide-react'
import { useNavigate } from 'react-router'
import { PageHeader } from '@/components/shared/PageHeader'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { persistAuthSession, useAuth, type UserRole } from './roleContext'
import { Localized } from '@/i18n/I18nContext'
import './RouteGroups.css'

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

export function LandingPage() {
  const navigate = useNavigate()

  return (
    <Localized>
    <section className="landing-page" aria-labelledby="landing-title">
      <div className="landing-hero">
        <div className="landing-copy">
          <h1 id="landing-title">Every voice. Every hazard. Every life.</h1>
          <p>
            ShromikShield turns frontline worker reports into traceable, connected, and
            human-verified workplace safety actions across factory floors.
          </p>
          <div className="landing-actions">
            <Button size="lg" onClick={() => navigate('/login')}>
              Login <ArrowRight aria-hidden="true" />
            </Button>
            <Button size="lg" variant="outline" className="hero-outline-btn" onClick={() => navigate('/signup')}>
              Sign up
            </Button>
          </div>
        </div>
        <Card className="landing-preview">
          <CardHeader>
            <div className="preview-heading">
              <CardTitle>Operations Snapshot</CardTitle>
              <StatusBadge label="Dhaka Unit A" variant="outline" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="preview-metrics">
              <div><strong>43</strong><span>Reports · 1–4 Dec 2026</span></div>
              <div><strong>12</strong><span>Unresolved</span></div>
              <div><strong>3</strong><span>Overdue actions</span></div>
            </div>
            <div className="preview-list">
              <div><TriangleAlert aria-hidden="true" /><span>Machinery guard review</span><strong>High</strong></div>
              <div><Link2 aria-hidden="true" /><span>Related report candidates</span><strong>3</strong></div>
              <div><ShieldCheck aria-hidden="true" /><span>Closure verification</span><strong>Pending</strong></div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="landing-feature-grid">
        <Card className="feature-card">
          <CardHeader>
            <div className="feature-icon"><ShieldCheck aria-hidden="true" size={18} /></div>
            <CardTitle>SafeVoice</CardTitle>
          </CardHeader>
          <CardContent><p>Bangla-first voice or text reporting with protected-reporting guidance and original evidence preservation.</p></CardContent>
        </Card>
        <Card className="feature-card">
          <CardHeader>
            <div className="feature-icon"><Link2 aria-hidden="true" size={18} /></div>
            <CardTitle>HazardLink</CardTitle>
          </CardHeader>
          <CardContent><p>Review explainable report relationships with supporting evidence, contradictions, and officer confirmation.</p></CardContent>
        </Card>
        <Card className="feature-card">
          <CardHeader>
            <div className="feature-icon"><Gauge aria-hidden="true" size={18} /></div>
            <CardTitle>RiskPulse</CardTitle>
          </CardHeader>
          <CardContent><p>Explainable review-priority scoring, missing exposure indicators, and manual officer overrides.</p></CardContent>
        </Card>
        <Card className="feature-card">
          <CardHeader>
            <div className="feature-icon"><Repeat2 aria-hidden="true" size={18} /></div>
            <CardTitle>RecurrenceGuard</CardTitle>
          </CardHeader>
          <CardContent><p>Compare incoming reports with active or resolved cases to detect potential recurring hazards early.</p></CardContent>
        </Card>
        <Card className="feature-card">
          <CardHeader>
            <div className="feature-icon"><MapPinned aria-hidden="true" size={18} /></div>
            <CardTitle>HazardMap</CardTitle>
          </CardHeader>
          <CardContent><p>Track reported hazard counts and priorities by floor or department without assuming blank areas are safe.</p></CardContent>
        </Card>
        <Card className="feature-card">
          <CardHeader>
            <div className="feature-icon"><CheckCircle2 aria-hidden="true" size={18} /></div>
            <CardTitle>ShieldVerify</CardTitle>
          </CardHeader>
          <CardContent><p>Enforce evidence-based closure verification by keeping action completion separate from authorized sign-off.</p></CardContent>
        </Card>
        <Card className="feature-card">
          <CardHeader>
            <div className="feature-icon"><BarChart3 aria-hidden="true" size={18} /></div>
            <CardTitle>Executive Analytics</CardTitle>
          </CardHeader>
          <CardContent><p>Monitor clearly scoped facility metrics and officer task assignments without exposing worker identities.</p></CardContent>
        </Card>
      </div>

      <div className="landing-impact">
        <div>
          <strong>Problem</strong>
          <p>Hazard reports can be fragmented across paper forms, shifts, and departments.</p>
        </div>
        <div>
          <strong>Solution</strong>
          <p>Preserve original worker reports, surface reviewable insights, and maintain a traceable investigation.</p>
        </div>
        <div>
          <strong>Human impact</strong>
          <p>Make unresolved hazards faster to investigate and verified closure easier to document.</p>
        </div>
      </div>
    </section>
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
