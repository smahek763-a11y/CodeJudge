import { Link } from 'react-router-dom'
import { useAuth } from '../auth.jsx'

export default function Navbar() {
  const { user, logout } = useAuth()
  return (
    <nav className="navbar">
      <Link to="/" className="brand">
        KGMP Judge
      </Link>
      <div className="nav-links">
        <Link to="/">Problems</Link>
        <Link to="/submissions">My Submissions</Link>
        <Link to="/doubts">Doubts</Link>
        <Link to="/notifications">Notifications</Link>
        {user?.role === 'teacher' && (
          <>
            <Link to="/reviews">Review queue</Link>
            <Link to="/plagiarism">Plagiarism</Link>
            <Link to="/analytics">Analytics</Link>
          </>
        )}
        {user?.role === 'teacher' && <span className="badge">teacher</span>}
        <button className="btn ghost" onClick={logout}>
          Sign out
        </button>
      </div>
    </nav>
  )
}
