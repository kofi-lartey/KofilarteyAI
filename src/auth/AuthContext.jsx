import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import {
  forgotPassword,
  getCurrentUser,
  login,
  logout,
  resendVerification,
  resetPassword,
  signup,
  validateResetToken,
  verifyEmail,
} from './authApi'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)

  useEffect(() => {
    let active = true
    getCurrentUser()
      .then((currentUser) => {
        if (active) setUser(currentUser)
      })
      .finally(() => {
        if (active) setAuthLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    const onExpired = () => setUser(null)
    window.addEventListener('kl:auth-expired', onExpired)
    return () => window.removeEventListener('kl:auth-expired', onExpired)
  }, [])

  const signupUser = useCallback(async (values) => {
    const result = await signup(values)
    if (result.ok) setUser(null)
    return result
  }, [])

  const loginUser = useCallback(async (values) => {
    const result = await login(values)
    if (result.ok) setUser(result.user)
    return result
  }, [])

  const verifyEmailUser = useCallback(async (token) => {
    const result = await verifyEmail(token)
    if (result.ok) setUser(result.user)
    return result
  }, [])

  const logoutUser = useCallback(async () => {
    await logout()
    setUser(null)
  }, [])

  const resendVerificationUser = useCallback((email) => resendVerification(email), [])

  const forgotPasswordUser = useCallback((email) => forgotPassword(email), [])

  const resetPasswordUser = useCallback(async (values) => {
    const result = await resetPassword(values)
    if (result.ok) setUser(null)
    return result
  }, [])

  const validateResetTokenUser = useCallback((token) => validateResetToken(token), [])

  const refreshUser = useCallback(async () => {
    const currentUser = await getCurrentUser()
    setUser(currentUser)
    return currentUser
  }, [])

  const value = useMemo(
    () => ({
      user,
      authLoading,
      isAuthenticated: Boolean(user),
      signup: signupUser,
      login: loginUser,
      logout: logoutUser,
      verifyEmail: verifyEmailUser,
      resendVerification: resendVerificationUser,
      forgotPassword: forgotPasswordUser,
      resetPassword: resetPasswordUser,
      validateResetToken: validateResetTokenUser,
      refreshUser,
    }),
    [
      user,
      authLoading,
      signupUser,
      loginUser,
      logoutUser,
      verifyEmailUser,
      resendVerificationUser,
      forgotPasswordUser,
      resetPasswordUser,
      validateResetTokenUser,
      refreshUser,
    ],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within an AuthProvider')
  return context
}
