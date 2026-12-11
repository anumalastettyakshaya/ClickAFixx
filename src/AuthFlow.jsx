import { useState } from 'react'
import { ArrowLeft, ArrowRight, ShieldCheck } from 'lucide-react'
import { UtilityBar } from './components/Portal'
import { signInUser, signUpCitizen } from './services/authService'

function AuthFlow({ mode, onModeChange, onBack, onAuthenticated }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setInfo('')
    setLoading(true)

    try {
      if (mode === 'signup') {
        const result = await signUpCitizen({ name, email, password })
        if (result.needsEmailConfirmation) {
          setInfo('Account created! Please check your email to confirm, then log in.')
        } else if (result.user) {
          onAuthenticated(result.user)
        }
      } else {
        const profile = await signInUser({ email, password })
        onAuthenticated(profile)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
    <UtilityBar />
    <main id="main" className="min-h-screen bg-slate-50 px-5 py-10 text-ink sm:py-16">
      <div className="mx-auto max-w-5xl">
        <button type="button" onClick={onBack} className="inline-flex items-center gap-2 text-sm font-bold text-slate-600 transition hover:text-brand">
          <ArrowLeft size={17} /> Back to ClickAFix
        </button>
        <div className="mt-8 grid overflow-hidden rounded-[2rem] bg-white shadow-soft md:grid-cols-[.9fr_1.1fr]">
          <div className="flex flex-col justify-between bg-navy p-8 text-white sm:p-10">
            <a href="/" className="flex items-center gap-3 text-xl font-bold"><img src="/portal/emblem.png" alt="" className="h-14 w-14 rounded-full bg-white" />ClickAFix</a>
            <div className="my-12">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white/10 text-white"><ShieldCheck size={24} /></span>
              <h1 className="mt-6 text-3xl font-bold leading-tight">Citizen and department login</h1>
              <p className="mt-4 leading-7 text-slate-300">Sign in to report civic issues, track resolution updates, or manage assigned department complaints.</p>
            </div>
            <p className="text-xs leading-5 text-slate-400">Public signups create citizen accounts. Department official accounts are provisioned by administrators.</p>
          </div>

          <div className="p-6 sm:p-10">
            <div className="flex gap-2 rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => { onModeChange('login'); setError(''); setInfo('') }}
                className={`flex-1 rounded-lg px-4 py-2.5 text-sm font-bold transition ${mode === 'login' ? 'bg-white text-brand shadow-sm' : 'text-slate-500 hover:text-ink'}`}
              >
                Log in
              </button>
              <button
                type="button"
                onClick={() => { onModeChange('signup'); setError(''); setInfo('') }}
                className={`flex-1 rounded-lg px-4 py-2.5 text-sm font-bold transition ${mode === 'signup' ? 'bg-white text-brand shadow-sm' : 'text-slate-500 hover:text-ink'}`}
              >
                Sign up
              </button>
            </div>

            <h2 className="mt-8 text-2xl font-bold">{mode === 'signup' ? 'Create your citizen account' : 'Welcome back'}</h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              {mode === 'signup' ? 'Enter your details to register as a citizen.' : 'Sign in with your citizen or official credentials.'}
            </p>

            {error && (
              <p role="alert" className="mt-5 rounded-xl bg-rose-50 px-4 py-3 text-xs font-semibold leading-5 text-rose-800">
                {error}
              </p>
            )}
            {info && (
              <p role="status" className="mt-5 rounded-xl bg-emerald-50 px-4 py-3 text-xs font-semibold leading-5 text-emerald-800">
                {info}
              </p>
            )}

            <form onSubmit={handleSubmit} className="mt-7 space-y-5">
              {mode === 'signup' && (
                <div>
                  <label htmlFor="auth-name" className="text-sm font-bold">Full name</label>
                  <input
                    id="auth-name"
                    autoComplete="name"
                    required
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-brand focus:ring-4 focus:ring-brand-light"
                    placeholder="Your name"
                  />
                </div>
              )}
              <div>
                <label htmlFor="auth-email" className="text-sm font-bold">Email address</label>
                <input
                  id="auth-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-brand focus:ring-4 focus:ring-brand-light"
                  placeholder="you@example.com"
                />
              </div>
              <div>
                <label htmlFor="auth-password" className="text-sm font-bold">Password</label>
                <input
                  id="auth-password"
                  type="password"
                  autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                  required
                  minLength={6}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-brand focus:ring-4 focus:ring-brand-light"
                  placeholder="Minimum 6 characters"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3.5 text-sm font-bold text-white shadow-lg  transition hover:bg-brand-dark disabled:cursor-wait disabled:opacity-60"
              >
                {loading ? 'Please wait...' : mode === 'signup' ? 'Create Account' : 'Log In'} <ArrowRight size={17} />
              </button>
            </form>
          </div>
        </div>
      </div>
    </main>
    </>
  )
}

export default AuthFlow