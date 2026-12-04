import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import './shared.css'

type MetricCardProps = {
  label: string
  value: string
  period?: string
  scope?: string
}

export function MetricCard({ label, value, period, scope }: MetricCardProps) {
  return (
    <Card className="metric-card">
      <CardHeader>
        <CardTitle>{label}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="metric-card-value">{value}</p>
        {(period || scope) && (
          <p className="metric-card-context">
            {[period, scope].filter(Boolean).join(' · ')}
          </p>
        )}
      </CardContent>
    </Card>
  )
}
