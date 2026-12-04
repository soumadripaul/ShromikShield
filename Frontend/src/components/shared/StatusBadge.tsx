import type { ComponentProps } from 'react'
import { Badge } from '@/components/ui/badge'

type StatusBadgeProps = {
  label: string
  variant?: ComponentProps<typeof Badge>['variant']
}

export function StatusBadge({ label, variant = 'outline' }: StatusBadgeProps) {
  return <Badge variant={variant}>{label}</Badge>
}
