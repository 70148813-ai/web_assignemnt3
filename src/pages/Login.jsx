import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export default function Login() {
  const navigate = useNavigate()
  const { login, loginWithGoogle, resetPassword } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [formError, setFormError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  // Forgot password state
  const [showReset, setShowReset] = useState(false)
  const [resetEmail, setResetEmail] = useState('')
  const [resetMessage, setResetMessage] = useState(null)
  const [resetError, setResetError] = useState(null)
  const [resetSubmitting, setResetSubmitting] = useState(false)

  async function handleLogin(e) {
    e.preventDefault()
    setFormError(null)

    if (!email.trim() || !password.trim()) {
      setFormError('Please fill in all fields.')
      return
    }

    setSubmitting(true)
    try {
      await login(email, password)
      navigate('/')
    } catch (err) {
      setFormError(err.message || 'Failed to sign in. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleGoogleLogin() {
    setFormError(null)
    setSubmitting(true)
    try {
      await loginWithGoogle()
      navigate('/')
    } catch (err) {
      setFormError(err.message || 'Failed to sign in with Google.')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleResetPassword(e) {
    e.preventDefault()
    setResetError(null)
    setResetMessage(null)

    if (!resetEmail.trim()) {
      setResetError('Please enter your email address.')
      return
    }

    setResetSubmitting(true)
    try {
      await resetPassword(resetEmail)
      setResetMessage('Password reset link sent! Check your email inbox.')
      setResetEmail('')
    } catch (err) {
      setResetError(err.message || 'Failed to send reset email.')
    } finally {
      setResetSubmitting(false)
    }
  }

  return (
    <section className="py-20">
      <div className="max-w-md mx-auto px-6">
        <div className="card rounded-xl p-8">
          <h1 className="text-2xl font-bold mb-1">Sign In</h1>
          <p className="text-sm mb-6 text-secondary">Welcome back! Sign in to your account.</p>

          {formError && (
            <div className="auth-error mb-4">
              {formError}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="login-email" className="block mb-1 text-sm font-medium text-secondary">Email</label>
              <input
                type="email"
                id="login-email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2 rounded-lg"
              />
            </div>

            <div>
              <label htmlFor="login-password" className="block mb-1 text-sm font-medium text-secondary">Password</label>
              <input
                type="password"
                id="login-password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2 rounded-lg"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-primary w-full px-6 py-3 rounded-lg font-medium"
            >
              {submitting ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div className="auth-divider my-6">
            <span className="text-xs text-muted px-3" style={{ backgroundColor: 'var(--bg-card)' }}>OR</span>
          </div>

          <button
            onClick={handleGoogleLogin}
            disabled={submitting}
            className="btn-secondary w-full px-6 py-3 rounded-lg font-medium flex items-center justify-center gap-2"
          >
            <svg width="18" height="18" viewBox="0 0 48 48">
              <path fill="#FFC107" d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12c0-6.627,5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24c0,11.045,8.955,20,20,20c11.045,0,20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"/>
              <path fill="#FF3D00" d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"/>
              <path fill="#4CAF50" d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z"/>
              <path fill="#1976D2" d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571c0.001-0.001,0.002-0.001,0.003-0.002l6.19,5.238C36.971,39.205,44,34,44,24C44,22.659,43.862,21.35,43.611,20.083z"/>
            </svg>
            Sign in with Google
          </button>

          <div className="mt-4 text-center">
            <button
              type="button"
              onClick={() => { setShowReset(!showReset); setResetError(null); setResetMessage(null) }}
              className="text-sm text-accent hover:underline"
            >
              Forgot Password?
            </button>
          </div>

          {showReset && (
            <div className="mt-4 p-4 rounded-lg" style={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)' }}>
              <p className="text-sm font-medium mb-3">Reset Your Password</p>

              {resetMessage && (
                <div className="auth-success mb-3">
                  {resetMessage}
                </div>
              )}
              {resetError && (
                <div className="auth-error mb-3">
                  {resetError}
                </div>
              )}

              <form onSubmit={handleResetPassword} className="space-y-3">
                <input
                  type="email"
                  id="reset-email"
                  placeholder="Enter your email"
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  className="w-full px-4 py-2 rounded-lg"
                />
                <button
                  type="submit"
                  disabled={resetSubmitting}
                  className="btn-primary w-full px-4 py-2 rounded-lg text-sm font-medium"
                >
                  {resetSubmitting ? 'Sending...' : 'Send Reset Link'}
                </button>
              </form>
            </div>
          )}

          <p className="mt-6 text-center text-sm text-secondary">
            Don&apos;t have an account?{' '}
            <Link to="/auth/register" className="text-accent font-medium hover:underline">Sign Up</Link>
          </p>
        </div>
      </div>
    </section>
  )
}
