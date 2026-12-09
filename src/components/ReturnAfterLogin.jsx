import { useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { takeReturnPath } from '../lib/returnAfterLogin'

// After a Google or Apple sign-in the provider lands the user on the home page.
// If the user started from another page (for example a review in progress), go back there once.
export default function ReturnAfterLogin() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const { pathname } = useLocation()

  useEffect(() => {
    if (!user || pathname !== '/') return
    const path = takeReturnPath()
    if (path) navigate(path, { replace: true })
  }, [user, pathname, navigate])

  return null
}
