import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar.jsx'
import { api } from '../api.js'

export default function ReviewQueue() {
  const [answers, setAnswers] = useState([])
  const [error, setError] = useState('')
  const [actionId, setActionId] = useState(null)
  const [action, setAction] = useState('')
  const [note, setNote] = useState('')
  const [editedContent, setEditedContent] = useState('')
  const [logs, setLogs] = useState(null)

  const load = useCallback(() => {
    api('/reviews/answers')
      .then(setAnswers)
      .catch((e) => setError(e.message))
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const startAction = (a, kind) => {
    setActionId(a.id)
    setAction(kind)
    setNote('')
    setEditedContent(a.draft_content || '')
  }

  const cancelAction = () => {
    setActionId(null)
    setAction('')
  }

  const submitAction = async () => {
    setError('')
    try {
      if (action === 'approve') {
        await api(`/reviews/${actionId}/approve`, {
          method: 'POST',
          body: JSON.stringify({ note: note || null }),
        })
      } else if (action === 'edit') {
        await api(`/reviews/${actionId}/edit`, {
          method: 'POST',
          body: JSON.stringify({ edited_content: editedContent, note: note || null }),
        })
      } else if (action === 'reject') {
        await api(`/reviews/${actionId}/reject`, {
          method: 'POST',
          body: JSON.stringify({ note }),
        })
      }
      cancelAction()
      load()
    } catch (e) {
      setError(e.message)
    }
  }

  const toggleLogs = async (answerId) => {
    if (logs?.answer_id === answerId) {
      setLogs(null)
      return
    }
    try {
      setLogs({ answer_id: answerId, rows: await api(`/reviews/${answerId}/logs`) })
    } catch (e) {
      setError(e.message)
    }
  }

  const claim = async (answerId) => {
    setError('')
    try {
      await api(`/reviews/${answerId}/claim`, { method: 'POST' })
      load()
    } catch (e) {
      setError(e.message)
    }
  }

  const mine = (a) => a.claimed_by_id === null

  return (
    <div>
      <Navbar />
      <div className="page">
        <h1>Review queue</h1>
        <p className="muted">
          AI drafts awaiting teacher approval before students can see them.
        </p>
        {error && <div className="error">{error}</div>}

        {answers.length === 0 && <p className="muted">Queue is empty — nothing to review.</p>}

        {answers.map((a) => (
          <div key={a.id} className="card">
            <div className="doubt-row">
              <h3 style={{ margin: 0 }}>
                <Link to={`/doubts/${a.doubt_id}`}>{a.doubt_title}</Link>
              </h3>
              <span className={`badge status-${a.status}`}>{a.status}</span>
            </div>
            <p className="muted">
              by {a.student_name || 'unknown student'} · model: {a.model_version || '—'}
              {a.claimed_by_name ? ` · claimed by ${a.claimed_by_name}` : ' · unclaimed'}
            </p>
            {a.moderation_flagged && (
              <div className="error">Moderation flagged: {a.moderation_reason || 'unknown reason'}</div>
            )}
            <pre className="code-block">{a.draft_content || '(empty draft)'}</pre>

            {actionId !== a.id && (
              <div className="row">
                {mine(a) && (
                  <button className="btn" onClick={() => claim(a.id)}>
                    Claim
                  </button>
                )}
                <button className="btn" onClick={() => startAction(a, 'approve')}>
                  Approve
                </button>
                <button className="btn" onClick={() => startAction(a, 'edit')}>
                  Edit & approve
                </button>
                <button className="btn ghost" onClick={() => startAction(a, 'reject')}>
                  Reject
                </button>
                <button className="btn ghost" onClick={() => toggleLogs(a.id)}>
                  {logs?.answer_id === a.id ? 'Hide logs' : 'Logs'}
                </button>
              </div>
            )}

            {logs?.answer_id === a.id && (
              <div className="card inner">
                <h4>Review logs</h4>
                {logs.rows.length === 0 && <p className="muted">No review actions yet.</p>}
                {logs.rows.map((l) => (
                  <div key={l.id} className="log-row">
                    <span className={`badge status-${l.action}`}>{l.action}</span>
                    <span>
                      {l.reviewer_name || 'unknown'} · {new Date(l.created_at).toLocaleString()}
                    </span>
                    {l.note && <p className="muted">{l.note}</p>}
                  </div>
                ))}
              </div>
            )}

            {actionId === a.id && (
              <div className="card inner">
                <h4>
                  {action === 'approve' && 'Approve this answer'}
                  {action === 'edit' && 'Edit content then approve'}
                  {action === 'reject' && 'Reject with reason'}
                </h4>
                {action === 'edit' && (
                  <>
                    <label>Edited content</label>
                    <textarea
                      value={editedContent}
                      onChange={(e) => setEditedContent(e.target.value)}
                      rows={8}
                      className="code-input"
                      minLength={1}
                      maxLength={20000}
                      required
                    />
                  </>
                )}
                <label>Note (optional for approve/edit, required for reject)</label>
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  rows={3}
                  placeholder="Why are you approving/editing/rejecting this?"
                  maxLength={2000}
                />
                <div className="row">
                  <button className="btn primary" onClick={submitAction}>
                    {action === 'approve' && 'Approve'}
                    {action === 'edit' && 'Save & approve'}
                    {action === 'reject' && 'Reject'}
                  </button>
                  <button className="btn ghost" onClick={cancelAction}>
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
