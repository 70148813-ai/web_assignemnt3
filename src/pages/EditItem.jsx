import { useState, useEffect, useRef } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import { updateDoc, doc, serverTimestamp } from 'firebase/firestore'
import { db } from '../firebase/config'
import { COLLECTION_NAME } from '../constants'
import { useDocument } from '../hooks/useFirestore'
import { useAuth } from '../contexts/AuthContext'

export default function EditItem() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { currentUser } = useAuth()
  const { data, loading, error } = useDocument(id)
  const dataLoaded = useRef(false)

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState('')
  const [price, setPrice] = useState('')
  const [formErrors, setFormErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)
  const [authError, setAuthError] = useState(null)

  useEffect(() => {
    if (data && !dataLoaded.current) {
      // Check authorization
      const isOwner = data.userId === currentUser?.uid
      const isAdmin = currentUser?.role === 'admin'
      if (!isOwner && !isAdmin) {
        setAuthError('Unauthorized. You do not have permission to edit this record.')
        return
      }

      setTitle(data.title || '')
      setDescription(data.description || '')
      setCategory(data.category || '')
      setPrice(data.price || '')
      dataLoaded.current = true
    }
  }, [data, currentUser])

  function validate() {
    const errors = {}
    if (!title.trim()) {
      errors.title = 'Title is required.'
    }
    if (!description.trim()) {
      errors.description = 'Description is required.'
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
      await updateDoc(doc(db, COLLECTION_NAME, id), {
        title: title.trim(),
        description: description.trim(),
        category: category.trim(),
        price: price.trim(),
        updatedAt: serverTimestamp(),
      })
      navigate(`/items/${id}`)
    } catch (err) {
      setSubmitError('Failed to update item. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <section className="py-20">
        <div className="max-w-2xl mx-auto px-6 text-center">
          <div className="loading-spinner"></div>
          <p className="mt-4 text-secondary">Loading item...</p>
        </div>
      </section>
    )
  }

  if (error || authError) {
    return (
      <section className="py-20">
        <div className="max-w-2xl mx-auto px-6 text-center">
          <p className="error-text text-lg mb-4">{error || authError}</p>
          <Link to="/items" className="btn-primary px-6 py-3 rounded-lg font-medium">Back to Items</Link>
        </div>
      </section>
    )
  }

  return (
    <section className="py-20">
      <div className="max-w-2xl mx-auto px-6">
        <div className="card rounded-xl p-8">
          <h1 className="text-2xl font-bold mb-1">Edit Item</h1>
          <p className="text-sm mb-6 text-secondary">Update the item details below.</p>

          {submitError && (
            <div className="mb-4 p-3 rounded-lg text-sm" style={{ backgroundColor: '#fef2f2', color: '#ef4444', border: '1px solid #fecaca' }}>
              {submitError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="title" className="block mb-1 text-sm font-medium text-secondary">Title</label>
              <input
                type="text"
                id="title"
                placeholder="Enter title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-4 py-2 rounded-lg"
              />
              {formErrors.title && <p className="error-text mt-1">{formErrors.title}</p>}
            </div>

            <div>
              <label htmlFor="description" className="block mb-1 text-sm font-medium text-secondary">Description</label>
              <textarea
                id="description"
                rows="5"
                placeholder="Enter description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-4 py-2 rounded-lg"
              />
              {formErrors.description && <p className="error-text mt-1">{formErrors.description}</p>}
            </div>

            <div>
              <label htmlFor="category" className="block mb-1 text-sm font-medium text-secondary">Category</label>
              <input
                type="text"
                id="category"
                placeholder="Enter category (optional)"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-4 py-2 rounded-lg"
              />
            </div>

            <div>
              <label htmlFor="price" className="block mb-1 text-sm font-medium text-secondary">Price</label>
              <input
                type="text"
                id="price"
                placeholder="Enter price (optional)"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full px-4 py-2 rounded-lg"
              />
            </div>

            <div className="flex gap-3">
              <button
                type="submit"
                disabled={submitting}
                className="btn-primary flex-1 px-6 py-3 rounded-lg font-medium"
              >
                {submitting ? 'Updating...' : 'Update Item'}
              </button>
              <Link to={`/items/${id}`} className="btn-secondary px-6 py-3 rounded-lg font-medium text-center">Cancel</Link>
            </div>
          </form>
        </div>
      </div>
    </section>
  )
}
