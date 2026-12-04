import { CircleDot } from 'lucide-react'
import './shared.css'

type PriorityLabelProps = {
  label: string
  explanation: string
}

export function PriorityLabel({ label, explanation }: PriorityLabelProps) {
  return (
    <span className="priority-label">
      <CircleDot aria-hidden="true" size={16} />
      <span className="priority-label-copy">
        <strong>{label}</strong>
        <span>{explanation}</span>
      </span>
    </span>
  )
}
