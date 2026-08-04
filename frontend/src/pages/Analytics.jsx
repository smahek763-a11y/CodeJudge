import { useEffect, useState } from 'react'
import Navbar from '../components/Navbar.jsx'
import { api } from '../api.js'

export default function Analytics() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api('/analytics/reviews')
      .then(setData)
      .catch((e) => setError(e.message))
  }, [])

  const stats = data
    ? [
        ['Pending reviews', data.pending_reviews],
        ['Generated answers', data.generated_answers],
        ['Approved answers', data.approved_answers],
        ['Rejected answers', data.rejected_answers],
        ['Total reviewed', data.total_reviewed],
        ['Approval rate', data.total_reviewed ? `${(data.approval_rate * 100).toFixed(1)}%` : '—'],
      ]
    : []

  return (
    <div>
      <Navbar />
      <div className="page">
        <h1>Review analytics</h1>
        {error && <div className="error">{error}</div>}
        {!data && !error && <p className="muted">Loading…</p>}
        {data && (
          <>
            <div className="stat-grid">
              {stats.map(([label, value]) => (
                <div key={label} className="stat card">
                  <div className="stat-value">{value}</div>
                  <div className="muted">{label}</div>
                </div>
              ))}
            </div>

            <div className="card">
              <h3>Reviews by action</h3>
              {Object.keys(data.reviews_by_action).length === 0 && (
                <p className="muted">No review actions recorded yet.</p>
              )}
              <table>
                <thead>
                  <tr>
                    <th>Action</th>
                    <th>Count</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(data.reviews_by_action).map(([action, count]) => (
                    <tr key={action}>
                      <td>{action}</td>
                      <td>{count}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="card">
              <h3>Top reviewers</h3>
              {data.top_reviewers.length === 0 && <p className="muted">No reviewers yet.</p>}
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Reviews</th>
                  </tr>
                </thead>
                <tbody>
                  {data.top_reviewers.map((r, i) => (
                    <tr key={i}>
                      <td>{r.name || 'unknown'}</td>
                      <td>{r.count}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
