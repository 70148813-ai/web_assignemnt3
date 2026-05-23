import { createContext, useContext, useState, useEffect } from 'react'
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  sendPasswordResetEmail,
  updateProfile,
  deleteUser,
  onAuthStateChanged,
} from 'firebase/auth'
import { doc, setDoc, getDoc, deleteDoc, serverTimestamp } from 'firebase/firestore'
import { auth, db, googleProvider } from '../firebase/config'

const AuthContext = createContext()

export function useAuth() {
  return useContext(AuthContext)
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Sign up with email/password + create Firestore profile
  async function signup(name, email, password, role = 'user') {
    setError(null)
    try {
      const result = await createUserWithEmailAndPassword(auth, email, password)
      await updateProfile(result.user, { displayName: name })

      await setDoc(doc(db, 'users', result.user.uid), {
        uid: result.user.uid,
        name: name || email.split('@')[0],
        email: email,
        role: role,
        createdAt: serverTimestamp(),
      })

      // Update local state with role
      setCurrentUser({
        ...result.user,
        displayName: name,
        role: role,
      })

      return result.user
    } catch (err) {
      setError(err.message)
      throw err
    }
  }

  // Sign in with email/password
  async function login(email, password) {
    setError(null)
    try {
      const result = await signInWithEmailAndPassword(auth, email, password)
      return result.user
    } catch (err) {
      setError(err.message)
      throw err
    }
  }

  // Sign in with Google
  async function loginWithGoogle() {
    setError(null)
    try {
      const result = await signInWithPopup(auth, googleProvider)
      const user = result.user

      // Check if user profile already exists in Firestore
      const userDocRef = doc(db, 'users', user.uid)
      const userDoc = await getDoc(userDocRef)

      if (!userDoc.exists()) {
        await setDoc(userDocRef, {
          uid: user.uid,
          name: user.displayName || user.email.split('@')[0],
          email: user.email,
          role: 'user',
          createdAt: serverTimestamp(),
        })
      }

      // Fetch role from Firestore
      const freshDoc = await getDoc(userDocRef)
      if (freshDoc.exists()) {
        const userData = freshDoc.data()
        setCurrentUser({
          ...user,
          displayName: userData.name || user.displayName,
          role: userData.role || 'user',
          createdAt: userData.createdAt,
        })
      }

      return user
    } catch (err) {
      setError(err.message)
      throw err
    }
  }

  // Send password reset email
  async function resetPassword(email) {
    setError(null)
    try {
      await sendPasswordResetEmail(auth, email)
    } catch (err) {
      setError(err.message)
      throw err
    }
  }

  // Delete account (Firestore doc + Auth account)
  async function deleteAccount() {
    setError(null)
    try {
      const user = auth.currentUser
      if (!user) throw new Error('No user logged in')

      // Delete Firestore profile first
      await deleteDoc(doc(db, 'users', user.uid))
      // Then delete auth account
      await deleteUser(user)
      setCurrentUser(null)
    } catch (err) {
      setError(err.message)
      throw err
    }
  }

  // Sign out
  async function logout() {
    setError(null)
    try {
      await signOut(auth)
      setCurrentUser(null)
    } catch (err) {
      setError(err.message)
      throw err
    }
  }

  // Auth state listener — fetches Firestore profile for role
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        try {
          const userDoc = await getDoc(doc(db, 'users', user.uid))
          if (userDoc.exists()) {
            const userData = userDoc.data()
            setCurrentUser({
              ...user,
              displayName: userData.name || user.displayName,
              role: userData.role || 'user',
              createdAt: userData.createdAt,
            })
          } else {
            setCurrentUser({ ...user, role: 'user' })
          }
        } catch {
          setCurrentUser({ ...user, role: 'user' })
        }
      } else {
        setCurrentUser(null)
      }
      setLoading(false)
    })

    return unsubscribe
  }, [])

  const value = {
    currentUser,
    loading,
    error,
    signup,
    login,
    loginWithGoogle,
    resetPassword,
    deleteAccount,
    logout,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}
