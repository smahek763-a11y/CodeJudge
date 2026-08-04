import { Navigate } from 'react-router-dom'
import { useAuth } from '../auth.jsx'

export default function RequireRole({ role, children }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="page">Loading…</div>
  if (!user) return <Navigate to="/login" replace />
  if (user.role !== role && user.role !== 'admin') return <Navigate to="/" replace />
  return children
}
