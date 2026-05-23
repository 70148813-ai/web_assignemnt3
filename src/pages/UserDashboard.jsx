import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { collection, getDocs, deleteDoc, doc } from 'firebase/firestore'
import { db } from '../firebase/config'
import { COLLECTION_NAME } from '../constants'
import { useAuth } from '../contexts/AuthContext'

export default function UserDashboard() {
  const { currentUser, resetPassword, deleteAccount, logout } = useAuth()
  const [myItems, setMyItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [resetMsg, setResetMsg] = useState(null)

  useEffect(() => {
    async function fetchMyItems() {
      try {
        const snapshot = await getDocs(collection(db, COLLECTION_NAME))
        const all = snapshot.docs.map(d => ({ id: d.id, ...d.data() }))
        setMyItems(all.filter(i => i.userId === currentUser.uid))
      } catch (err) {
        console.error('Failed to load items:', err)
      } finally {
        setLoading(false)
      }
    }
    if (currentUser) fetchMyItems()
  }, [currentUser])

  const totalVal = myItems.reduce((sum, i) => sum + (parseFloat(i.price) || 0), 0)

  async function handleDeleteItem(id) {
    if (!window.confirm('Delete this item permanently?')) return
    try {
      await deleteDoc(doc(db, COLLECTION_NAME, id))
      setMyItems(prev => prev.filter(i => i.id !== id))
    } catch (err) {
      alert('Failed to delete item.')
    }
  }

  async function handleResetPassword() {
    try {
      await resetPassword(currentUser.email)
      setResetMsg('Password reset link sent to your email!')
    } catch (err) {
      setResetMsg('Failed to send reset email: ' + err.message)
    }
  }

  async function handleDeleteAccount() {
    if (!window.confirm('⚠️ WARNING: This will permanently delete your account and all associated data. This action cannot be undone. Are you sure?')) return
    try {
      await deleteAccount()
      // Auth state listener will handle redirect
    } catch (err) {
      alert('Failed to delete account: ' + err.message)
    }
  }

  const initial = (currentUser?.displayName || currentUser?.email || '?')[0].toUpperCase()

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
      <div className="max-w-4xl mx-auto px-6">
        <h1 className="text-2xl font-bold mb-6">My Dashboard</h1>

        {/* Profile Card */}
        <div className="card rounded-xl p-6 mb-8 flex items-center gap-5">
          <div className="profile-avatar">{initial}</div>
          <div>
            <p className="text-lg font-bold">{currentUser?.displayName || 'User'}</p>
            <p className="text-sm text-secondary">{currentUser?.email}</p>
            <span className={`role-badge mt-2 inline-block ${currentUser?.role === 'admin' ? 'role-admin' : 'role-user'}`}>
              {currentUser?.role || 'user'}
            </span>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
          <div className="stat-card card rounded-xl p-6">
            <p className="text-xs uppercase tracking-widest text-muted mb-1">My Items</p>
            <p className="text-3xl font-bold">{myItems.length}</p>
          </div>
          <div className="stat-card card rounded-xl p-6">
            <p className="text-xs uppercase tracking-widest text-muted mb-1">My Total Valuation</p>
            <p className="text-3xl font-bold">${totalVal.toFixed(2)}</p>
          </div>
        </div>

        {/* My Items Table */}
        <div className="card rounded-xl p-6 mb-8">
          <h2 className="text-lg font-bold mb-4">My Items</h2>
          {myItems.length === 0 ? (
            <div className="text-center py-6">
              <p className="text-muted mb-3">You haven&apos;t created any items yet.</p>
              <Link to="/create" className="btn-primary px-6 py-2 rounded-lg text-sm font-medium">Create Item</Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="dash-table">
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Category</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {myItems.map(item => (
                    <tr key={item.id}>
                      <td className="font-medium">{item.title}</td>
                      <td className="text-sm text-secondary">{item.category || '—'}</td>
                      <td>
                        <div className="flex gap-2">
                          <Link to={`/items/${item.id}`} className="btn-secondary px-3 py-1 rounded-lg text-xs font-medium">View</Link>
                          <Link to={`/items/${item.id}/edit`} className="btn-secondary px-3 py-1 rounded-lg text-xs font-medium">Edit</Link>
                          <button onClick={() => handleDeleteItem(item.id)}
                            className="btn-secondary px-3 py-1 rounded-lg text-xs font-medium" style={{ color: '#ef4444' }}>Delete</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Account Management */}
        <div className="card rounded-xl p-6">
          <h2 className="text-lg font-bold mb-4">Account Management</h2>
          {resetMsg && (
            <div className="auth-success mb-4">{resetMsg}</div>
          )}
          <div className="flex flex-wrap gap-3">
            <button onClick={handleResetPassword} className="btn-secondary px-5 py-2 rounded-lg text-sm font-medium">
              Send Password Reset Email
            </button>
            <button onClick={handleDeleteAccount}
              className="px-5 py-2 rounded-lg text-sm font-medium"
              style={{ backgroundColor: '#fef2f2', color: '#ef4444', border: '1px solid #fecaca' }}>
              Delete My Account
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
