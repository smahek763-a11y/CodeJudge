import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import Navbar from '../components/Navbar.jsx'
import { api } from '../api.js'

export default function DoubtBoard() {
  const [doubts, setDoubts] = useState([])
  const [q, setQ] = useState('')
  const [error, setError] = useState('')
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()

  const problemId = searchParams.get('problem_id')

  const load = (search) => {
    const params = new URLSearchParams()
    if (search) params.set('q', search)
    if (problemId) params.set('problem_id', problemId)
    const qs = params.toString()
    api(`/doubts${qs ? `?${qs}` : ''}`)
      .then(setDoubts)
      .catch((e) => setError(e.message))
  }

  useEffect(() => {
    load('')
  }, [problemId])

  const submitSearch = (e) => {
    e.preventDefault()
    load(q)
  }

  return (
    <div>
      <Navbar />
      <div className="page">
        <div className="page-head">
          <h1>Doubt board</h1>
          <Link to="/doubts/new" className="btn primary">
            Ask a doubt
          </Link>
        </div>
        {problemId && <p className="muted">Filtered to problem #{problemId}</p>}
        {error && <div className="error">{error}</div>}

        <form onSubmit={submitSearch} className="row">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search doubts…"
          />
          <button className="btn" type="submit">
            Search
          </button>
        </form>

        {doubts.length === 0 && <p className="muted">No doubts yet.</p>}
        {doubts.map((d) => (
          <div key={d.id} className="card doubt-card" onClick={() => navigate(`/doubts/${d.id}`)}>
            <div className="doubt-row">
              <Link to={`/doubts/${d.id}`} className="doubt-title">
                {d.title}
              </Link>
              <span className={`badge status-${d.status}`}>{d.status}</span>
            </div>
            <p className="muted">
              by {d.student_name || `student #${d.student_id}`}
              {d.related_problem_id ? ` · problem #${d.related_problem_id}` : ''} ·{' '}
              {new Date(d.created_at).toLocaleString()}
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}
