import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <section className="py-20 min-h-screen-70">
      <div className="max-w-3xl mx-auto px-6 text-center">
        <h1 className="text-4xl font-bold mb-4">404 - Page Not Found</h1>
        <p className="text-secondary mb-6">The page you are looking for does not exist.</p>
        <Link to="/" className="btn-primary px-6 py-3 rounded-lg font-medium">Go Home</Link>
      </div>
    </section>
  )
}
