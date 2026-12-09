import { useState } from 'react'
import {
  ArrowRight, ArrowUpRight, Camera, Check, Droplets, MapPin, Menu,
  ShieldCheck, Sparkles, Trash2, TrafficCone, Zap, X, Clock3, Users, Building2
} from 'lucide-react'

const categories = [
  { name: 'Garbage & waste', detail: 'Overflowing bins, litter and illegal dumping', icon: Trash2, tint: 'bg-emerald-50 text-emerald-700' },
  { name: 'Roads & infrastructure', detail: 'Potholes, broken footpaths and streetlights', icon: TrafficCone, tint: 'bg-orange-50 text-orange-700' },
  { name: 'Water & drainage', detail: 'Leaks, blocked drains and waterlogging', icon: Droplets, tint: 'bg-sky-50 text-sky-700' },
  { name: 'Electricity', detail: 'Power faults and exposed wires', icon: Zap, tint: 'bg-amber-50 text-amber-700' },
]

const steps = [
  { n: '01', title: 'Capture the issue', text: 'Take a photo, add a short description and confirm the location.', icon: Camera },
  { n: '02', title: 'AI understands it', text: 'Image analysis suggests the issue category and urgency.', icon: Sparkles },
  { n: '03', title: 'Sent to the right team', text: 'The report is routed to the responsible civic department.', icon: Building2 },
  { n: '04', title: 'Track the fix', text: 'Follow progress and view an after-photo when the issue is resolved.', icon: Check },
]

