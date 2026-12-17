import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <div className="container page-pad not-found">
      <p className="eyebrow">404</p>
      <h1 className="section__title">This page does not exist</h1>
      <p className="muted">The link may be outdated, or the page may have moved.</p>
      <Link to="/" className="btn btn--primary">
        Back to home
      </Link>
    </div>
  )
}
