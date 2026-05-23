import { Navigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export default function AdminRoute({ children }) {
  const { currentUser, loading } = useAuth()

  if (loading) {
    return (
      <section className="py-20">
        <div className="max-w-6xl mx-auto px-6 text-center">
          <div className="loading-spinner"></div>
          <p className="mt-4 text-secondary">Checking authorization...</p>
        </div>
      </section>
    )
  }

  if (!currentUser) {
    return <Navigate to="/auth/login" replace />
  }

  if (currentUser.role !== 'admin') {
    return <Navigate to="/" replace />
  }

  return children
}
