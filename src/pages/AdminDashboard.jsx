import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { collection, getDocs, deleteDoc, doc, updateDoc } from 'firebase/firestore'
import { db } from '../firebase/config'
import { COLLECTION_NAME } from '../constants'
import { useAuth } from '../contexts/AuthContext'

export default function AdminDashboard() {
  const { currentUser } = useAuth()
  const [users, setUsers] = useState([])
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchData() {
      try {
        const [usersSnap, itemsSnap] = await Promise.all([
          getDocs(collection(db, 'users')),
          getDocs(collection(db, COLLECTION_NAME)),
        ])
        setUsers(usersSnap.docs.map(d => ({ id: d.id, ...d.data() })))
        setItems(itemsSnap.docs.map(d => ({ id: d.id, ...d.data() })))
      } catch (err) {
        console.error('Failed to fetch dashboard data:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  const adminCount = users.filter(u => u.role === 'admin').length
  const userCount = users.filter(u => u.role === 'user').length
  const totalVal = items.reduce((sum, i) => sum + (parseFloat(i.price) || 0), 0)
  const avgPrice = items.length > 0 ? totalVal / items.length : 0

  const categories = {}
  items.forEach(i => {
    const cat = i.category || 'Uncategorized'
    categories[cat] = (categories[cat] || 0) + 1
  })

  async function toggleRole(user) {
    const newRole = user.role === 'admin' ? 'user' : 'admin'
    try {
      await updateDoc(doc(db, 'users', user.id), { role: newRole })
      setUsers(prev => prev.map(u => u.id === user.id ? { ...u, role: newRole } : u))
    } catch (err) {
      alert('Failed to update role.')
    }
  }

  async function deleteUserDoc(userId) {
    if (!window.confirm('Delete this user profile? This only removes their Firestore document.')) return
    try {
      await deleteDoc(doc(db, 'users', userId))
      setUsers(prev => prev.filter(u => u.id !== userId))
    } catch (err) {
      alert('Failed to delete user.')
    }
  }

  async function deleteItem(itemId) {
    if (!window.confirm('Delete this item permanently?')) return
    try {
      await deleteDoc(doc(db, COLLECTION_NAME, itemId))
      setItems(prev => prev.filter(i => i.id !== itemId))
    } catch (err) {
      alert('Failed to delete item.')
    }
  }

  if (loading) {
    return (
      <section className="py-20">
        <div className="max-w-6xl mx-auto px-6 text-center">
          <div className="loading-spinner"></div>
          <p className="mt-4 text-secondary">Loading dashboard...</p>
        </div>
      </section>
    )
  }

  return (
    <section className="py-10">
      <div className="max-w-6xl mx-auto px-6">
        <h1 className="text-2xl font-bold mb-2">Admin Dashboard</h1>
        <p className="text-sm text-secondary mb-8">Manage users, items, and view analytics.</p>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
          <div className="stat-card card rounded-xl p-6">
            <p className="text-xs uppercase tracking-widest text-muted mb-1">Total Users</p>
            <p className="text-3xl font-bold">{users.length}</p>
            <p className="text-xs text-secondary mt-1">{adminCount} Admins / {userCount} Users</p>
          </div>
          <div className="stat-card card rounded-xl p-6">
            <p className="text-xs uppercase tracking-widest text-muted mb-1">Total Items</p>
            <p className="text-3xl font-bold">{items.length}</p>
          </div>
          <div className="stat-card card rounded-xl p-6">
            <p className="text-xs uppercase tracking-widest text-muted mb-1">Total Valuation</p>
            <p className="text-3xl font-bold">${totalVal.toFixed(2)}</p>
          </div>
          <div className="stat-card card rounded-xl p-6">
            <p className="text-xs uppercase tracking-widest text-muted mb-1">Average Price</p>
            <p className="text-3xl font-bold">${avgPrice.toFixed(2)}</p>
          </div>
        </div>

        {/* Category Distribution */}
        {Object.keys(categories).length > 0 && (
          <div className="card rounded-xl p-6 mb-10">
            <h2 className="text-lg font-bold mb-4">Category Distribution</h2>
            <div className="flex flex-wrap gap-3">
              {Object.entries(categories).map(([cat, count]) => (
                <span key={cat} className="px-3 py-1 rounded-full text-sm font-medium" style={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)' }}>
                  {cat}: <strong>{count}</strong>
                </span>
              ))}
            </div>
          </div>
        )}

        {/* User Management */}
        <div className="card rounded-xl p-6 mb-10">
          <h2 className="text-lg font-bold mb-4">User Management</h2>
          <div className="overflow-x-auto">
            <table className="dash-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map(user => (
                  <tr key={user.id}>
                    <td className="font-medium">{user.name || '—'}</td>
                    <td className="text-sm text-secondary">{user.email}</td>
                    <td>
                      <span className={`role-badge ${user.role === 'admin' ? 'role-admin' : 'role-user'}`}>{user.role}</span>
                    </td>
                    <td>
                      <div className="flex gap-2">
                        <button onClick={() => toggleRole(user)} disabled={user.uid === currentUser.uid}
                          className="btn-secondary px-3 py-1 rounded-lg text-xs font-medium">
                          {user.role === 'admin' ? 'Make User' : 'Make Admin'}
                        </button>
                        <button onClick={() => deleteUserDoc(user.id)} disabled={user.uid === currentUser.uid}
                          className="btn-secondary px-3 py-1 rounded-lg text-xs font-medium" style={{ color: '#ef4444' }}>
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Items Management */}
        <div className="card rounded-xl p-6">
          <h2 className="text-lg font-bold mb-4">Items Management</h2>
          <div className="overflow-x-auto">
            <table className="dash-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Owner</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map(item => (
                  <tr key={item.id}>
                    <td className="font-medium">{item.title}</td>
                    <td className="text-sm text-secondary">{item.category || '—'}</td>
                    <td className="text-sm text-secondary">{item.ownerEmail || '—'}</td>
                    <td>
                      <div className="flex gap-2">
                        <Link to={`/items/${item.id}`} className="btn-secondary px-3 py-1 rounded-lg text-xs font-medium">View</Link>
                        <Link to={`/items/${item.id}/edit`} className="btn-secondary px-3 py-1 rounded-lg text-xs font-medium">Edit</Link>
                        <button onClick={() => deleteItem(item.id)}
                          className="btn-secondary px-3 py-1 rounded-lg text-xs font-medium" style={{ color: '#ef4444' }}>
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {items.length === 0 && (
                  <tr><td colSpan="4" className="text-center text-muted py-6">No items yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  )
}
