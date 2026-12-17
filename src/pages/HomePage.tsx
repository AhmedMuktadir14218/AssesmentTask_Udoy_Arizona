import { Link } from 'react-router-dom'
import { useAuth } from '../context/authContext'
import { ErrorState } from '../components/ErrorState'
import { FeatureIcon } from '../components/FeatureIcon'
import { Loading } from '../components/Loading'
import { StatGrid } from '../components/StatGrid'
import { useAsync } from '../hooks/useAsync'
import { fetchHomeContent } from '../services/homeService'
import { formatDate } from '../utils/dates'

export function HomePage() {
  const { data, loading, error, retry } = useAsync('home-content', fetchHomeContent)
  const { status } = useAuth()

  if (loading) return <Loading label="Loading the home page…" />

  if (error !== null || data === null) {
    return (
      <div className="container page-pad">
        <ErrorState
          title="The home page could not load"
          message={error ?? 'No content was received from the server.'}
          onRetry={retry}
        />
      </div>
    )
  }

  const authenticated = status === 'authenticated'

  return (
    <>
      <section className="hero" aria-labelledby="home-title">
        <div className="container hero__inner">
          <p className="eyebrow">Welcome</p>
          <h1 id="home-title" className="hero__title">
            {data.title}
          </h1>
          <p className="hero__tagline">{data.tagline}</p>
          <div className="hero__actions">
            {authenticated ? (
              <>
                <Link to="/chat" className="btn btn--primary btn--large">
                  Start chatting
                </Link>
                <Link to="/dashboard" className="btn btn--ghost btn--large">
                  Go to dashboard
                </Link>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn--primary btn--large">
                  Log in
                </Link>
                <a href="#features" className="btn btn--ghost btn--large">
                  See features
                </a>
              </>
            )}
          </div>
        </div>
      </section>

      <section id="features" className="section" aria-labelledby="features-title">
        <div className="container">
          <h2 id="features-title" className="section__title">
            Why people use Aria
          </h2>
          <ul className="feature-grid">
            {data.features.map((feature) => (
              <li key={feature.id} className="feature-card">
                <span className="feature-card__badge" aria-hidden="true">
                  <FeatureIcon name={feature.icon} />
                </span>
                <h3 className="feature-card__title">{feature.title}</h3>
                <p className="feature-card__description">{feature.description}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section section--alt" aria-labelledby="stats-title">
        <div className="container">
          <h2 id="stats-title" className="section__title">
            Aria by the numbers
          </h2>
          <StatGrid stats={data.stats} />
        </div>
      </section>

      <section className="section" aria-labelledby="announcements-title">
        <div className="container">
          <h2 id="announcements-title" className="section__title">
            Announcements
          </h2>
          <ul className="announcement-list">
            {data.announcements.map((announcement) => (
              <li key={announcement.id} className="announcement">
                <span className="announcement__date">{formatDate(announcement.date)}</span>
                <span className="announcement__text">{announcement.title}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  )
}