function LandingPage({ onAuth }) {
  const [mobileOpen, setMobileOpen] = useState(false)

  const navItems = [
    ['How it works', '#how-it-works'],
    ['Issue categories', '#categories'],
    ['For departments', '#departments'],
  ]

  return (
    <div className="min-h-screen overflow-hidden bg-[#f7f9fc] text-ink">
      <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
          <a href="#" className="flex items-center gap-2.5" aria-label="ClickaFix home">
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-brand text-white shadow-lg shadow-blue-200">
              <span className="text-xl font-black">C</span>
            </span>
            <span className="text-xl font-extrabold tracking-tight">Clicka<span className="text-brand">Fix</span></span>
          </a>

          <nav className="hidden items-center gap-8 md:flex">
            {navItems.map(([label, href]) => (
              <a key={label} href={href} className="text-sm font-semibold text-slate-600 transition hover:text-brand">{label}</a>
            ))}
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            <button type="button" onClick={() => onAuth('login')} className="rounded-xl px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-100">Log in</button>
            <button type="button" onClick={() => onAuth('signup')} className="inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-bold text-white shadow-lg shadow-blue-200 transition hover:-translate-y-0.5 hover:bg-blue-700">
              Sign up <ArrowUpRight size={16} />
            </button>
          </div>

          <button className="rounded-xl p-2 text-slate-700 md:hidden" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Toggle menu">
            {mobileOpen ? <X /> : <Menu />}
          </button>
        </div>
        {mobileOpen && (
          <div className="border-t border-slate-100 bg-white px-5 py-4 md:hidden">
            <div className="flex flex-col gap-4">
              {navItems.map(([label, href]) => <a key={label} href={href} onClick={() => setMobileOpen(false)} className="font-semibold text-slate-700">{label}</a>)}
              <button type="button" onClick={() => { setMobileOpen(false); onAuth('login') }} className="rounded-xl border border-slate-200 px-4 py-3 text-center font-bold text-slate-700">Log in</button>
              <button type="button" onClick={() => { setMobileOpen(false); onAuth('signup') }} className="rounded-xl bg-brand px-4 py-3 text-center font-bold text-white">Sign up</button>
            </div>
          </div>
        )}
      </header>

      <main>
        <section className="relative">
          <div className="pointer-events-none absolute -left-40 top-10 h-96 w-96 rounded-full bg-blue-100/70 blur-3xl" />
          <div className="pointer-events-none absolute -right-40 top-24 h-96 w-96 rounded-full bg-emerald-100/60 blur-3xl" />
          <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 pb-20 pt-16 lg:grid-cols-[1.05fr_.95fr] lg:px-8 lg:pb-28 lg:pt-24">
            <div className="animate-fade-up">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white px-4 py-2 text-xs font-bold uppercase tracking-[.12em] text-brand shadow-sm">
                <span className="h-2 w-2 rounded-full bg-emerald-500" /> A smarter way to fix your city
              </div>
              <h1 className="max-w-2xl text-5xl font-black leading-[1.06] tracking-tight text-ink sm:text-6xl lg:text-[4.35rem]">
                See a problem? <span className="text-brand">Click it.</span><br />
                Let’s fix it.
              </h1>
              <p className="mt-7 max-w-xl text-lg leading-8 text-slate-600">
                From potholes to overflowing bins, report civic issues in a click. ClickaFix helps your report reach the right department — and keeps you in the loop until it’s fixed.
              </p>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <button type="button" onClick={() => onAuth('signup')} className="inline-flex items-center justify-center gap-3 rounded-2xl bg-brand px-7 py-4 font-bold text-white shadow-xl shadow-blue-200 transition hover:-translate-y-1 hover:bg-blue-700">
                  <Camera size={19} /> Report an issue <ArrowRight size={18} />
                </button>
                <a href="#how-it-works" className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-7 py-4 font-bold text-slate-700 transition hover:border-blue-200 hover:text-brand">
                  See how it works <ArrowUpRight size={17} />
                </a>
              </div>
              <div className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-3 text-sm font-medium text-slate-500">
                <span className="inline-flex items-center gap-2"><ShieldCheck size={17} className="text-emerald-600" /> Transparent updates</span>
                <span className="inline-flex items-center gap-2"><MapPin size={17} className="text-brand" /> Location-based reports</span>
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-[540px] animate-fade-up animation-delay-150">
              <div className="absolute -right-5 -top-5 h-28 w-28 rounded-full border-[18px] border-blue-100/80" />
              <div className="absolute -bottom-7 -left-8 h-36 w-36 rounded-full bg-emerald-100/70 blur-2xl" />
              <div className="relative rounded-[2rem] border border-white bg-white p-4 shadow-soft sm:p-6">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div>
                    <p className="text-sm font-extrabold">Community pulse</p>
                    <p className="mt-1 text-xs text-slate-400">A sample view of reported issues</p>
                  </div>
                  <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">Live-ready preview</span>
                </div>
                <div className="map-preview relative mt-4 h-64 overflow-hidden rounded-2xl bg-[#e9f1ed]">
                  <div className="map-road road-one" /><div className="map-road road-two" /><div className="map-road road-three" />
                  <div className="map-block block-one" /><div className="map-block block-two" /><div className="map-block block-three" />
                  <div className="map-label label-one">GREEN PARK</div><div className="map-label label-two">MAIN ROAD</div>
                  <span className="map-pin pin-a"><Trash2 size={15} /></span>
                  <span className="map-pin pin-b"><Droplets size={15} /></span>
                  <span className="map-pin pin-c"><TrafficCone size={15} /></span>
                  <span className="map-pin pin-d"><Zap size={15} /></span>
                  <div className="absolute bottom-3 left-3 rounded-xl bg-white/95 px-3 py-2 text-xs font-bold text-slate-600 shadow-md">
                    <span className="mr-2 inline-block h-2 w-2 rounded-full bg-emerald-500" /> Issue locations preview
                  </div>
                </div>
                <div className="mt-4 grid grid-cols-3 gap-3">
                  <div className="rounded-2xl bg-slate-50 p-3"><p className="text-xl font-black text-ink">04</p><p className="mt-1 text-[11px] font-semibold text-slate-500">Issue categories</p></div>
                  <div className="rounded-2xl bg-slate-50 p-3"><p className="text-xl font-black text-ink">1</p><p className="mt-1 text-[11px] font-semibold text-slate-500">Reporting place</p></div>
                  <div className="rounded-2xl bg-slate-50 p-3"><p className="text-xl font-black text-ink">24/7</p><p className="mt-1 text-[11px] font-semibold text-slate-500">Access concept</p></div>
                </div>
              </div>
              <div className="absolute -left-8 top-24 hidden items-center gap-3 rounded-2xl border border-slate-100 bg-white px-4 py-3 shadow-soft sm:flex">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-50 text-emerald-700"><Check size={19} /></span>
                <span><b className="block text-xs">Clear progress</b><small className="text-slate-400">From report to resolution</small></span>
              </div>
            </div>
          </div>
        </section>

        <section id="categories" className="bg-white py-20">
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-extrabold uppercase tracking-[.18em] text-brand">What can you report?</p>
              <h2 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Small clicks. Better neighbourhoods.</h2>
              <p className="mt-4 leading-7 text-slate-500">Start with four everyday civic issue categories. One simple place to report them all.</p>
            </div>
            <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {categories.map(({ name, detail, icon: Icon, tint }) => (
                <article key={name} className="group rounded-3xl border border-slate-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-blue-100 hover:shadow-soft">
                  <span className={`grid h-12 w-12 place-items-center rounded-2xl ${tint}`}><Icon size={22} /></span>
                  <h3 className="mt-5 font-extrabold">{name}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-500">{detail}</p>
                  <button type="button" onClick={() => onAuth('signup')} className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-brand">Report this <ArrowUpRight size={15} /></button>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="how-it-works" className="py-20">
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
              <div className="max-w-xl">
                <p className="text-xs font-extrabold uppercase tracking-[.18em] text-brand">How ClickaFix works</p>
                <h2 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">From one photo to a clearer path forward.</h2>
              </div>
              <p className="max-w-md leading-7 text-slate-500">A simple reporting journey designed to connect citizens and civic departments with better information.</p>
            </div>
            <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {steps.map(({ n, title, text, icon: Icon }) => (
                <div key={n} className="relative rounded-3xl border border-slate-200 bg-white p-6">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-black tracking-widest text-blue-200">{n}</span>
                    <span className="grid h-11 w-11 place-items-center rounded-2xl bg-blue-50 text-brand"><Icon size={20} /></span>
                  </div>
                  <h3 className="mt-7 text-lg font-extrabold">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-500">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="departments" className="bg-white py-16">
          <div className="mx-auto flex max-w-7xl flex-col gap-6 px-5 md:flex-row md:items-center md:justify-between lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-extrabold uppercase tracking-[.18em] text-brand">For civic departments</p>
              <h2 className="mt-3 text-2xl font-black tracking-tight sm:text-3xl">A clearer view of the issues that need attention.</h2>
              <p className="mt-3 leading-7 text-slate-500">A dedicated department dashboard is planned to help officials review assigned reports, update status and upload resolution photos.</p>
            </div>
            <div className="flex shrink-0 items-center gap-3 rounded-2xl bg-slate-50 p-4">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white text-brand shadow-sm"><Users /></span>
              <span><b className="block">One connected workflow</b><small className="text-slate-500">Citizens ↔ Departments</small></span>
            </div>
          </div>
        </section>

        <section className="bg-[#f7f9fc] py-16">
          <div className="mx-auto max-w-7xl px-5 text-center lg:px-8">
            <div className="mx-auto max-w-2xl rounded-[2rem] bg-brand px-7 py-12 text-white shadow-xl shadow-blue-200 sm:px-12">
              <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-white/15"><Sparkles /></span>
              <h2 className="mt-5 text-3xl font-black tracking-tight">A better city starts with a click.</h2>
              <p className="mx-auto mt-3 max-w-lg leading-7 text-blue-100">Notice it. Report it. Help make it better.</p>
              <button type="button" onClick={() => onAuth('signup')} className="mt-7 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 font-extrabold text-brand transition hover:-translate-y-0.5">Try the report preview <ArrowRight size={17} /></button>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-8 sm:flex-row sm:items-center sm:justify-between lg:px-8">
          <a href="#" className="text-lg font-black">Clicka<span className="text-brand">Fix</span></a>
          <p className="text-sm text-slate-500">Making every citizen an active participant in building a better city.</p>
          <p className="text-xs font-semibold text-slate-400">© 2026 ClickaFix · Project prototype</p>
        </div>
      </footer>
    </div>
  )
}

export default LandingPage
