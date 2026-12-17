import type { StatItem } from '../api/types'

export function StatGrid({ stats }: { stats: StatItem[] }) {
  return (
    <ul className="stat-grid">
      {stats.map((stat) => (
        <li key={stat.label} className="stat-card">
          <span className="stat-card__value">{stat.value}</span>
          <span className="stat-card__label">{stat.label}</span>
        </li>
      ))}
    </ul>
  )
}
