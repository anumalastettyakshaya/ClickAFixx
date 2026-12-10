import { useEffect, useState } from 'react'
import AuthFlow from './AuthFlow'
import Dashboard from './Dashboard'
import LandingPage from './LandingPage'
import { getCurrentUserProfile, signOutUser } from './services/authService'

function App() {
  const [user, setUser] = useState(null)
  const [screen, setScreen] = useState('landing')
  const [authMode, setAuthMode] = useState('login')
  const [booting, setBooting] = useState(true)
  const [appError, setAppError] = useState('')

  useEffect(() => {
    let active = true
    getCurrentUserProfile()
      .then((profile) => {
        if (!active) return
        if (profile) {
          setUser(profile)
          setScreen('dashboard')
        }
      })
      .catch((err) => {
        if (active) setAppError(err instanceof Error ? err.message : 'Session check failed.')
      })
      .finally(() => {
        if (active) setBooting(false)
      })

    return () => { active = false }
  }, [])

  const openAuth = (mode) => {
    setAuthMode(mode)
    setAppError('')
    setScreen('auth')
  }

  const handleAuthenticated = (profile) => {
    setUser(profile)
    setAppError('')
    setScreen('dashboard')
  }

  const logout = async () => {
    try {
      await signOutUser()
      setUser(null)
      setAppError('')
      setScreen('landing')
    } catch (err) {
      setAppError(err instanceof Error ? err.message : 'Could not sign out. Please try again.')
    }
  }

  if (booting) {
    return (
      <div className="grid min-h-screen place-items-center bg-[#f7f9fc] text-sm font-bold text-slate-600">
        Loading ClickaFix...
      </div>
    )
  }

  return (
    <>
      {appError && (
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
          onAuthenticated={handleAuthenticated}
        />
      )}
      {screen === 'dashboard' && user && <Dashboard user={user} onLogout={logout} />}
    </>
  )
}

export default App