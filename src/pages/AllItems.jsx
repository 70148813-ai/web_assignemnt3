import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { deleteDoc, doc } from 'firebase/firestore'
import { db } from '../firebase/config'
import { COLLECTION_NAME } from '../constants'
import { useCollection } from '../hooks/useFirestore'
import { useAuth } from '../contexts/AuthContext'

export default function AllItems() {
  const { data, loading, error } = useCollection()
  const { currentUser } = useAuth()
  const [localItems, setLocalItems] = useState([])

  useEffect(() => {
    setLocalItems(data)
  }, [data])

  async function handleDelete(id) {
    const confirmed = window.confirm('Are you sure you want to delete this item? This action cannot be undone.')
    if (!confirmed) return

    try {
      await deleteDoc(doc(db, COLLECTION_NAME, id))
      setLocalItems(prev => prev.filter(item => item.id !== id))
    } catch (err) {
      alert('Failed to delete item. Please try again.')
    }
  }

  function canModify(item) {
    if (!currentUser) return false
    return currentUser.role === 'admin' || item.userId === currentUser.uid
  }

  if (loading) {
    return (
      <section className="py-20">
        <div className="max-w-6xl mx-auto px-6 text-center">
          <div className="loading-spinner"></div>
          <p className="mt-4 text-secondary">Loading items...</p>
        </div>
      </section>
    )
  }

  if (error) {
    return (
      <section className="py-20">
        <div className="max-w-6xl mx-auto px-6 text-center">
          <p className="error-text text-lg">{error}</p>
        </div>
      </section>
    )
  }

  if (localItems.length === 0) {
    return (
      <section className="py-20">
        <div className="max-w-6xl mx-auto px-6 text-center">
          <h1 className="text-2xl font-bold mb-4">All Items</h1>
          <p className="text-secondary mb-4">No items yet. Be the first to create one!</p>
          {currentUser && (
            <Link to="/create" className="btn-primary px-6 py-3 rounded-lg font-medium">Create Item</Link>
          )}
        </div>
      </section>
    )
  }

  return (
    <section className="py-20">
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">All Items</h1>
          {currentUser && (
            <Link to="/create" className="btn-primary px-4 py-2 rounded-lg">Create New</Link>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {localItems.map((item) => (
            <div key={item.id} className="card rounded-xl p-6">
              <h3 className="font-semibold mb-2 text-lg">{item.title}</h3>
              <p className="text-sm mb-2 text-secondary line-clamp-2">{item.description}</p>
              {item.category && (
                <p className="text-xs mb-1 text-muted">Category: {item.category}</p>
              )}
              {item.price && (
                <p className="text-xs mb-3 text-accent font-medium">Price: ${item.price}</p>
              )}
              <div className="flex gap-2 mt-4">
                <Link to={`/items/${item.id}`} className="btn-primary px-4 py-2 rounded-lg text-sm">View</Link>
                {canModify(item) && (
                  <>
                    <Link to={`/items/${item.id}/edit`} className="btn-secondary px-4 py-2 rounded-lg text-sm">Edit</Link>
                    <button
                      onClick={() => handleDelete(item.id)}
                      className="btn-secondary px-4 py-2 rounded-lg text-sm"
                    >
                      Delete
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
