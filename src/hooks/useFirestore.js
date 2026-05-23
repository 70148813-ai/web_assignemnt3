import { useState, useEffect } from 'react'
import { collection, doc, getDocs, getDoc } from 'firebase/firestore'
import { db } from '../firebase/config'
import { COLLECTION_NAME } from '../constants'

export function useCollection() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    async function fetchData() {
      try {
        const snapshot = await getDocs(collection(db, COLLECTION_NAME))
        const items = snapshot.docs.map(d => ({ id: d.id, ...d.data() }))
        setData(items)
      } catch (err) {
        setError('Failed to load items. Please try again.')
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  return { data, loading, error }
}

export function useDocument(id) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!id) return
    async function fetchDoc() {
      try {
        const ref = doc(db, COLLECTION_NAME, id)
        const snapshot = await getDoc(ref)
        if (!snapshot.exists()) {
          setError('Document not found.')
        } else {
          setData({ id: snapshot.id, ...snapshot.data() })
        }
      } catch (err) {
        setError('Failed to load item. Please try again.')
      } finally {
        setLoading(false)
      }
    }
    fetchDoc()
  }, [id])

  return { data, loading, error }
}
