import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import Navbar from '../components/Navbar.jsx'
import { api } from '../api.js'

export default function AskDoubt() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const prefill = searchParams.get('problem_id')

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [codeSnippet, setCodeSnippet] = useState('')
  const [relatedProblemId, setRelatedProblemId] = useState(prefill || '')
  const [problems, setProblems] = useState([])
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    api('/problems')
      .then(setProblems)
      .catch(() => {})
  }, [])

  const submit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setError('')
    try {
      const doubt = await api('/doubts', {
        method: 'POST',
        body: JSON.stringify({
          title,
          description,
          code_snippet: codeSnippet || null,
          related_problem_id: relatedProblemId ? Number(relatedProblemId) : null,
        }),
      })
      navigate(`/doubts/${doubt.id}`)
    } catch (err) {
      setError(err.message)
      setSubmitting(false)
    }
  }

  return (
    <div>
      <Navbar />
      <div className="page">
        <Link to="/doubts" className="back">
          ← Doubt board
        </Link>
        <h1>Ask a doubt</h1>
        {error && <div className="error">{error}</div>}
        <form onSubmit={submit}>
          <div className="card">
            <label>Title</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Short summary of your doubt"
              minLength={3}
              maxLength={255}
              required
            />
            <label>Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Explain what you are stuck on…"
              minLength={1}
              maxLength={5000}
              required
              rows={6}
            />
            <label>Code snippet (optional)</label>
            <textarea
              value={codeSnippet}
              onChange={(e) => setCodeSnippet(e.target.value)}
              placeholder="Paste the code you are having trouble with"
              maxLength={20000}
              rows={8}
              className="code-input"
            />
            <label>Related problem (optional)</label>
            <select
              value={relatedProblemId}
              onChange={(e) => setRelatedProblemId(e.target.value)}
            >
              <option value="">None</option>
              {problems.map((p) => (
                <option key={p.id} value={p.id}>
                  #{p.id} — {p.title}
                </option>
              ))}
            </select>
            <p className="muted form-note">
              Our AI drafts an answer which a teacher reviews before it is published to you.
            </p>
            <button className="btn primary" type="submit" disabled={submitting}>
              {submitting ? 'Posting…' : 'Post doubt'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
