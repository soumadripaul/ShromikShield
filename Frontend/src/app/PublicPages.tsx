import { useEffect, useState, type FormEvent } from 'react'
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Gauge,
  Globe2,
  HardHat,
  KeyRound,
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
import './RouteGroups.css'

const ROLE_CREDENTIALS: Record<
  UserRole,
  { label: string; email: string; password: string; description: string; route: string }
> = {
  worker: {
    label: 'Worker',
    email: 'worker@shromikshield.org',
    password: 'worker123',
    description: 'Submit Bangla voice/text hazard reports and track resolution status.',
    route: '/worker/report',
  },
  officer: {
    label: 'Safety Officer',
    email: 'officer@shromikshield.org',
    password: 'officer123',
    description: 'Investigate reports, review HazardLink & verify case closures.',
    route: '/operations',
  },
  admin: {
    label: 'Admin',
    email: 'admin@shromikshield.org',
    password: 'admin123',
    description: 'Full facility authority: oversee analytics, assign officers & manage all cases.',
    route: '/management',
  },
}

export function LandingPage() {
  const navigate = useNavigate()

  return (
    <section className="landing-page" aria-labelledby="landing-title">
      <div className="landing-hero">
        <div className="landing-copy">
          <StatusBadge label="Bangladesh RMG Workplace Safety Platform" variant="secondary" />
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

      <Card className="landing-sdg-note">
        <CardHeader>
          <CardTitle><Globe2 aria-hidden="true" /> Social-impact alignment</CardTitle>
        </CardHeader>
        <CardContent>
          <p>
            ShromikShield aligns with <strong>UN SDG 8, Target 8.8</strong>:
            protecting labour rights and promoting safe and secure working environments for all workers.
          </p>
          <p className="landing-sdg-disclaimer">
            Alignment context only. No SDG score, causal claim or impact indicator is presented.
          </p>
        </CardContent>
      </Card>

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
  )
}

export function LoginPage({ initialMode = 'login' }: { initialMode?: 'login' | 'signup' }) {
  const navigate = useNavigate()
  const { syncAuthFromStorage } = useAuth()
  const [mode, setMode] = useState<'login' | 'signup'>(initialMode)
  const [selectedRole, setSelectedRole] = useState<UserRole>('worker')
  const [fullName, setFullName] = useState('')
  const [department, setDepartment] = useState('Dhaka Unit A — Operations')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [isError, setIsError] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    setMode(initialMode)
    setMessage('')
    setIsError(false)
  }, [initialMode])

  function applyRoleCredentials(role: UserRole) {
    const creds = ROLE_CREDENTIALS[role]
    setSelectedRole(role)
    setEmail(creds.email)
    setPassword(creds.password)
    setMessage('')
    setIsError(false)
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setIsError(false)

    if (mode === 'signup') {
      if (!fullName.trim() || !email.trim() || password.trim().length < 4) {
        setIsError(true)
        setMessage('Please enter your full name, email address, and a password (at least 4 characters).')
        return
      }
      setSubmitting(true)
      setMessage('Creating your workspace account…')
      window.setTimeout(() => {
        persistAuthSession({
          role: selectedRole,
          name: fullName.trim(),
          email: email.trim().toLowerCase(),
          department: department.trim(),
        })
        syncAuthFromStorage()
        setSubmitting(false)
        navigate(ROLE_CREDENTIALS[selectedRole].route)
      }, 300)
      return
    }

    if (!email.trim() || !password.trim()) {
      setIsError(true)
      setMessage('Enter your email address and password to sign in.')
      return
    }

    setSubmitting(true)
    setMessage('Signing in…')

    window.setTimeout(() => {
      const normalizedEmail = email.trim().toLowerCase()
      const matchedEntry = (Object.entries(ROLE_CREDENTIALS) as [UserRole, typeof ROLE_CREDENTIALS['worker']][]).find(
        ([, cred]) => cred.email === normalizedEmail && cred.password === password,
      )

      let resolvedRole: UserRole | null = matchedEntry ? matchedEntry[0] : null

      if (!resolvedRole && password === 'demo123') {
        if (normalizedEmail.startsWith('admin') || normalizedEmail.startsWith('management')) resolvedRole = 'admin'
        else if (normalizedEmail.startsWith('officer') || normalizedEmail.startsWith('verifier')) resolvedRole = 'officer'
        else resolvedRole = 'worker'
      }

      if (!resolvedRole) {
        setIsError(true)
        setMessage('Invalid email or password. Use one of the workspace credentials listed below.')
        setSubmitting(false)
        return
      }

      persistAuthSession({
        role: resolvedRole,
        email: normalizedEmail,
      })
      syncAuthFromStorage()
      setSubmitting(false)
      navigate(ROLE_CREDENTIALS[resolvedRole].route)
    }, 300)
  }

  return (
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
              title={mode === 'login' ? 'Sign in' : 'Create account'}
              titleId="login-title"
              description={
                mode === 'login'
                  ? 'Access the SafeVoice reporting portal, Safety Officer operations, or Admin console.'
                  : 'Register a workspace account for your assigned role at Dhaka Unit A.'
              }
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
                  <span>SafeVoice reporting</span>
                </button>
                <button
                  type="button"
                  className={`role-option-card ${selectedRole === 'officer' ? 'selected' : ''}`}
                  onClick={() => mode === 'login' ? applyRoleCredentials('officer') : setSelectedRole('officer')}
                >
                  <Shield size={18} aria-hidden="true" />
                  <strong>Safety Officer</strong>
                  <span>Cases & ShieldVerify</span>
                </button>
                <button
                  type="button"
                  className={`role-option-card ${selectedRole === 'admin' ? 'selected' : ''}`}
                  onClick={() => mode === 'login' ? applyRoleCredentials('admin') : setSelectedRole('admin')}
                >
                  <UserCog size={18} aria-hidden="true" />
                  <strong>Admin</strong>
                  <span>Full authority & tasks</span>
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
              <div>
                <label htmlFor="auth-email">Email address</label>
                <Input
                  id="auth-email"
                  type="email"
                  placeholder="name@shromikshield.org"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                />
              </div>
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
              <Button type="submit" size="lg" disabled={submitting} className="auth-submit-btn">
                {submitting
                  ? (mode === 'login' ? 'Signing in…' : 'Creating account…')
                  : (mode === 'login' ? 'Sign in to workspace' : `Create ${ROLE_CREDENTIALS[selectedRole].label} account`)}
              </Button>
              {message && (
                <p className={`login-feedback ${isError ? 'login-feedback-error' : ''}`} role="status">
                  {message}
                </p>
              )}
            </form>
          </CardContent>
        </Card>

        <Card className="credentials-card">
          <CardHeader>
            <CardTitle className="credentials-title">
              <KeyRound size={17} aria-hidden="true" /> Role Access Credentials
            </CardTitle>
          </CardHeader>
          <CardContent className="credentials-list">
            {(Object.entries(ROLE_CREDENTIALS) as [UserRole, typeof ROLE_CREDENTIALS['worker']][]).map(([roleKey, info]) => (
              <div className="credential-item" key={roleKey}>
                <div className="credential-item-head">
                  <strong>{info.label}</strong>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setMode('login')
                      applyRoleCredentials(roleKey)
                    }}
                  >
                    Use credentials
                  </Button>
                </div>
                <p className="credential-desc">{info.description}</p>
                <div className="credential-values">
                  <span>Email: <code>{info.email}</code></span>
                  <span>Password: <code>{info.password}</code></span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </section>
  )
}
