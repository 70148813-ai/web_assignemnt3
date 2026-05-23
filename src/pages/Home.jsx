import { Link } from 'react-router-dom'
import { useCollection } from '../hooks/useFirestore'

export default function Home() {
  const { data, loading } = useCollection()
  const recentItems = data.slice(0, 3)

  return (
    <>
      <section className="section-bg py-24">
        <article className="max-w-6xl mx-auto px-6 text-center">
          <span className="text-xs font-semibold uppercase tracking-widest px-3 py-1 rounded-full text-accent border border-color">
            Trusted by 50,000+ learners
          </span>
          <h1 className="mt-6 text-4xl md:text-5xl font-bold leading-tight">Master Finance Skills Online</h1>
          <p className="mt-4 text-lg max-w-xl mx-auto text-secondary">Expert-led courses in investment banking, financial analysis, and more. Learn at your own pace.</p>
          <nav className="mt-8 flex justify-center gap-4 flex-wrap">
            <Link to="/create" className="btn-primary px-6 py-3 rounded-lg font-medium">Add New Item</Link>
            <Link to="/items" className="btn-secondary px-6 py-3 rounded-lg font-medium">Browse All Items</Link>
          </nav>
        </article>
      </section>

      <section className="py-20">
        <article className="max-w-6xl mx-auto px-6">
          <header className="flex justify-between items-center mb-10">
            <div>
              <p className="text-xs uppercase tracking-widest font-semibold mb-2 text-accent">From Firestore</p>
              <h2 className="text-2xl font-bold">Recently Added Items</h2>
            </div>
            <Link to="/items" className="btn-secondary px-4 py-2 rounded-lg text-sm font-medium">View All →</Link>
          </header>

          {loading ? (
            <div className="text-center py-10">
              <div className="loading-spinner"></div>
              <p className="mt-4 text-secondary">Loading items...</p>
            </div>
          ) : recentItems.length === 0 ? (
            <div className="text-center py-10">
              <p className="text-secondary mb-4">No items in Firestore yet.</p>
              <Link to="/create" className="btn-primary px-6 py-3 rounded-lg font-medium">Create Your First Item</Link>
            </div>
          ) : (
            <aside className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {recentItems.map((item) => (
                <article key={item.id} className="card rounded-xl p-6">
                  <h3 className="font-semibold mb-2">{item.title}</h3>
                  <p className="text-sm mb-4 text-secondary line-clamp-2">{item.description}</p>
                  <footer className="flex items-center justify-between text-xs text-secondary">
                    {item.category && <span className="text-accent">{item.category}</span>}
                    <Link to={`/items/${item.id}`} className="font-semibold text-accent hover:underline">View Details →</Link>
                  </footer>
                </article>
              ))}
            </aside>
          )}
        </article>
      </section>
    </>
  )
}
