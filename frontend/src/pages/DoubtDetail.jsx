import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Navbar from '../components/Navbar.jsx'
import { api } from '../api.js'
import { useAuth } from '../auth.jsx'

const ANSWER_STATUS = {
  pending_review: 'Awaiting teacher review',
  approved: 'Approved',
  rejected: 'Rejected',
}

export default function DoubtDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()

  const [doubt, setDoubt] = useState(null)
  const [answer, setAnswer] = useState(null)
  const [similar, setSimilar] = useState([])
  const [error, setError] = useState('')
  const [deleting, setDeleting] = useState(false)
  const [statusError, setStatusError] = useState('')
  const pollRef = useRef(null)

  const loadAnswer = useCallback(async () => {
    try {
      const a = await api(`/doubts/${id}/answer`)
      setAnswer(a)
      return a
    } catch {
      return null
    }
  }, [id])

  const loadDoubt = useCallback(() => {
    api(`/doubts/${id}`)
      .then(setDoubt)
      .catch((e) => setError(e.message))
  }, [id])

  useEffect(() => {
    loadDoubt()
    api(`/doubts/similar?doubt_id=${id}`)
      .then(setSimilar)
      .catch(() => setSimilar([]))

    let first = true
    pollRef.current = setInterval(async () => {
      const a = await loadAnswer()
      if (first) {
        first = false
        if (!a || a.status !== 'pending_review') {
          clearInterval(pollRef.current)
          pollRef.current = null
        }
      } else if (!a || a.status !== 'pending_review') {
        clearInterval(pollRef.current)
        pollRef.current = null
      }
    }, 3000)

    return () => {
      if (pollRef.current) {
        clearInterval(pollRef.current)
        pollRef.current = null
      }
    }
  }, [loadAnswer, loadDoubt, id])

  const canManage = doubt && (user?.role === 'teacher' || user?.role === 'admin' || doubt.student_id === user?.id)
  const canSeeDraft = user?.role === 'teacher' || user?.role === 'admin'
  const showAnswerContent =
    answer && (answer.status === 'approved' || canSeeDraft) && answer.draft_content

  const setStatus = async (status) => {
    setStatusError('')
    try {
      const updated = await api(`/doubts/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      })
      setDoubt(updated)
    } catch (e) {
      setStatusError(e.message)
    }
  }

  const del = async () => {
    if (!window.confirm('Delete this doubt?')) return
    setDeleting(true)
    setError('')
    try {
      await api(`/doubts/${id}`, { method: 'DELETE' })
      navigate('/doubts')
    } catch (e) {
      setError(e.message)
      setDeleting(false)
    }
  }

  return (
    <div>
      <Navbar />
      <div className="page">
        <Link to="/doubts" className="back">
          ← Doubt board
        </Link>
        {error && <div className="error">{error}</div>}

        {doubt && (
          <>
            <h1>
              {doubt.title} <span className={`badge status-${doubt.status}`}>{doubt.status}</span>
            </h1>
            <p className="muted">
              by {doubt.student_name || `student #${doubt.student_id}`}
              {doubt.related_problem_id && (
                <>
                  {' '}
                  ·{' '}
                  <Link to={`/problems/${doubt.related_problem_id}`}>
                    problem #{doubt.related_problem_id}
                  </Link>
                </>
              )}{' '}
              · {new Date(doubt.created_at).toLocaleString()}
            </p>

            <div className="card">
              <h3>Description</h3>
              <p className="prewrap">{doubt.description}</p>
            </div>

            {doubt.code_snippet && (
              <div className="card">
                <h3>Code</h3>
                <pre className="code-block">{doubt.code_snippet}</pre>
              </div>
            )}

            {canManage && (
              <div className="card">
                <h3>Manage</h3>
                {statusError && <div className="error">{statusError}</div>}
                <div className="row">
                  <select
                    value={doubt.status}
                    onChange={(e) => setStatus(e.target.value)}
                  >
                    <option value="open">open</option>
                    <option value="answered">answered</option>
                    <option value="resolved">resolved</option>
                  </select>
                  <button className="btn ghost" onClick={del} disabled={deleting}>
                    {deleting ? 'Deleting…' : 'Delete doubt'}
                  </button>
                </div>
              </div>
            )}

            <div className="card">
              <h3>
                AI answer
                {answer && <span className="badge">{ANSWER_STATUS[answer.status] || answer.status}</span>}
              </h3>
              {!answer && <p className="muted">Answer not generated yet.</p>}
              {answer && answer.status === 'pending_review' && (
                <p className="muted">
                  A teacher is reviewing the AI draft. It will appear here once approved.
                </p>
              )}
              {answer && answer.status === 'rejected' && !canSeeDraft && (
                <p className="muted">The draft did not pass teacher review.</p>
              )}
              {answer && answer.moderation_flagged && canSeeDraft && (
                <div className="error">Moderation flagged: {answer.moderation_reason || 'unknown reason'}</div>
              )}
              {showAnswerContent && (
                <>
                  <p className="prewrap">{answer.draft_content}</p>
                  {answer.model_version && (
                    <p className="muted">model: {answer.model_version}</p>
                  )}
                </>
              )}
            </div>

            {similar.length > 0 && (
              <div className="card">
                <h3>Similar doubts</h3>
                {similar.map((s) => (
                  <div key={s.id} className="similar-row">
                    <Link to={`/doubts/${s.id}`}>{s.title}</Link>
                    <span className="muted">{Math.round(s.similarity * 100)}% similar</span>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
