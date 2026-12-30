import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import {
  forgotPassword,
  getCurrentUser,
  login,
  logout,
  resendVerification,
  resetPassword,
  signup,
  verifyEmail,
} from './authApi'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => getCurrentUser())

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

  const verifyEmailUser = useCallback((token) => {
    const result = verifyEmail(token)
    if (result.ok) setUser(result.user)
    return result
  }, [])

  const logoutUser = useCallback(() => {
    logout()
    setUser(null)
  }, [])

  const resendVerificationUser = useCallback((email) => resendVerification(email), [])

  const forgotPasswordUser = useCallback((email) => forgotPassword(email), [])

  const resetPasswordUser = useCallback(async (values) => {
    const result = await resetPassword(values)
    if (result.ok) setUser(null)
    return result
  }, [])

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      signup: signupUser,
      login: loginUser,
      logout: logoutUser,
      verifyEmail: verifyEmailUser,
      resendVerification: resendVerificationUser,
      forgotPassword: forgotPasswordUser,
      resetPassword: resetPasswordUser,
    }),
    [
      user,
      signupUser,
      loginUser,
      logoutUser,
      verifyEmailUser,
      resendVerificationUser,
      forgotPasswordUser,
      resetPasswordUser,
    ],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within an AuthProvider')
  return context
}