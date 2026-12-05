import { useState, type FormEvent } from 'react'
import { Bell, CheckCircle2, Globe2, LogOut, RotateCcw, Shield, SlidersHorizontal, UserCog } from 'lucide-react'
import { PageHeader } from '@/components/shared/PageHeader'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { AUTH_STORAGE_KEYS, DEFAULT_USER_INFO, useAuth, type UserRole } from './roleContext'
import { Localized, useI18n } from '@/i18n/I18nContext'

interface RoleSettingsState {
  displayName: string
  email: string
  facility: string
  language: 'bn' | 'en'
  notifyUrgent: boolean
  notifyUpdates: boolean
  // Worker settings
  defaultProtectedReporting: boolean
  defaultFloor: string
  defaultDepartment: string
  autoTranscriptReview: boolean
  // Officer settings
  defaultQueueSort: 'priority' | 'newest'
  expandHazardLinkEvidence: boolean
  overdueReminderHours: '24' | '48'
  // Admin settings
  defaultReportingPeriod: '7d' | '30d' | '90d'
  escalationSlaHours: '24' | '48' | '72'
  recurrenceSensitivity: 'standard' | 'strict'
}

const SETTINGS_STORAGE_PREFIX = 'shromikshield-settings-'

function getDefaultSettings(role: UserRole, userName: string, userIdentifier: string): RoleSettingsState {
  return {
    displayName: userName || DEFAULT_USER_INFO[role].name,
    email: userIdentifier || DEFAULT_USER_INFO[role].email || DEFAULT_USER_INFO[role].workerId,
    facility: 'ঢাকা ইউনিট A — গার্মেন্টস ফ্যাক্টরি',
    language: role === 'worker' ? 'bn' : 'en',
    notifyUrgent: true,
    notifyUpdates: true,
    defaultProtectedReporting: true,
    defaultFloor: '৩য় তলা',
    defaultDepartment: 'সেলাই বিভাগ',
    autoTranscriptReview: true,
    defaultQueueSort: 'priority',
    expandHazardLinkEvidence: true,
    overdueReminderHours: '24',
    defaultReportingPeriod: '30d',
    escalationSlaHours: '48',
    recurrenceSensitivity: 'standard',
  }
}

function loadRoleSettings(role: UserRole, userName: string, userIdentifier: string): RoleSettingsState {
  const defaults = getDefaultSettings(role, userName, userIdentifier)
  if (typeof window === 'undefined') return defaults
  try {
    const raw = window.localStorage.getItem(`${SETTINGS_STORAGE_PREFIX}${role}`)
    if (!raw) return defaults
    return { ...defaults, ...JSON.parse(raw) }
  } catch {
    return defaults
  }
}

