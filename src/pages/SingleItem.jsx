import { Link, useParams, useNavigate } from 'react-router-dom'
import { deleteDoc, doc } from 'firebase/firestore'
import { db } from '../firebase/config'
import { COLLECTION_NAME } from '../constants'
import { useDocument } from '../hooks/useFirestore'
import { useAuth } from '../contexts/AuthContext'

export default function SingleItem() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { data, loading, error } = useDocument(id)
  const { currentUser } = useAuth()

  const isOwner = currentUser && data?.userId === currentUser.uid
  const isAdmin = currentUser?.role === 'admin'
  const canModify = isOwner || isAdmin

  async function handleDelete() {
    const confirmed = window.confirm('Are you sure you want to delete this item? This action cannot be undone.')
    if (!confirmed) return

    try {
      await deleteDoc(doc(db, COLLECTION_NAME, id))
      navigate('/items')
    } catch (err) {
      alert('Failed to delete item. Please try again.')
    }
  }

  if (loading) {
    return (
      <section className="py-20">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <div className="loading-spinner"></div>
          <p className="mt-4 text-secondary">Loading item...</p>
        </div>
      </section>
    )
  }

  if (error) {
    return (
      <section className="py-20">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <p className="error-text text-lg mb-4">{error}</p>
          <Link to="/items" className="btn-primary px-6 py-3 rounded-lg font-medium">Back to Items</Link>
        </div>
      </section>
    )
  }

  if (!data) {
    return (
      <section className="py-20">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <h1 className="text-2xl font-bold mb-4">Item not found</h1>
          <Link to="/items" className="btn-primary px-6 py-3 rounded-lg font-medium">Back to Items</Link>
        </div>
      </section>
    )
  }

  return (
    <section className="py-20">
      <div className="max-w-3xl mx-auto px-6">
        <div className="card rounded-xl p-8">
          <h1 className="text-3xl font-bold mb-4">{data.title}</h1>
          <p className="text-secondary mb-4">{data.description}</p>
          {data.category && (
            <p className="text-sm text-muted mb-2">Category: {data.category}</p>
          )}
          {data.price && (
            <p className="text-sm text-muted mb-2">Price: ${data.price}</p>
          )}
          {data.ownerEmail && (
            <p className="text-xs text-muted mb-2">Created by: {data.ownerEmail}</p>
          )}
          {data.createdAt && (
            <p className="text-xs text-muted mb-6">
              Created: {data.createdAt.toDate().toLocaleDateString()}
            </p>
          )}
          {data.updatedAt && (
            <p className="text-xs text-muted mb-6">
              Updated: {data.updatedAt.toDate().toLocaleDateString()}
            </p>
          )}

          <div className="flex gap-3 mt-6">
            {canModify && (
              <>
                <Link to={`/items/${id}/edit`} className="btn-primary px-6 py-2 rounded-lg font-medium">Edit</Link>
                <button
                  onClick={handleDelete}
                  className="btn-secondary px-6 py-2 rounded-lg font-medium"
                >
                  Delete
                </button>
              </>
            )}
            <Link to="/items" className="btn-secondary px-6 py-2 rounded-lg font-medium">Back to Items</Link>
          </div>
        </div>
      </div>
    </section>
  )
}
