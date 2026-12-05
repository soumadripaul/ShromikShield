import { createContext, useContext } from 'react'

export type PreviewRole = 'worker' | 'officer' | 'verifier' | 'management'

export const PreviewRoleContext = createContext<PreviewRole>('worker')

export function usePreviewRole() {
  return useContext(PreviewRoleContext)
}
