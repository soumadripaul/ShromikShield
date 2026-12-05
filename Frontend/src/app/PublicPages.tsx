import { useState, type FormEvent } from 'react'
import {
  ArrowRight,
  BarChart3,
  Gauge,
  Globe2,
  Link2,
  MapPinned,
  Repeat2,
  ShieldCheck,
  TriangleAlert,
} from 'lucide-react'
import { useNavigate } from 'react-router'
import { PageHeader } from '@/components/shared/PageHeader'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import './RouteGroups.css'

export function LandingPage() {
  const navigate = useNavigate()

  return (
    <section className="landing-page" aria-labelledby="landing-title">
      <div className="landing-hero">
        <div className="landing-copy">
          <StatusBadge label="Bangladesh workplace safety preview" variant="secondary" />
          <h1 id="landing-title">Every voice. Every hazard. Every life.</h1>
          <p>
            ShromikShield turns worker reports into reviewable, connected and human-verified
            workplace safety actions.
          </p>
          <div className="landing-actions">
            <Button onClick={() => navigate('/worker/report')}>
              Open SafeVoice <ArrowRight aria-hidden="true" />
            </Button>
            <Button variant="outline" onClick={() => navigate('/login')}>
              Preview access
            </Button>
          </div>
        </div>
        <Card className="landing-preview">
          <CardHeader>
            <div className="preview-heading">
              <CardTitle>Safety operations preview</CardTitle>
              <StatusBadge label="Illustrative" variant="outline" />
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

      <div className="landing-social-note" role="note">
        Illustrative sample figures · Not connected to live factory data. This interface does not provide
        emergency dispatch, safety certification or unrestricted worker identity access.
      </div>

      <div className="landing-feature-grid">
        <Card>
          <CardHeader><CardTitle><ShieldCheck aria-hidden="true" /> SafeVoice</CardTitle></CardHeader>
          <CardContent><p>Bangla-first voice or text reporting with protected-reporting guidance and original evidence.</p></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle><Link2 aria-hidden="true" /> HazardLink</CardTitle></CardHeader>
          <CardContent><p>Review explainable report relationships with supporting evidence, contradictions and uncertainty.</p></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle><Gauge aria-hidden="true" /> RiskPulse</CardTitle></CardHeader>
          <CardContent><p>Review explainable review-priority suggestions, missing information and officer overrides.</p></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle><Repeat2 aria-hidden="true" /> RecurrenceGuard</CardTitle></CardHeader>
          <CardContent><p>Compare reports with active or resolved cases and review possible recurrence as a human-checked pattern.</p></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle><MapPinned aria-hidden="true" /> HazardMap</CardTitle></CardHeader>
          <CardContent><p>Review reported hazard counts and priorities by floor or department without assuming blank areas are safe.</p></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle><ShieldCheck aria-hidden="true" /> ShieldVerify</CardTitle></CardHeader>
          <CardContent><p>Keep action completion separate from authorized, evidence-based closure verification.</p></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle><BarChart3 aria-hidden="true" /> Management impact</CardTitle></CardHeader>
          <CardContent><p>Review clearly scoped aggregate metrics without exposing unrestricted worker identities.</p></CardContent>
        </Card>
      </div>

      <Card className="landing-sdg-note">
        <CardHeader>
          <CardTitle><Globe2 aria-hidden="true" /> Social-impact context</CardTitle>
        </CardHeader>
        <CardContent>
          <p>
            The proposal identifies alignment with <strong>UN SDG 8, Target 8.8</strong>:
            protecting labour rights and promoting safe and secure working environments.
          </p>
          <p className="landing-sdg-disclaimer">
            Alignment context only. No SDG score, causal claim or impact indicator is presented.
          </p>
        </CardContent>
      </Card>

      <div className="landing-impact">
        <div>
          <strong>Problem</strong>
          <p>Hazard reports can be fragmented across forms, shifts and departments.</p>
        </div>
        <div>
          <strong>Solution</strong>
          <p>Preserve original reports, surface reviewable suggestions and support a traceable investigation.</p>
        </div>
        <div>
          <strong>Human impact</strong>
          <p>Make unresolved hazards easier to investigate and verified closure easier to document.</p>
        </div>
      </div>
    </section>
  )
}

type PreviewRole = 'worker' | 'officer' | 'verifier' | 'management'

export function LoginPage() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!email.trim() || !password.trim()) {
      setMessage('Enter an email address and password to continue to the preview.')
      return
    }
    setSubmitting(true)
    setMessage('Checking the demo account…')
    window.setTimeout(() => {
      if (password !== 'demo123') {
        setMessage('Demo sign-in failed. Use the documented demo password; no credentials are sent to a server.')
        setSubmitting(false)
        return
      }
      const normalizedEmail = email.trim().toLowerCase()
      const role: PreviewRole = normalizedEmail.startsWith('management')
        ? 'management'
        : normalizedEmail.startsWith('verifier')
          ? 'verifier'
          : normalizedEmail.startsWith('officer')
            ? 'officer'
            : 'worker'
      window.localStorage.setItem('shromikshield-demo-role', role)
      setMessage(`Demo account accepted. Role derived from the mock identity: ${role}.`)
      setSubmitting(false)
      navigate(role === 'management' ? '/management' : role === 'worker' ? '/worker/report' : '/operations')
    }, 350)
  }

  return (
    <section className="login-page" aria-labelledby="login-title">
      <Card className="login-card">
        <CardHeader>
          <PageHeader
            eyebrow="Preview access"
            title="Sign in"
            titleId="login-title"
            description="No account sign-in is enabled here. Credentials are not sent to or validated by a server."
          />
        </CardHeader>
        <CardContent>
          <form className="login-form" onSubmit={handleSubmit}>
            <div>
              <label htmlFor="preview-email">Email address</label>
              <Input id="preview-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} />
            </div>
            <div>
              <label htmlFor="preview-password">Password</label>
              <Input id="preview-password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} />
            </div>
            <div className="demo-credentials" role="note">
              <strong>Demo accounts</strong>
              <span>worker@demo.test · officer@demo.test · verifier@demo.test · management@demo.test</span>
              <span>Password: demo123</span>
              <small>The role is derived from the selected mock identity, not from a role selector.</small>
            </div>
            <Button type="submit" disabled={submitting}>{submitting ? 'Checking demo account…' : 'Continue to preview'}</Button>
            {message && <p className="login-feedback" role="status">{message}</p>}
          </form>
        </CardContent>
      </Card>
    </section>
  )
}
