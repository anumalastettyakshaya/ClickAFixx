import { useState } from 'react'
import AuthFlow, { RoleSelection } from './AuthFlow'
import Dashboard from './Dashboard'
import LandingPage from './LandingPage'

const SESSION_STORAGE_KEY = 'clickafix_user'

function readSavedSession() {
  try {
    const stored = localStorage.getItem(SESSION_STORAGE_KEY)
    if (!stored) return { user: null, error: '' }

    const user = JSON.parse(stored)
    if (!user || !user.email || !['citizen', 'official'].includes(user.role)) {
      return { user: null, error: 'The saved ClickaFix session is invalid. Please log in again.' }
    }
    return { user, error: '' }
  } catch {
    return { user: null, error: 'The saved ClickaFix session could not be read. Please log in again.' }
  }
}

function App() {
  const [initialSession] = useState(readSavedSession)
  const [user, setUser] = useState(initialSession.user)
  const [screen, setScreen] = useState(initialSession.user ? 'dashboard' : 'landing')
  const [authMode, setAuthMode] = useState('login')
  const [profile, setProfile] = useState(null)
  const [appError, setAppError] = useState(initialSession.error)

  const openAuth = (mode) => {
    setAuthMode(mode)
    setAppError('')
    setScreen('auth')
  }

  const continueToRoles = (details) => {
    setProfile(details)
    setAppError('')
    setScreen('roles')
  }

  const chooseRole = (role) => {
    const nextUser = { ...profile, role }
    try {
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(nextUser))
    } catch {
      setAppError('Your demo session could not be saved in this browser. Check local storage settings and try again.')
      return
    }
    setUser(nextUser)
    setAppError('')
    setScreen('dashboard')
  }

  const logout = () => {
    try {
      localStorage.removeItem(SESSION_STORAGE_KEY)
    } catch {
      setAppError('Could not clear the saved demo session. Check local storage settings and try again.')
      return
    }
    setUser(null)
    setProfile(null)
    setAppError('')
    setScreen('landing')
  }

  return (
    <>
      {appError && screen !== 'roles' && (
        <p role="alert" className="fixed inset-x-4 top-4 z-50 mx-auto max-w-2xl rounded-xl bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-800 shadow-lg">
          {appError}
        </p>
      )}
      {screen === 'landing' && <LandingPage onAuth={openAuth} />}
      {screen === 'auth' && (
        <AuthFlow
          mode={authMode}
          onModeChange={setAuthMode}
          onBack={() => setScreen('landing')}
          onContinue={continueToRoles}
        />
      )}
      {screen === 'roles' && profile && (
        <RoleSelection
          profile={profile}
          onBack={() => setScreen('auth')}
          onSelect={chooseRole}
          error={appError}
        />
      )}
      {screen === 'dashboard' && user && <Dashboard user={user} onLogout={logout} />}
    </>
  )
}

export default App
