import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { addDoc, collection, serverTimestamp } from 'firebase/firestore'
import { db } from '../firebase/config'
import { COLLECTION_NAME } from '../constants'
import { useAuth } from '../contexts/AuthContext'

export default function CreateItem() {
  const navigate = useNavigate()
  const { currentUser } = useAuth()

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState('')
  const [price, setPrice] = useState('')
  const [formErrors, setFormErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)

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
      await addDoc(collection(db, COLLECTION_NAME), {
        title: title.trim(),
        description: description.trim(),
        category: category.trim(),
        price: price.trim(),
        userId: currentUser.uid,
        ownerEmail: currentUser.email,
        createdAt: serverTimestamp(),
      })
      setTitle('')
      setDescription('')
      setCategory('')
      setPrice('')
      setFormErrors({})
      navigate('/items')
    } catch (err) {
      setSubmitError('Failed to create item. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="py-20">
      <div className="max-w-2xl mx-auto px-6">
        <div className="card rounded-xl p-8">
          <h1 className="text-2xl font-bold mb-1">Create New Item</h1>
          <p className="text-sm mb-6 text-secondary">Fill out the form below to add a new item.</p>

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

            <button
              type="submit"
              disabled={submitting}
              className="btn-primary w-full px-6 py-3 rounded-lg font-medium"
            >
              {submitting ? 'Creating...' : 'Create Item'}
            </button>
          </form>
        </div>
      </div>
    </section>
  )
}
