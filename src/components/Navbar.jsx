import { useState, useEffect } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export default function Navbar() {
  const { currentUser, logout } = useAuth()
  const navigate = useNavigate()

  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('awfinance_theme') || 'light'
  })

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('awfinance_theme', theme)
  }, [theme])

  function handleToggleTheme() {
    setTheme(prev => prev === 'light' ? 'dark' : 'light')
  }

  async function handleLogout() {
    try {
      await logout()
      navigate('/')
    } catch (err) {
      console.error('Logout failed:', err)
    }
  }

  const label = theme === 'light' ? 'Dark Mode' : 'Light Mode'

  return (
    <nav className="nav-bar sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
        <NavLink to="/" className="text-accent text-lg font-bold">AW Finance</NavLink>
        <div className="hidden md:flex items-center gap-8 text-sm">
          <NavLink
            to="/"
            end
            className={({ isActive }) => isActive ? 'nav-link-active' : 'nav-link-default'}
          >
            Home
          </NavLink>
          <NavLink
            to="/items"
            className={({ isActive }) => isActive ? 'nav-link-active' : 'nav-link-default'}
          >
            All Items
          </NavLink>

          {currentUser && (
            <>
              <NavLink
                to="/create"
                className={({ isActive }) => isActive ? 'nav-link-active' : 'nav-link-default'}
              >
                Create
              </NavLink>
              <NavLink
                to="/chat"
                className={({ isActive }) => isActive ? 'nav-link-active' : 'nav-link-default'}
              >
                Chat
              </NavLink>
              <NavLink
                to="/dashboard/user"
                className={({ isActive }) => isActive ? 'nav-link-active' : 'nav-link-default'}
              >
                My Dashboard
              </NavLink>
              {currentUser.role === 'admin' && (
                <NavLink
                  to="/dashboard/admin"
                  className={({ isActive }) => isActive ? 'nav-link-active' : 'nav-link-default'}
                >
                  Admin
                </NavLink>
              )}
            </>
          )}
        </div>
        <div className="flex items-center gap-3">
          {currentUser ? (
            <>
              <span className="text-xs text-secondary hidden sm:inline">
                {currentUser.displayName || currentUser.email?.split('@')[0]}
              </span>
              <button
                id="logout-btn"
                onClick={handleLogout}
                className="btn-secondary px-4 py-2 rounded-lg text-sm font-medium"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <NavLink to="/auth/login" className="btn-secondary px-4 py-2 rounded-lg text-sm font-medium">
                Login
              </NavLink>
              <NavLink to="/auth/register" className="btn-primary px-4 py-2 rounded-lg text-sm font-medium">
                Register
              </NavLink>
            </>
          )}
          <button
            id="theme-toggle"
            onClick={handleToggleTheme}
            className="theme-toggle px-4 py-2 rounded-lg text-sm font-medium"
          >
            {label}
          </button>
        </div>
      </div>
    </nav>
  )
}
