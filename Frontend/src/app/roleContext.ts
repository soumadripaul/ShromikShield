import { createContext, useContext } from 'react'

export type UserRole = 'worker' | 'officer' | 'admin'
export type PreviewRole = UserRole

export const AUTH_STORAGE_KEYS = {
  role: 'shromikshield-demo-role',
  name: 'shromikshield-user-name',
  email: 'shromikshield-user-email',
  workerId: 'shromikshield-worker-id',
  officerId: 'shromikshield-officer-id',
  department: 'shromikshield-user-department',
  sessionToken: 'shromikshield-auth-session',
} as const

export const DEFAULT_USER_INFO: Record<
  UserRole,
  { name: string; email: string; workerId: string; label: string }
> = {
  worker: {
    name: 'Worker (Dhaka Unit A)',
    email: '',
    workerId: 'WRK-1001',
    label: 'Worker',
  },
  officer: {
    name: 'Safety Officer',
    email: 'officer@shromikshield.org',
    workerId: '',
    label: 'Safety Officer',
  },
  admin: {
    name: 'Facility Admin',
    email: 'admin@shromikshield.org',
    workerId: '',
    label: 'Admin',
  },
}

export function normalizeRole(raw: string | null): UserRole {
  if (raw === 'officer' || raw === 'verifier') return 'officer'
  if (raw === 'admin' || raw === 'management') return 'admin'
  return 'worker'
}

export function getStoredRole(): UserRole {
  if (typeof window === 'undefined') return 'worker'
  return normalizeRole(window.localStorage.getItem(AUTH_STORAGE_KEYS.role))
}

export function getStoredUserName(role: UserRole): string {
  if (typeof window === 'undefined') return DEFAULT_USER_INFO[role].name
  return window.localStorage.getItem(AUTH_STORAGE_KEYS.name) || DEFAULT_USER_INFO[role].name
}

export function getStoredUserEmail(role: UserRole): string {
  if (typeof window === 'undefined') return DEFAULT_USER_INFO[role].email
  return window.localStorage.getItem(AUTH_STORAGE_KEYS.email) || DEFAULT_USER_INFO[role].email
}

export function getStoredWorkerId(): string {
  if (typeof window === 'undefined') return DEFAULT_USER_INFO.worker.workerId
  const storedWorkerId = window.localStorage.getItem(AUTH_STORAGE_KEYS.workerId)
  if (storedWorkerId) return storedWorkerId

  const previousWorkerId = window.localStorage.getItem(AUTH_STORAGE_KEYS.email)
  return previousWorkerId?.startsWith('WRK-')
    ? previousWorkerId
    : DEFAULT_USER_INFO.worker.workerId
}

export function getStoredUserIdentifier(role: UserRole): string {
  return role === 'worker' ? getStoredWorkerId() : getStoredUserEmail(role)
}

export function persistAuthSession(params: {
  role: UserRole
  name?: string
  email?: string
  workerId?: string
  officerId?: string
  department?: string
}) {
  if (typeof window === 'undefined') return
  const { role, name, email, workerId, officerId, department } = params
  window.localStorage.setItem(AUTH_STORAGE_KEYS.role, role)
  window.localStorage.setItem(AUTH_STORAGE_KEYS.name, name?.trim() || DEFAULT_USER_INFO[role].name)
  if (role === 'worker') {
    window.localStorage.setItem(
      AUTH_STORAGE_KEYS.workerId,
      workerId?.trim() || DEFAULT_USER_INFO.worker.workerId,
    )
    window.localStorage.removeItem(AUTH_STORAGE_KEYS.email)
    window.localStorage.removeItem(AUTH_STORAGE_KEYS.officerId)
  } else {
    window.localStorage.setItem(
      AUTH_STORAGE_KEYS.email,
      email?.trim() || DEFAULT_USER_INFO[role].email,
    )
    window.localStorage.removeItem(AUTH_STORAGE_KEYS.workerId)
    if (role === 'officer' && officerId?.trim()) {
      window.localStorage.setItem(AUTH_STORAGE_KEYS.officerId, officerId.trim())
    } else {
      window.localStorage.removeItem(AUTH_STORAGE_KEYS.officerId)
    }
  }
  if (department?.trim()) {
    window.localStorage.setItem(AUTH_STORAGE_KEYS.department, department.trim())
  }
  window.localStorage.setItem(AUTH_STORAGE_KEYS.sessionToken, `${role}-${Date.now()}`)
}

export function clearCredentialCache() {
  if (typeof window === 'undefined') return
  Object.values(AUTH_STORAGE_KEYS).forEach((key) => {
    window.localStorage.removeItem(key)
    window.sessionStorage.removeItem(key)
  })
}

export const PreviewRoleContext = createContext<UserRole>('worker')

export function usePreviewRole() {
  return useContext(PreviewRoleContext)
}

export interface AuthContextValue {
  role: UserRole
  userName: string
  userIdentifier: string
  setAuthRole: (role: UserRole) => void
  syncAuthFromStorage: () => void
  logout: () => void
}

export const AuthContext = createContext<AuthContextValue>({
  role: 'worker',
  userName: DEFAULT_USER_INFO.worker.name,
  userIdentifier: DEFAULT_USER_INFO.worker.workerId,
  setAuthRole: () => {},
  syncAuthFromStorage: () => {},
  logout: () => {},
})

export function useAuth() {
  return useContext(AuthContext)
}
