import { useEffect, useState } from 'react'
import Navbar from '../components/Navbar.jsx'
import { api } from '../api.js'

export default function Plagiarism() {
  const [problems, setProblems] = useState([])
  const [problemId, setProblemId] = useState('')
  const [threshold, setThreshold] = useState('0.6')
  const [report, setReport] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api('/problems')
      .then(setProblems)
      .catch((e) => setError(e.message))
  }, [])

  const run = async () => {
    if (!problemId) {
      setError('Select a problem first')
      return
    }
    setError('')
    setReport(null)
    try {
      setReport(
        await api(
          `/problems/${problemId}/plagiarism?threshold=${encodeURIComponent(threshold)}`,
        ),
      )
    } catch (e) {
      setError(e.message)
    }
  }

  return (
    <div>
      <Navbar />
      <div className="page">
        <h1>Plagiarism detection</h1>
        {error && <div className="error">{error}</div>}
        <div className="card">
          <div className="row">
            <select value={problemId} onChange={(e) => setProblemId(e.target.value)}>
              <option value="">Select problem…</option>
              {problems.map((p) => (
                <option key={p.id} value={p.id}>
                  #{p.id} — {p.title}
                </option>
              ))}
            </select>
            <input
              type="number"
              step="0.05"
              min="0"
              max="1"
              value={threshold}
              onChange={(e) => setThreshold(e.target.value)}
              title="Similarity threshold (0–1)"
            />
            <button className="btn primary" onClick={run}>
              Scan
            </button>
          </div>
        </div>

        {report && (
          <div className="card">
            <h3>
              {report.problem_title}
              <span className="badge">threshold {report.threshold}</span>
            </h3>
            {report.pairs.length === 0 && <p className="muted">No matching pairs found.</p>}
            {report.pairs.length > 0 && (
              <table>
                <thead>
                  <tr>
                    <th>Similarity</th>
                    <th>Submission A</th>
                    <th>Submission B</th>
                    <th>Verdicts</th>
                  </tr>
                </thead>
                <tbody>
                  {report.pairs.map((p, i) => (
                    <tr key={i}>
                      <td className="fail">{(p.similarity * 100).toFixed(1)}%</td>
                      <td>
                        {p.student_a_name || 'unknown'} (#{p.submission_a_id}, score{' '}
                        {p.score_a ?? '—'})
                      </td>
                      <td>
                        {p.student_b_name || 'unknown'} (#{p.submission_b_id}, score{' '}
                        {p.score_b ?? '—'})
                      </td>
                      <td>
                        {p.verdict_a} / {p.verdict_b}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
