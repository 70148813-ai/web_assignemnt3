import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export default function Register() {
  const navigate = useNavigate()
  const { signup } = useAuth()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [role, setRole] = useState('user')
  const [formErrors, setFormErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)

  function validate() {
    const errors = {}
    if (!name.trim()) {
      errors.name = 'Full name is required.'
    }
    if (!email.trim()) {
      errors.email = 'Email is required.'
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      errors.email = 'Please enter a valid email address.'
    }
    if (!password) {
      errors.password = 'Password is required.'
    } else if (password.length < 6) {
      errors.password = 'Password must be at least 6 characters.'
    }
    if (!confirmPassword) {
      errors.confirmPassword = 'Please confirm your password.'
    } else if (password !== confirmPassword) {
      errors.confirmPassword = 'Passwords do not match.'
    }
    return errors
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setSubmitError(null)

    const errors = validate()
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors)
      return
    }
    setFormErrors({})
    setSubmitting(true)

    try {
      await signup(name.trim(), email.trim(), password, role)
      navigate('/')
    } catch (err) {
      setSubmitError(err.message || 'Failed to create account. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="py-20">
      <div className="max-w-md mx-auto px-6">
        <div className="card rounded-xl p-8">
          <h1 className="text-2xl font-bold mb-1">Create Account</h1>
          <p className="text-sm mb-6 text-secondary">Fill out the form below to register.</p>

          {submitError && (
            <div className="auth-error mb-4">
              {submitError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="reg-name" className="block mb-1 text-sm font-medium text-secondary">Full Name</label>
              <input
                type="text"
                id="reg-name"
                placeholder="Enter your full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-2 rounded-lg"
              />
              {formErrors.name && <p className="error-text mt-1">{formErrors.name}</p>}
            </div>

            <div>
              <label htmlFor="reg-email" className="block mb-1 text-sm font-medium text-secondary">Email</label>
              <input
                type="email"
                id="reg-email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2 rounded-lg"
              />
              {formErrors.email && <p className="error-text mt-1">{formErrors.email}</p>}
            </div>

            <div>
              <label htmlFor="reg-password" className="block mb-1 text-sm font-medium text-secondary">Password</label>
              <input
                type="password"
                id="reg-password"
                placeholder="Minimum 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2 rounded-lg"
              />
              {formErrors.password && <p className="error-text mt-1">{formErrors.password}</p>}
            </div>

            <div>
              <label htmlFor="reg-confirm" className="block mb-1 text-sm font-medium text-secondary">Confirm Password</label>
              <input
                type="password"
                id="reg-confirm"
                placeholder="Re-enter your password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-4 py-2 rounded-lg"
              />
              {formErrors.confirmPassword && <p className="error-text mt-1">{formErrors.confirmPassword}</p>}
            </div>

            <div>
              <label htmlFor="reg-role" className="block mb-1 text-sm font-medium text-secondary">Role</label>
              <select
                id="reg-role"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full px-4 py-2 rounded-lg"
              >
                <option value="user">Normal User</option>
                <option value="admin">Administrator</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-primary w-full px-6 py-3 rounded-lg font-medium"
            >
              {submitting ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-secondary">
            Already have an account?{' '}
            <Link to="/auth/login" className="text-accent font-medium hover:underline">Sign In</Link>
          </p>
        </div>
      </div>
    </section>
  )
}
