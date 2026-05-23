import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import AdminRoute from './components/AdminRoute.jsx'
import Home from './pages/Home.jsx'
import CreateItem from './pages/CreateItem.jsx'
import AllItems from './pages/AllItems.jsx'
import SingleItem from './pages/SingleItem.jsx'
import EditItem from './pages/EditItem.jsx'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import ChatPage from './pages/ChatPage.jsx'
import AdminDashboard from './pages/AdminDashboard.jsx'
import UserDashboard from './pages/UserDashboard.jsx'
import NotFound from './pages/NotFound.jsx'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        {/* Public routes */}
        <Route index element={<Home />} />
        <Route path="items" element={<AllItems />} />
        <Route path="items/:id" element={<SingleItem />} />
        <Route path="auth/login" element={<Login />} />
        <Route path="auth/register" element={<Register />} />

        {/* Protected routes (authenticated users) */}
        <Route path="create" element={<ProtectedRoute><CreateItem /></ProtectedRoute>} />
        <Route path="items/:id/edit" element={<ProtectedRoute><EditItem /></ProtectedRoute>} />
        <Route path="chat" element={<ProtectedRoute><ChatPage /></ProtectedRoute>} />
        <Route path="dashboard/user" element={<ProtectedRoute><UserDashboard /></ProtectedRoute>} />

        {/* Admin routes */}
        <Route path="dashboard/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
