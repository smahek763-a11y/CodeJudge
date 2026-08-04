import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar.jsx'
import { api } from '../api.js'

export default function ProblemList() {
  const [problems, setProblems] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    api('/problems')
      .then(setProblems)
      .catch((e) => setError(e.message))
  }, [])

  return (
    <div>
      <Navbar />
      <div className="page">
        <h1>Problems</h1>
        {error && <div className="error">{error}</div>}
        <div className="card">
          {problems.length === 0 && <p className="muted">No problems yet.</p>}
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Title</th>
                <th>Difficulty</th>
              </tr>
            </thead>
            <tbody>
              {problems.map((p) => (
                <tr key={p.id}>
                  <td>{p.id}</td>
                  <td>
                    <Link to={`/problems/${p.id}`}>{p.title}</Link>
                  </td>
                  <td>{p.difficulty}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
