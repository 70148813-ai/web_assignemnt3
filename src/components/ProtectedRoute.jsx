import { Navigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export default function ProtectedRoute({ children }) {
  const { currentUser, loading } = useAuth()

  if (loading) {
    return (
      <section className="py-20">
        <div className="max-w-6xl mx-auto px-6 text-center">
          <div className="loading-spinner"></div>
          <p className="mt-4 text-secondary">Checking authentication...</p>
        </div>
      </section>
    )
  }

  if (!currentUser) {
    return <Navigate to="/auth/login" replace />
  }

  return children
}
