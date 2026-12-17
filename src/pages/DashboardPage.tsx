import { ErrorState } from '../components/ErrorState'
import { Loading } from '../components/Loading'
import { StatGrid } from '../components/StatGrid'
import { useAsync } from '../hooks/useAsync'
import { fetchDashboardContent } from '../services/dashboardService'
import { formatDateTime } from '../utils/dates'

const KNOWN_ACTIVITY_TYPES = ['login', 'chat', 'settings'] as const

function activityKind(type: string): string {
  return (KNOWN_ACTIVITY_TYPES as readonly string[]).includes(type) ? type : 'other'
}

export function DashboardPage() {
  const { data, loading, error, retry } = useAsync('dashboard-content', fetchDashboardContent)

  if (loading) return <Loading label="Loading your dashboard…" />

  if (error !== null || data === null) {
    return (
      <div className="container page-pad">
        <ErrorState
          title="The dashboard could not load"
          message={error ?? 'No data was received from the server.'}
          onRetry={retry}
        />
      </div>
    )
  }

  return (
    <div className="container dashboard">
      <section className="welcome-card" aria-labelledby="dashboard-heading">
        <div className="welcome-card__text">
          <p className="eyebrow">Dashboard</p>
          <h1 id="dashboard-heading" className="welcome-card__title">
            Welcome back, {data.user.displayName}
          </h1>
          <p className="muted">
            {data.user.username} · {data.user.email}
          </p>
        </div>
        <span className="role-badge">{data.user.role}</span>
      </section>

      <section className="section-tight" aria-labelledby="dashboard-stats-title">
        <h2 id="dashboard-stats-title" className="section__title">
          Your stats
        </h2>
        <StatGrid stats={data.stats} />
      </section>

      <section className="section-tight" aria-labelledby="activity-title">
        <h2 id="activity-title" className="section__title">
          Recent activity
        </h2>
        <ol className="activity-list">
          {data.recentActivity.map((item) => (
            <li key={item.id} className="activity-item">
              <span
                className={`activity-item__dot activity-item__dot--${activityKind(item.type)}`}
                aria-hidden="true"
              />
              <div className="activity-item__body">
                <p className="activity-item__description">{item.description}</p>
                <p className="activity-item__meta">
                  {item.type} · {formatDateTime(item.timestamp)}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </div>
  )
}
