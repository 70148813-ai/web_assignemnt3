import { Outlet, Link } from 'react-router-dom'
import Navbar from './Navbar.jsx'

export default function Layout() {
  return (
    <div>
      <Navbar />
      <main>
        <Outlet />
      </main>
      <footer className="py-12">
        <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <p className="font-bold text-lg mb-3 text-accent">AW Finance</p>
            <p className="text-sm text-secondary">Professional finance education platform with full CRUD operations powered by Firebase Firestore.</p>
          </div>
          <div>
            <p className="font-semibold text-sm mb-3">Quick Links</p>
            <ul className="space-y-2 text-sm text-secondary">
              <li><Link to="/" className="hover:text-accent">Home</Link></li>
              <li><Link to="/items" className="hover:text-accent">All Items</Link></li>
              <li><Link to="/create" className="hover:text-accent">Create Item</Link></li>
            </ul>
          </div>
          <div>
            <p className="font-semibold text-sm mb-3">Tech Stack</p>
            <ul className="space-y-2 text-sm text-secondary">
              <li>React + React Router DOM</li>
              <li>Firebase Firestore</li>
              <li>Tailwind CSS v4</li>
            </ul>
          </div>
        </div>
        <div className="max-w-6xl mx-auto px-6 mt-10 pt-6 text-xs text-center border-t border-color text-secondary">
          2024 AW Finance. All rights reserved.
        </div>
      </footer>
    </div>
  )
}
