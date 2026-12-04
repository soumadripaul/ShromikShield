import { AlertTriangle, Info, LoaderCircle, LockKeyhole } from 'lucide-react'
import { Button } from '@/components/ui/button'
import './shared.css'

type DataStateKind = 'loading' | 'empty' | 'error' | 'permission-denied'

type DataStateProps = {
  kind: DataStateKind
  title: string
  description: string
  onRetry?: () => void
  retryLabel?: string
}

const stateIcons = {
  loading: LoaderCircle,
  empty: Info,
  error: AlertTriangle,
  'permission-denied': LockKeyhole,
}

export function DataState({ kind, title, description, onRetry, retryLabel }: DataStateProps) {
  const Icon = stateIcons[kind]

  return (
    <section
      className={`data-state data-state-${kind}`}
      role={kind === 'error' ? 'alert' : 'status'}
      aria-live={kind === 'loading' ? 'polite' : undefined}
    >
      <Icon aria-hidden="true" className={kind === 'loading' ? 'data-state-spinner' : undefined} />
      <div>
        <h2>{title}</h2>
        <p>{description}</p>
        {kind === 'error' && onRetry && retryLabel && (
          <Button type="button" variant="outline" size="sm" onClick={onRetry}>
            {retryLabel}
          </Button>
        )}
      </div>
    </section>
  )
}
