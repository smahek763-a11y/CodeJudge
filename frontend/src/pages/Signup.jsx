import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api.js'

export default function Signup() {
  const [form, setForm] = useState({ email: '', password: '', full_name: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const navigate = useNavigate()

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await api('/auth/signup', { method: 'POST', body: JSON.stringify(form) })
      navigate('/login')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="auth-wrap">
      <form className="card auth-card" onSubmit={submit}>
        <h1>Create account</h1>
        <label>Full name</label>
        <input value={form.full_name} onChange={set('full_name')} required />
        <label>Email</label>
        <input value={form.email} onChange={set('email')} type="email" required />
        <label>Password</label>
        <input value={form.password} onChange={set('password')} type="password" minLength={8} required />
        {error && <div className="error">{error}</div>}
        <button disabled={busy} className="btn primary">
          {busy ? 'Creating…' : 'Sign up'}
        </button>
        <p className="muted">
          Already registered? <Link to="/login">Sign in</Link>
        </p>
      </form>
    </div>
  )
}
