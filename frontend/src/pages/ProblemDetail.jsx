import { useCallback, useEffect, useRef, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import Editor from '@monaco-editor/react'
import Navbar from '../components/Navbar.jsx'
import { api } from '../api.js'

const STARTER = {
  python: "a, b = map(int, input().split())\nprint(a + b)\n",
  javascript: "const [a, b] = require('fs').readFileSync(0, 'utf8').split(/\\s+/).map(Number);\nconsole.log(a + b);\n",
}

const VERDICT_LABEL = {
  accepted: 'Accepted',
  wrong_answer: 'Wrong Answer',
  time_limit_exceeded: 'Time Limit Exceeded',
  memory_limit_exceeded: 'Memory Limit Exceeded',
  runtime_error: 'Runtime Error',
  compile_error: 'Compile Error',
}

export default function ProblemDetail() {
  const { id } = useParams()
  const [problem, setProblem] = useState(null)
  const [testCases, setTestCases] = useState([])
  const [language, setLanguage] = useState('python')
  const [source, setSource] = useState(STARTER.python)
  const [submitting, setSubmitting] = useState(false)
  const [submission, setSubmission] = useState(null)
  const [results, setResults] = useState(null)
  const [feedback, setFeedback] = useState(null)
  const [error, setError] = useState('')
  const pollRef = useRef(null)
  const feedbackRef = useRef(null)

  useEffect(() => {
    api(`/problems/${id}`).then(setProblem).catch((e) => setError(e.message))
    api(`/problems/${id}/testcases`).then(setTestCases).catch(() => {})
  }, [id])

  const stopPolling = useCallback(() => {
    if (pollRef.current) {
      clearInterval(pollRef.current)
      pollRef.current = null
    }
    if (feedbackRef.current) {
      clearInterval(feedbackRef.current)
      feedbackRef.current = null
    }
  }, [])

  useEffect(() => stopPolling, [stopPolling])

  const pollFeedback = useCallback(
    (submissionId) => {
      feedbackRef.current = setInterval(async () => {
        try {
          const fb = await api(`/submissions/${submissionId}/ai-feedback`)
          setFeedback(fb)
          if (fb.status !== 'pending' && feedbackRef.current) {
            clearInterval(feedbackRef.current)
            feedbackRef.current = null
          }
        } catch {
          if (feedbackRef.current) {
            clearInterval(feedbackRef.current)
            feedbackRef.current = null
          }
        }
      }, 2000)
    },
    [],
  )

  const poll = useCallback(
    (submissionId) => {
      stopPolling()
      pollRef.current = setInterval(async () => {
        try {
          const sub = await api(`/submissions/${submissionId}`)
          if (sub.status === 'graded' || sub.status === 'failed') {
            stopPolling()
            setSubmission(sub)
            const res = await api(`/submissions/${submissionId}/results`)
            setResults(res)
            pollFeedback(submissionId)
          }
        } catch {
          stopPolling()
        }
      }, 1500)
    },
    [stopPolling, pollFeedback],
  )

  const submit = async () => {
    setSubmitting(true)
    setError('')
    setResults(null)
    setSubmission(null)
    setFeedback(null)
    try {
      const sub = await api('/submissions', {
        method: 'POST',
        body: JSON.stringify({ problem_id: Number(id), language, source_code: source }),
      })
      setSubmission(sub)
      poll(sub.id)
    } catch (e) {
      setError(e.message)
    } finally {
      setSubmitting(false)
    }
  }

  const changeLanguage = (lang) => {
    setLanguage(lang)
    setSource(STARTER[lang])
  }

  const pending = submission && !['graded', 'failed'].includes(submission.status)

  return (
    <div>
      <Navbar />
      <div className="page">
        <Link to="/" className="back">
          ← Problems
        </Link>
        {error && <div className="error">{error}</div>}
        {problem && (
          <>
            <h1>
              {problem.title}{' '}
              {problem.difficulty && <span className="badge">{problem.difficulty}</span>}
            </h1>
            <pre className="statement">{problem.statement}</pre>
            {problem.constraints && <p className="muted">Constraints: {problem.constraints}</p>}
            <p>
              <Link to={`/doubts/new?problem_id=${id}`} className="back">
                Ask a doubt about this problem →
              </Link>
            </p>
          </>
        )}

        {testCases.length > 0 && (
          <div className="card">
            <h3>Sample test cases</h3>
            {testCases.map((tc) => (
              <div key={tc.id} className="tc">
                <div>
                  <strong>Input</strong>
                  <pre>{tc.input}</pre>
                </div>
                <div>
                  <strong>Expected output</strong>
                  <pre>{tc.expected_output}</pre>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="editor-row">
          <select value={language} onChange={(e) => changeLanguage(e.target.value)}>
            <option value="python">Python</option>
            <option value="javascript">JavaScript</option>
          </select>
          <button className="btn primary" onClick={submit} disabled={submitting}>
            {submitting ? 'Submitting…' : 'Submit'}
          </button>
        </div>
        <div className="editor">
          <Editor
            height="380px"
            language={language === 'javascript' ? 'javascript' : 'python'}
            theme="codejudge-dark"
            beforeMount={(monaco) => {
              monaco.editor.defineTheme('codejudge-dark', {
                base: 'vs-dark',
                inherit: true,
                rules: [],
                colors: {
                  'editor.background': '#0a0a0a',
                  'editorGutter.background': '#0a0a0a',
                  'editor.lineHighlightBackground': '#ffffff14',
                  'editor.selectionBackground': '#ffffff33',
                },
              })
            }}
            value={source}
            onChange={(v) => setSource(v ?? '')}
            options={{ fontSize: 14, minimap: { enabled: false } }}
          />
        </div>

        {submission && (
          <div className={`card verdict ${submission.verdict}`}>
            <h3>
              {pending ? 'Grading…' : VERDICT_LABEL[submission.verdict] || submission.status}
              {!pending && submission.score !== null && (
                <span className="badge">Score: {submission.score}</span>
              )}
            </h3>
          </div>
        )}

        {results && (
          <div className="card">
            <h3>Test results</h3>
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Verdict</th>
                  <th>Time</th>
                  <th>Input</th>
                  <th>Expected</th>
                  <th>Actual</th>
                </tr>
              </thead>
              <tbody>
                {results.map((r) => (
                  <tr key={r.id}>
                    <td>{r.test_case_id}</td>
                    <td className={r.passed ? 'ok' : 'fail'}>
                      {r.passed ? 'PASS' : VERDICT_LABEL[r.verdict]}
                      {r.input === null ? ' (hidden)' : ''}
                    </td>
                    <td>{r.exec_time_ms} ms</td>
                    <td>
                      <pre>{r.input}</pre>
                    </td>
                    <td>
                      <pre>{r.expected_output}</pre>
                    </td>
                    <td>
                      <pre>{r.actual_output}</pre>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {feedback && (
          <div className="card">
            <h3>
              AI Feedback
              {feedback.status === 'pending' && <span className="badge">generating…</span>}
              {feedback.status === 'failed' && <span className="badge">unavailable</span>}
            </h3>
            {feedback.status === 'pending' && <p className="muted">Analyzing your code…</p>}
            {feedback.status !== 'pending' && (
              <>
                <div className="feedback-section">
                  <h4>Readability</h4>
                  <p>{feedback.readability}</p>
                </div>
                <div className="feedback-section">
                  <h4>Complexity</h4>
                  <p>{feedback.complexity}</p>
                </div>
                <div className="feedback-section">
                  <h4>Best practices</h4>
                  <p>{feedback.best_practices}</p>
                </div>
                <div className="feedback-section">
                  <h4>Optimization</h4>
                  <p>{feedback.optimization}</p>
                </div>
                {feedback.model_version && (
                  <p className="muted">model: {feedback.model_version}</p>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
