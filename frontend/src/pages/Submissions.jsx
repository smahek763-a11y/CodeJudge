import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar.jsx'
import { api } from '../api.js'

const VERDICT_LABEL = {
  accepted: 'Accepted',
  wrong_answer: 'Wrong Answer',
  time_limit_exceeded: 'Time Limit Exceeded',
  memory_limit_exceeded: 'Memory Limit Exceeded',
  runtime_error: 'Runtime Error',
  compile_error: 'Compile Error',
}

export default function Submissions() {
  const [subs, setSubs] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    api('/submissions')
      .then(setSubs)
      .catch((e) => setError(e.message))
  }, [])

  const refresh = () => {
    api('/submissions')
      .then(setSubs)
      .catch((e) => setError(e.message))
  }

  return (
    <div>
      <Navbar />
      <div className="page">
        <h1>Submission history</h1>
        <button className="btn" onClick={refresh}>
          Refresh
        </button>
        {error && <div className="error">{error}</div>}
        <div className="card">
          {subs.length === 0 && <p className="muted">No submissions yet.</p>}
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Problem</th>
                <th>Language</th>
                <th>Status</th>
                <th>Verdict</th>
                <th>Score</th>
                <th>Submitted</th>
              </tr>
            </thead>
            <tbody>
              {subs.map((s) => (
                <tr key={s.id}>
                  <td>{s.id}</td>
                  <td>
                    <Link to={`/problems/${s.problem_id}`}>Problem {s.problem_id}</Link>
                  </td>
                  <td>{s.language}</td>
                  <td>{s.status}</td>
                  <td className={s.verdict === 'accepted' ? 'ok' : 'fail'}>
                    {s.status === 'graded' ? VERDICT_LABEL[s.verdict] : '…'}
                  </td>
                  <td>{s.score !== null ? s.score : '—'}</td>
                  <td>{new Date(s.submitted_at).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
