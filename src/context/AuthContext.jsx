import { createContext, useContext, useEffect, useState } from 'react'
import {
  getCurrentUser,
  loginUser,
  registerUser,
} from '../features/auth/authService.js'
import {
  AUTH_TOKEN_KEY,
  AUTH_UNAUTHORIZED_EVENT,
} from '../lib/apiClient.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    function handleUnauthorized() {
      setUser(null)
    }

    window.addEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized)
    return () => {
      window.removeEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized)
    }
  }, [])

  useEffect(() => {
    let isMounted = true

    async function restoreSession() {
      try {
        const token = sessionStorage.getItem(AUTH_TOKEN_KEY)

        if (token) {
          const currentUser = await getCurrentUser()
          if (isMounted) {
            setUser(currentUser)
          }
        }
      } catch (error) {
        sessionStorage.removeItem(AUTH_TOKEN_KEY)
        if (isMounted) {
          setUser(null)
        }
        console.error('Unable to restore authentication session.', error)
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    restoreSession()

    return () => {
      isMounted = false
    }
  }, [])

  async function login(email, password) {
    await loginUser(email, password)

    try {
      const currentUser = await getCurrentUser()
      setUser(currentUser)
      return currentUser
    } catch (error) {
      sessionStorage.removeItem(AUTH_TOKEN_KEY)
      setUser(null)
      throw error
    }
  }

  function register(data) {
    return registerUser(data)
  }

  function logout() {
    sessionStorage.removeItem(AUTH_TOKEN_KEY)
    setUser(null)
  }

  function updateUser(updatedUser) {
    setUser((currentUser) => ({
      ...currentUser,
      ...updatedUser,
    }))
  }

  const value = {
    user,
    loading,
    isAuthenticated: Boolean(user),
    isAdmin: user?.role === 'admin',
    login,
    register,
    logout,
    updateUser,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// The Vite refresh rule only allows component exports from this module.
// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider.')
  }

  return context
}
