import { type ReactNode, useState } from 'react'
import { DataState } from './DataState'
import { Localized } from '@/i18n/I18nContext'
import './shared.css'

type DemoMode = 'ready' | 'loading' | 'empty' | 'error'

export function DemoDataBoundary({
  label,
  children,
}: {
  label: string
  children: ReactNode
}) {
  const [mode, setMode] = useState<DemoMode>('ready')

  return (
    <Localized>
    <>
      <div className="demo-state-toolbar" role="note">
        <span>Frontend state preview</span>
        <label>
          <span className="visually-hidden">{label} state</span>
          <select value={mode} onChange={(event) => setMode(event.target.value as DemoMode)}>
            <option value="ready">Ready</option>
            <option value="loading">Loading</option>
            <option value="empty">Empty</option>
            <option value="error">Error</option>
          </select>
        </label>
      </div>
      {mode === 'loading' && (
        <DataState kind="loading" title={`Loading ${label}`} description="Retrieving clearly labelled mock records for this frontend preview." />
      )}
      {mode === 'empty' && (
        <DataState kind="empty" title={`No ${label} available`} description="No records match the selected mock scope. No data does not mean zero risk." />
      )}
      {mode === 'error' && (
        <DataState
          kind="error"
          title={`${label} unavailable`}
          description="The mock data source could not be read. Existing worker submissions remain preserved."
          retryLabel="Return to ready state"
          onRetry={() => setMode('ready')}
        />
      )}
      {mode === 'ready' && children}
    </>
    </Localized>
  )
}
