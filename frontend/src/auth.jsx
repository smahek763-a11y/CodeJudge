import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { api, setToken, getToken } from './api.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  const loadUser = useCallback(async () => {
    if (!getToken()) {
      setUser(null)
      setLoading(false)
      return
    }
    try {
      const me = await api('/auth/me')
      setUser(me)
    } catch {
      setUser(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadUser()
    const onUnauthorized = () => setUser(null)
    window.addEventListener('codejudge:unauthorized', onUnauthorized)
    return () => window.removeEventListener('codejudge:unauthorized', onUnauthorized)
  }, [loadUser])

  const login = async (username, password) => {
    const body = new URLSearchParams({ username, password })
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
    })
    if (!res.ok) {
      let detail = res.statusText
      try {
        detail = (await res.json()).detail
      } catch { /* ignore */ }
      throw new Error(detail)
    }
    const { access_token } = await res.json()
    setToken(access_token)
    const me = await api('/auth/me')
    setUser(me)
    return me
  }

  const logout = () => {
    setToken(null)
    setUser(null)
  }

  const value = { user, loading, login, logout, loadUser }
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  return useContext(AuthContext)
}
