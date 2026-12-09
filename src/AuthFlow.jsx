import { useState } from 'react'
import { ArrowLeft, ArrowRight, Building2, ShieldCheck, UserRound } from 'lucide-react'

function AuthFlow({ mode, onModeChange, onBack, onContinue }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')

  const handleSubmit = (event) => {
    event.preventDefault()
    const normalizedEmail = email.trim().toLowerCase()
    onContinue({
      name: name.trim() || normalizedEmail.split('@')[0],
      email: normalizedEmail,
    })
  }

  return (
    <main className="min-h-screen bg-[#f7f9fc] px-5 py-10 text-ink sm:py-16">
      <div className="mx-auto max-w-5xl">
        <button type="button" onClick={onBack} className="inline-flex items-center gap-2 text-sm font-bold text-slate-600 transition hover:text-brand">
          <ArrowLeft size={17} /> Back to ClickaFix
        </button>
        <div className="mt-8 grid overflow-hidden rounded-[2rem] bg-white shadow-soft md:grid-cols-[.9fr_1.1fr]">
          <div className="flex flex-col justify-between bg-[#12213d] p-8 text-white sm:p-10">
            <a href="/" className="text-xl font-extrabold tracking-tight">Clicka<span className="text-blue-300">Fix</span></a>
            <div className="my-12">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white/10 text-blue-200"><ShieldCheck size={24} /></span>
              <h1 className="mt-6 text-3xl font-black leading-tight">A better city starts with your voice.</h1>
              <p className="mt-4 leading-7 text-slate-300">Continue to choose your role and access the right ClickaFix experience.</p>
            </div>
            <p className="text-xs leading-5 text-slate-400">Prototype access only. Authentication is not connected to a backend.</p>
          </div>

          <div className="p-6 sm:p-10">
            <div className="flex gap-2 rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => onModeChange('login')}
                className={`flex-1 rounded-lg px-4 py-2.5 text-sm font-bold transition ${mode === 'login' ? 'bg-white text-brand shadow-sm' : 'text-slate-500 hover:text-ink'}`}
              >
                Log in
              </button>
              <button
                type="button"
                onClick={() => onModeChange('signup')}
                className={`flex-1 rounded-lg px-4 py-2.5 text-sm font-bold transition ${mode === 'signup' ? 'bg-white text-brand shadow-sm' : 'text-slate-500 hover:text-ink'}`}
              >
                Sign up
              </button>
            </div>

            <h2 className="mt-8 text-2xl font-black">{mode === 'signup' ? 'Create your account' : 'Welcome back'}</h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              {mode === 'signup' ? 'Enter your details to get started.' : 'Enter your details to continue to ClickaFix.'}
            </p>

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
                    className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-brand focus:ring-4 focus:ring-blue-100"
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
                  className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-brand focus:ring-4 focus:ring-blue-100"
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
                  className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-brand focus:ring-4 focus:ring-blue-100"
                  placeholder="Enter your password"
                />
              </div>
              <p className="rounded-xl bg-blue-50 px-4 py-3 text-xs leading-5 text-blue-800">
                Demo flow: your password is not saved or verified. Use any password to continue.
              </p>
              <button type="submit" className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-blue-200 transition hover:bg-blue-700">
                Continue <ArrowRight size={17} />
              </button>
            </form>
          </div>
        </div>
      </div>
    </main>
  )
}

export function RoleSelection({ profile, onBack, onSelect, error }) {
  const roles = [
    {
      id: 'citizen',
      title: 'Citizen',
      description: 'Report local issues and follow their progress in your community.',
      icon: UserRound,
    },
    {
      id: 'official',
      title: 'Government Department Official',
      description: 'Review incoming complaints and update their resolution status.',
      icon: Building2,
    },
  ]

  return (
    <main className="min-h-screen bg-[#f7f9fc] px-5 py-10 text-ink sm:py-16">
      <div className="mx-auto max-w-4xl">
        <button type="button" onClick={onBack} className="inline-flex items-center gap-2 text-sm font-bold text-slate-600 transition hover:text-brand">
          <ArrowLeft size={17} /> Back
        </button>
        <div className="mt-10 text-center">
          <p className="text-xs font-extrabold uppercase tracking-[.18em] text-brand">Welcome, {profile.name}</p>
          <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">How will you use ClickaFix?</h1>
          <p className="mx-auto mt-3 max-w-xl leading-7 text-slate-500">Choose your role to open the right workspace. This demo choice can be changed by logging out.</p>
        </div>
        {error && <p role="alert" className="mx-auto mt-6 max-w-2xl rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-800">{error}</p>}
        <div className="mt-9 grid gap-4 md:grid-cols-2">
          {roles.map(({ id, title, description, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => onSelect(id)}
              className="group rounded-3xl border border-slate-200 bg-white p-7 text-left shadow-sm transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-soft sm:p-9"
            >
              <span className="grid h-14 w-14 place-items-center rounded-2xl bg-blue-50 text-brand transition group-hover:bg-brand group-hover:text-white"><Icon size={25} /></span>
              <h2 className="mt-6 text-xl font-black">{title}</h2>
              <p className="mt-3 leading-7 text-slate-500">{description}</p>
              <span className="mt-6 inline-flex items-center gap-2 text-sm font-extrabold text-brand">Continue as {id === 'official' ? 'an official' : 'a citizen'} <ArrowRight size={16} /></span>
            </button>
          ))}
        </div>
        <p className="mt-8 text-center text-xs text-slate-400">Signed in as {profile.email}</p>
      </div>
    </main>
  )
}

export default AuthFlow
