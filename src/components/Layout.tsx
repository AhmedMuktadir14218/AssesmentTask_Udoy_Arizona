import { Link, NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../context/authContext'

const navLinkClass = ({ isActive }: { isActive: boolean }): string =>
  isActive ? 'nav-link nav-link--active' : 'nav-link'

export function Layout() {
  const { status, user, logout } = useAuth()
  const authenticated = status === 'authenticated'

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <header className="app-header">
        <div className="container app-header__inner">
          <Link to="/" className="brand">
            <span className="brand__mark" aria-hidden="true">
              A
            </span>
            <span className="brand__name">Aria Chat</span>
          </Link>
          <nav className="main-nav" aria-label="Main">
            <NavLink to="/" end className={navLinkClass}>
              Home
            </NavLink>
            {authenticated && (
              <NavLink to="/dashboard" className={navLinkClass}>
                Dashboard
              </NavLink>
            )}
            {authenticated && (
              <NavLink to="/chat" className={navLinkClass}>
                Chat
              </NavLink>
            )}
          </nav>
          <div className="header-actions">
            {authenticated && user !== null ? (
              <>
                <span className="user-chip" title={user.username}>
                  <span className="user-chip__avatar" aria-hidden="true">
                    {user.displayName.charAt(0).toUpperCase()}
                  </span>
                  <span className="user-chip__name">{user.displayName}</span>
                </span>
                <button
                  type="button"
                  className="btn btn--ghost btn--small"
                  onClick={() => logout()}
                >
                  Log out
                </button>
              </>
            ) : (
              <Link to="/login" className="btn btn--primary btn--small">
                Log in
              </Link>
            )}
          </div>
        </div>
      </header>
      <main id="main-content" className="app-main" tabIndex={-1}>
        <Outlet />
      </main>
      <footer className="app-footer">
        <div className="container">
          <p>Built with React, TypeScript and a hand-rolled CSS layout.</p>
        </div>
      </footer>
    </div>
  )
}