export function SettingsPage() {
  const { role, userName, userIdentifier, syncAuthFromStorage, logout } = useAuth()
  const { language, setLanguage } = useI18n()
  const [settings, setSettings] = useState<RoleSettingsState>(() =>
    loadRoleSettings(role, userName, userIdentifier),
  )
  const [savedNotice, setSavedNotice] = useState('')

  function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextSettings = { ...settings, language }
    window.localStorage.setItem(`${SETTINGS_STORAGE_PREFIX}${role}`, JSON.stringify(nextSettings))
    if (settings.displayName.trim()) {
      window.localStorage.setItem(AUTH_STORAGE_KEYS.name, settings.displayName.trim())
    }
    if (settings.email.trim()) {
      window.localStorage.setItem(
        role === 'worker' ? AUTH_STORAGE_KEYS.workerId : AUTH_STORAGE_KEYS.email,
        settings.email.trim(),
      )
    }
    syncAuthFromStorage()
    setLanguage(language)
    setSavedNotice('Settings saved for your current workspace role.')
  }

  function handleReset() {
    window.localStorage.removeItem(`${SETTINGS_STORAGE_PREFIX}${role}`)
    const defaults = getDefaultSettings(role, userName, userIdentifier)
    setSettings(defaults)
    setLanguage(defaults.language)
    setSavedNotice('Settings restored to role defaults.')
  }

  const roleLabel = DEFAULT_USER_INFO[role].label

  return (
    <Localized>
    <section className="settings-page" aria-labelledby="settings-title">
      <PageHeader
        eyebrow="Workspace Settings"
        title={`${roleLabel} Settings`}
        titleId="settings-title"
        description="Manage your profile, notifications, and role-specific safety workflow preferences."
        actions={<StatusBadge label={`Role: ${roleLabel}`} variant="secondary" />}
      />

      <div className="sample-data-notice" role="note">
        Preferences below are stored locally in this browser for your active demo role and do not modify server-side access policies.
      </div>

      <form className="settings-form" onSubmit={handleSave}>
        <div className="settings-grid">
          <Card>
            <CardHeader>
              <CardTitle className="settings-card-title">
                <UserCog size={17} aria-hidden="true" /> Account &amp; Profile
              </CardTitle>
            </CardHeader>
            <CardContent className="settings-card-body">
              <div className="assignment-field">
                <Label htmlFor="settings-display-name">Display name</Label>
                <Input
                  id="settings-display-name"
                  value={settings.displayName}
                  onChange={(e) => setSettings((prev) => ({ ...prev, displayName: e.target.value }))}
                />
              </div>
              <div className="assignment-field">
                <Label htmlFor="settings-email">{role === 'worker' ? 'Worker ID' : 'Workspace email'}</Label>
                <Input
                  id="settings-email"
                  type={role === 'worker' ? 'text' : 'email'}
                  autoCapitalize={role === 'worker' ? 'characters' : undefined}
                  value={settings.email}
                  onChange={(e) => setSettings((prev) => ({ ...prev, email: e.target.value }))}
                />
              </div>
              <div className="assignment-field">
                <Label htmlFor="settings-facility">Assigned facility</Label>
                <select
                  id="settings-facility"
                  value={settings.facility}
                  onChange={(e) => setSettings((prev) => ({ ...prev, facility: e.target.value }))}
                >
                  <option value="ঢাকা ইউনিট A — গার্মেন্টস ফ্যাক্টরি">Dhaka Unit A — Garments Factory</option>
                  <option value="ঢাকা ইউনিট B — ডাইং ও ফিনিশিং">Dhaka Unit B — Dyeing &amp; Finishing</option>
                </select>
              </div>
              <div className="assignment-field">
                <Label htmlFor="settings-language">
                  <Globe2 size={14} aria-hidden="true" /> Preferred language
                </Label>
                <select
                  id="settings-language"
                  value={language}
                  onChange={(e) =>
                    {
                      const nextLanguage = e.target.value as 'bn' | 'en'
                      setSettings((prev) => ({ ...prev, language: nextLanguage }))
                      setLanguage(nextLanguage)
                    }
                  }
                >
                  <option value="bn">বাংলা (Bangla)</option>
                  <option value="en">English</option>
                </select>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="settings-card-title">
                <Bell size={17} aria-hidden="true" /> Notification Preferences
              </CardTitle>
            </CardHeader>
            <CardContent className="settings-card-body">
              <label className="settings-checkbox-row">
                <Checkbox
                  checked={settings.notifyUrgent}
                  onCheckedChange={(checked) =>
                    setSettings((prev) => ({ ...prev, notifyUrgent: checked === true }))
                  }
                />
                <div>
                  <strong>Urgent safety &amp; emergency alerts</strong>
                  <span>Receive immediate notifications for high-risk or emergency-flagged reports.</span>
                </div>
              </label>
              <label className="settings-checkbox-row">
                <Checkbox
                  checked={settings.notifyUpdates}
                  onCheckedChange={(checked) =>
                    setSettings((prev) => ({ ...prev, notifyUpdates: checked === true }))
                  }
                />
                <div>
                  <strong>Case status &amp; verification updates</strong>
                  <span>Notify when actions are assigned, completed, reopened, or verified.</span>
                </div>
              </label>
            </CardContent>
          </Card>

          {role === 'worker' && (
            <Card className="settings-full-span">
              <CardHeader>
                <CardTitle className="settings-card-title">
                  <Shield size={17} aria-hidden="true" /> SafeVoice Reporting Preferences
                </CardTitle>
              </CardHeader>
              <CardContent className="settings-card-body">
                <label className="settings-checkbox-row">
                  <Checkbox
                    checked={settings.defaultProtectedReporting}
                    onCheckedChange={(checked) =>
                      setSettings((prev) => ({ ...prev, defaultProtectedReporting: checked === true }))
                    }
                  />
                  <div>
                    <strong>Request protected reporting by default</strong>
                    <span>Pre-select identity protection request on new SafeVoice submissions.</span>
                  </div>
                </label>
                <label className="settings-checkbox-row">
                  <Checkbox
                    checked={settings.autoTranscriptReview}
                    onCheckedChange={(checked) =>
                      setSettings((prev) => ({ ...prev, autoTranscriptReview: checked === true }))
                    }
                  />
                  <div>
                    <strong>Show Bangla transcript review for voice notes</strong>
                    <span>Display editable AI transcript panel when voice audio is attached (original audio stays unchanged).</span>
                  </div>
                </label>
                <div className="settings-two-col">
                  <div className="assignment-field">
                    <Label htmlFor="worker-default-floor">Default floor</Label>
                    <select
                      id="worker-default-floor"
                      value={settings.defaultFloor}
                      onChange={(e) => setSettings((prev) => ({ ...prev, defaultFloor: e.target.value }))}
                    >
                      <option value="৩য় তলা">৩য় তলা (3rd Floor)</option>
                      <option value="৪র্থ তলা">৪র্থ তলা (4th Floor)</option>
                      <option value="Ground floor">Ground floor</option>
                    </select>
                  </div>
                  <div className="assignment-field">
                    <Label htmlFor="worker-default-dept">Default department</Label>
                    <select
                      id="worker-default-dept"
                      value={settings.defaultDepartment}
                      onChange={(e) =>
                        setSettings((prev) => ({ ...prev, defaultDepartment: e.target.value }))
                      }
                    >
                      <option value="সেলাই বিভাগ">সেলাই বিভাগ (Sewing)</option>
                      <option value="ফিনিশিং বিভাগ">ফিনিশিং বিভাগ (Finishing)</option>
                      <option value="স্টোর বিভাগ">স্টোর বিভাগ (Storage)</option>
                    </select>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {role === 'officer' && (
            <Card className="settings-full-span">
              <CardHeader>
                <CardTitle className="settings-card-title">
                  <SlidersHorizontal size={17} aria-hidden="true" /> Safety Officer Workflow Settings
                </CardTitle>
              </CardHeader>
              <CardContent className="settings-card-body">
                <div className="settings-two-col">
                  <div className="assignment-field">
                    <Label htmlFor="officer-queue-sort">Default report queue order</Label>
                    <select
                      id="officer-queue-sort"
                      value={settings.defaultQueueSort}
                      onChange={(e) =>
                        setSettings((prev) => ({
                          ...prev,
                          defaultQueueSort: e.target.value as 'priority' | 'newest',
                        }))
                      }
                    >
                      <option value="priority">RiskPulse priority first</option>
                      <option value="newest">Newest submissions first</option>
                    </select>
                  </div>
                  <div className="assignment-field">
                    <Label htmlFor="officer-reminder-hours">Overdue action reminder window</Label>
                    <select
                      id="officer-reminder-hours"
                      value={settings.overdueReminderHours}
                      onChange={(e) =>
                        setSettings((prev) => ({
                          ...prev,
                          overdueReminderHours: e.target.value as '24' | '48',
                        }))
                      }
                    >
                      <option value="24">24 hours before due date</option>
                      <option value="48">48 hours before due date</option>
                    </select>
                  </div>
                </div>
                <label className="settings-checkbox-row">
                  <Checkbox
                    checked={settings.expandHazardLinkEvidence}
                    onCheckedChange={(checked) =>
                      setSettings((prev) => ({ ...prev, expandHazardLinkEvidence: checked === true }))
                    }
                  />
                  <div>
                    <strong>Expand HazardLink supporting &amp; contradictory evidence</strong>
                    <span>Show full evidence comparison by default when reviewing candidate report links.</span>
                  </div>
                </label>
              </CardContent>
            </Card>
          )}

          {role === 'admin' && (
            <Card className="settings-full-span">
              <CardHeader>
                <CardTitle className="settings-card-title">
                  <SlidersHorizontal size={17} aria-hidden="true" /> Admin Governance &amp; Escalation Settings
                </CardTitle>
              </CardHeader>
              <CardContent className="settings-card-body">
                <div className="settings-two-col">
                  <div className="assignment-field">
                    <Label htmlFor="admin-reporting-period">Default analytics period</Label>
                    <select
                      id="admin-reporting-period"
                      value={settings.defaultReportingPeriod}
                      onChange={(e) =>
                        setSettings((prev) => ({
                          ...prev,
                          defaultReportingPeriod: e.target.value as '7d' | '30d' | '90d',
                        }))
                      }
                    >
                      <option value="7d">Last 7 days</option>
                      <option value="30d">Last 30 days</option>
                      <option value="90d">Last 90 days</option>
                    </select>
                  </div>
                  <div className="assignment-field">
                    <Label htmlFor="admin-sla-hours">Overdue escalation SLA threshold</Label>
                    <select
                      id="admin-sla-hours"
                      value={settings.escalationSlaHours}
                      onChange={(e) =>
                        setSettings((prev) => ({
                          ...prev,
                          escalationSlaHours: e.target.value as '24' | '48' | '72',
                        }))
                      }
                    >
                      <option value="24">24 hours</option>
                      <option value="48">48 hours</option>
                      <option value="72">72 hours</option>
                    </select>
                  </div>
                </div>
                <div className="assignment-field">
                  <Label htmlFor="admin-recurrence-sensitivity">RecurrenceGuard alert sensitivity</Label>
                  <select
                    id="admin-recurrence-sensitivity"
                    value={settings.recurrenceSensitivity}
                    onChange={(e) =>
                      setSettings((prev) => ({
                        ...prev,
                        recurrenceSensitivity: e.target.value as 'standard' | 'strict',
                      }))
                    }
                  >
                    <option value="standard">Standard (match same floor &amp; hazard category)</option>
                    <option value="strict">Strict (flag cross-department recurring patterns)</option>
                  </select>
                </div>
                <p className="settings-policy-note">
                  Protected-reporting identities remain masked in Management analytics and require authorized Safety Officer / Admin audit logging to inspect.
                </p>
              </CardContent>
            </Card>
          )}
        </div>

        <div className="settings-actions-bar">
          <div className="settings-actions-left">
            <Button type="submit">Save settings</Button>
            <Button type="button" variant="outline" onClick={handleReset}>
              <RotateCcw size={15} aria-hidden="true" /> Reset defaults
            </Button>
          </div>
          <Button type="button" variant="destructive" onClick={logout}>
            <LogOut size={15} aria-hidden="true" /> Logout &amp; clear session
          </Button>
        </div>

        {savedNotice && (
          <p className="settings-saved-notice" role="status">
            <CheckCircle2 size={16} aria-hidden="true" /> {savedNotice}
          </p>
        )}
      </form>
    </section>
    </Localized>
  )
}
