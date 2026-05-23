import { useState, useEffect, useRef } from 'react'
import { collection, query, where, onSnapshot, addDoc, getDocs, serverTimestamp } from 'firebase/firestore'
import { db } from '../firebase/config'
import { useAuth } from '../contexts/AuthContext'

export default function ChatPage() {
  const { currentUser } = useAuth()
  const [users, setUsers] = useState([])
  const [activeUser, setActiveUser] = useState(null)
  const [messages, setMessages] = useState([])
  const [messageText, setMessageText] = useState('')
  const [sending, setSending] = useState(false)
  const chatEndRef = useRef(null)

  useEffect(() => {
    async function fetchUsers() {
      try {
        const snapshot = await getDocs(collection(db, 'users'))
        const allUsers = snapshot.docs
          .map(d => ({ id: d.id, ...d.data() }))
          .filter(u => u.uid !== currentUser.uid)
        setUsers(allUsers)
      } catch (err) {
        console.error('Failed to load users:', err)
      }
    }
    if (currentUser) fetchUsers()
  }, [currentUser])

  useEffect(() => {
    if (!activeUser || !currentUser) return
    const roomId = [currentUser.uid, activeUser.uid].sort().join('_')
    const q = query(collection(db, 'messages'), where('roomId', '==', roomId))
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const msgs = snapshot.docs.map(d => ({ id: d.id, ...d.data() }))
      msgs.sort((a, b) => (a.createdAt?.seconds || 0) - (b.createdAt?.seconds || 0))
      setMessages(msgs)
    })
    return () => unsubscribe()
  }, [activeUser, currentUser])

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  async function handleSend(e) {
    e.preventDefault()
    if (!messageText.trim() || !activeUser || sending) return
    setSending(true)
    try {
      const roomId = [currentUser.uid, activeUser.uid].sort().join('_')
      await addDoc(collection(db, 'messages'), {
        roomId,
        senderId: currentUser.uid,
        senderName: currentUser.displayName || currentUser.email?.split('@')[0],
        receiverId: activeUser.uid,
        text: messageText.trim(),
        createdAt: serverTimestamp(),
      })
      setMessageText('')
    } catch (err) {
      alert('Failed to send message.')
    } finally {
      setSending(false)
    }
  }

  function formatTime(ts) {
    if (!ts?.seconds) return ''
    return new Date(ts.seconds * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }

  return (
    <section className="py-10">
      <div className="max-w-6xl mx-auto px-6">
        <h1 className="text-2xl font-bold mb-6">Chat</h1>
        <div className="chat-container card rounded-xl overflow-hidden">
          <div className="chat-sidebar">
            <div className="p-4 font-semibold text-sm" style={{ borderBottom: '1px solid var(--border-color)' }}>Users</div>
            <div className="chat-user-list">
              {users.length === 0 ? (
                <p className="p-4 text-sm text-muted">No other users yet.</p>
              ) : (
                users.map(user => (
                  <button key={user.id} onClick={() => setActiveUser(user)}
                    className={`chat-user-item ${activeUser?.uid === user.uid ? 'chat-user-active' : ''}`}>
                    <div className="chat-avatar">{(user.name || user.email || '?')[0].toUpperCase()}</div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium truncate">{user.name || user.email}</p>
                      <p className="text-xs text-muted truncate">{user.email}</p>
                    </div>
                    <span className={`role-badge ${user.role === 'admin' ? 'role-admin' : 'role-user'}`}>{user.role}</span>
                  </button>
                ))
              )}
            </div>
          </div>
          <div className="chat-main">
            {activeUser ? (
              <>
                <div className="chat-header">
                  <div className="chat-avatar">{(activeUser.name || activeUser.email || '?')[0].toUpperCase()}</div>
                  <div>
                    <p className="font-medium text-sm">{activeUser.name || activeUser.email}</p>
                    <p className="text-xs text-muted">{activeUser.email}</p>
                  </div>
                </div>
                <div className="chat-messages">
                  {messages.length === 0 ? (
                    <div className="flex items-center justify-center h-full">
                      <p className="text-sm text-muted">No messages yet. Say hello!</p>
                    </div>
                  ) : (
                    messages.map(msg => (
                      <div key={msg.id} className={`chat-bubble-wrapper ${msg.senderId === currentUser.uid ? 'chat-bubble-sent' : 'chat-bubble-received'}`}>
                        <div className={`chat-bubble ${msg.senderId === currentUser.uid ? 'bubble-sent' : 'bubble-received'}`}>
                          <p className="text-sm">{msg.text}</p>
                          <span className="chat-time">{formatTime(msg.createdAt)}</span>
                        </div>
                      </div>
                    ))
                  )}
                  <div ref={chatEndRef} />
                </div>
                <form onSubmit={handleSend} className="chat-input-bar">
                  <input type="text" placeholder="Type a message..." value={messageText}
                    onChange={(e) => setMessageText(e.target.value)} className="flex-1 px-4 py-2 rounded-lg" />
                  <button type="submit" disabled={sending || !messageText.trim()}
                    className="btn-primary px-6 py-2 rounded-lg font-medium text-sm">Send</button>
                </form>
              </>
            ) : (
              <div className="flex items-center justify-center h-full">
                <div className="text-center">
                  <p className="text-lg font-medium text-muted mb-2">Select a user to start chatting</p>
                  <p className="text-sm text-muted">Choose someone from the sidebar</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
