import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar.jsx'
import { api } from '../api.js'

export default function Notifications() {
  const [notifs, setNotifs] = useState([])
  const [error, setError] = useState('')

  const load = useCallback(() => {
    api('/notifications')
      .then(setNotifs)
      .catch((e) => setError(e.message))
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const markRead = async (n) => {
    if (n.read) return
    try {
      await api(`/notifications/${n.id}/read`, { method: 'PATCH' })
      load()
    } catch (e) {
      setError(e.message)
    }
  }

  const unread = notifs.filter((n) => !n.read).length

  return (
    <div>
      <Navbar />
      <div className="page">
        <h1>Notifications</h1>
        <p className="muted">
          {unread} unread
        </p>
        {error && <div className="error">{error}</div>}
        {notifs.length === 0 && <p className="muted">No notifications yet.</p>}
        {notifs.map((n) => (
          <div
            key={n.id}
            className={`card notif${n.read ? '' : ' notif-unread'}`}
            onClick={() => markRead(n)}
          >
            <div className="doubt-row">
              {n.related_doubt_id ? (
                <Link to={`/doubts/${n.related_doubt_id}`} className="doubt-title">
                  {n.message}
                </Link>
              ) : (
                <span className="doubt-title">{n.message}</span>
              )}
              {!n.read && <span className="badge">new</span>}
            </div>
            <p className="muted">{new Date(n.created_at).toLocaleString()}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
