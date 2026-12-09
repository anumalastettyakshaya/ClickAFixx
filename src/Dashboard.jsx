import { useCallback, useEffect, useState } from 'react'
import {
  ArrowRight, BarChart3, Building2, Check, Clock3, FileText,
  LayoutDashboard, LogOut, MapPin, MessageSquare, ShieldCheck,
  UserRound, Users,
} from 'lucide-react'
import IssueReportForm from './IssueReportForm'
import {
  listAllComplaints,
  listDepartmentComplaints,
  listMyComplaints,
  updateComplaintStatus,
} from './services/complaintService'

const citizenTabs = [
  { id: 'home', label: 'Home', icon: LayoutDashboard },
  { id: 'submit', label: 'Submit a Report', icon: FileText },
  { id: 'reports', label: 'My Reports', icon: Clock3 },
  { id: 'community', label: 'Community', icon: Users },
  { id: 'profile', label: 'Profile', icon: UserRound },
]

const officialTabs = [
  { id: 'overview', label: 'Overview', icon: BarChart3 },
  { id: 'assigned', label: 'Assigned Complaints', icon: FileText },
  { id: 'map', label: 'Map View', icon: MapPin },
  { id: 'resolved', label: 'Resolved Complaints', icon: Check },
  { id: 'profile', label: 'Profile', icon: UserRound },
]

function reportLocation(report) {
  const manual = report.location?.manualDescription
  const latitude = report.location?.latitude
  const longitude = report.location?.longitude
  const hasCoordinates = Number.isFinite(latitude) && Number.isFinite(longitude)
  const coordinates = hasCoordinates ? `${latitude.toFixed(6)}, ${longitude.toFixed(6)}` : ''

  if (manual && coordinates) return `${manual} · ${coordinates}`
  if (manual) return manual
  if (coordinates) return coordinates
  return 'Location not available'
}

function dateLabel(value) {
  if (!value) return 'Date unavailable'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? 'Date unavailable' : date.toLocaleString()
}

function StatusBadge({ status = 'Reported' }) {
  const styles = status === 'Resolved'
    ? 'bg-emerald-50 text-emerald-700'
    : status === 'In Progress'
      ? 'bg-blue-50 text-blue-700'
      : 'bg-amber-50 text-amber-800'

  return <span className={`inline-flex rounded-full px-3 py-1 text-xs font-extrabold ${styles}`}>{status}</span>
}

function ReportCard({ report, action }) {
  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-col gap-4 p-4 sm:flex-row sm:p-5">
        {report.photo && (
          <img
            src={report.photo}
            alt={`Photo for complaint ${report.id}`}
            className="h-28 w-full shrink-0 rounded-xl bg-slate-100 object-cover sm:w-32"
          />
        )}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-black text-ink">{report.id || 'Complaint'}</p>
            <StatusBadge status={report.status} />
          </div>
          <p className="mt-2 text-sm font-bold text-slate-700">{report.category || 'Uncategorized issue'}</p>
          {report.department && (
            <p className="mt-0.5 text-xs font-semibold text-slate-500">{report.department}</p>
          )}
          <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-slate-600">{report.description || 'No description provided.'}</p>
          <p className="mt-3 flex items-start gap-2 text-xs leading-5 text-slate-500">
            <MapPin size={14} className="mt-0.5 shrink-0 text-brand" /> {reportLocation(report)}
          </p>
          <p className="mt-1 text-xs text-slate-400">{dateLabel(report.createdAt)}</p>
          {action && <div className="mt-4">{action}</div>}
        </div>
      </div>
    </article>
  )
}

function EmptyState({ title, text, action }) {
  return (
    <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
      <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-blue-50 text-brand"><MessageSquare size={22} /></span>
      <h3 className="mt-4 font-extrabold">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">{text}</p>
      {action}
    </div>
  )
}

function StatCard({ label, value, icon: Icon, tint = 'bg-blue-50 text-brand' }) {
  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
      <span className={`grid h-11 w-11 place-items-center rounded-xl ${tint}`}><Icon size={20} /></span>
      <p className="mt-4 text-3xl font-black">{value}</p>
      <p className="mt-1 text-sm font-semibold text-slate-500">{label}</p>
    </div>
  )
}

function CitizenContent({ tab, user, ownReports, allReports, onOpenTab, onReportSubmitted }) {
  const recent = ownReports.slice(0, 3)

  if (tab === 'submit') {
    return <IssueReportForm user={user} onSubmitted={onReportSubmitted} />
  }

  if (tab === 'reports') {
    return (
      <section>
        <h1 className="text-2xl font-black sm:text-3xl">My Reports</h1>
        <p className="mt-2 text-slate-500">Follow the progress of the issues you have reported.</p>
        <div className="mt-7 space-y-4">
          {ownReports.length
            ? ownReports.map((report) => <ReportCard key={report.id} report={report} />)
            : <EmptyState title="No reports yet" text="When you report a local issue, it will appear here with its complaint ID and status." action={<button type="button" onClick={() => onOpenTab('submit')} className="mt-5 inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-bold text-white">Submit a report <ArrowRight size={16} /></button>} />}
        </div>
      </section>
    )
  }

  if (tab === 'community') {
    return (
      <section>
        <h1 className="text-2xl font-black sm:text-3xl">Community reports</h1>
        <p className="mt-2 text-slate-500">Public civic issues reported across ClickaFix.</p>
        <div className="mt-7 space-y-4">
          {allReports.length
            ? allReports.map((report) => <ReportCard key={report.id} report={report} />)
            : <EmptyState title="Your community feed is quiet" text="New reports will appear here after they are submitted." />}
        </div>
      </section>
    )
  }

  if (tab === 'profile') {
    return <ProfilePanel user={user} />
  }

  return (
    <section>
      <div className="flex flex-col justify-between gap-5 rounded-3xl bg-[#12213d] p-6 text-white sm:p-9 lg:flex-row lg:items-center">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[.18em] text-blue-300">Citizen workspace</p>
          <h1 className="mt-3 text-3xl font-black">Welcome, {user.name}</h1>
          <p className="mt-3 max-w-xl leading-7 text-slate-300">Report a civic issue and keep track of the response from your community.</p>
        </div>
        <button type="button" onClick={() => onOpenTab('submit')} className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3.5 text-sm font-extrabold text-white transition hover:bg-blue-600">
          <FileText size={17} /> Submit a report
        </button>
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <StatCard label="My reports" value={ownReports.length} icon={FileText} />
        <StatCard label="In progress" value={ownReports.filter((report) => report.status === 'In Progress').length} icon={Clock3} tint="bg-amber-50 text-amber-700" />
        <StatCard label="Resolved" value={ownReports.filter((report) => report.status === 'Resolved').length} icon={Check} tint="bg-emerald-50 text-emerald-700" />
      </div>
      <div className="mt-9">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-lg font-black">Recent reports</h2>
          <button type="button" onClick={() => onOpenTab('reports')} className="text-sm font-bold text-brand hover:underline">View all</button>
        </div>
        <div className="mt-4 space-y-4">
          {recent.length
            ? recent.map((report) => <ReportCard key={report.id} report={report} />)
            : <EmptyState title="No reports yet" text="Your submitted reports and their progress will show here." action={<button type="button" onClick={() => onOpenTab('submit')} className="mt-5 inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-bold text-white">Start a report <ArrowRight size={16} /></button>} />}
        </div>
      </div>
    </section>
  )
}

function OfficialContent({ tab, user, deptReports, updatingId, onUpdateReport, onOpenTab }) {
  const activeReports = deptReports.filter((report) => report.status !== 'Resolved')
  const resolvedReports = deptReports.filter((report) => report.status === 'Resolved')

  if (tab === 'assigned') {
    return (
      <section>
        <h1 className="text-2xl font-black sm:text-3xl">Assigned Complaints</h1>
        <p className="mt-2 text-slate-500">Department queue for <strong className="text-ink">{user.department}</strong>.</p>
        <div className="mt-7 space-y-4">
          {activeReports.length
            ? activeReports.map((report) => {
              const busy = updatingId === report.dbId
              return (
                <ReportCard
                  key={report.id}
                  report={report}
                  action={
                    report.status === 'In Progress'
                      ? (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => onUpdateReport(report, 'Resolved')}
                          className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-emerald-700 disabled:opacity-50"
                        >
                          {busy ? 'Updating...' : 'Mark as resolved'}
                        </button>
                      )
                      : (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => onUpdateReport(report, 'In Progress')}
                          className="rounded-lg bg-brand px-4 py-2 text-xs font-extrabold text-white hover:bg-blue-700 disabled:opacity-50"
                        >
                          {busy ? 'Updating...' : 'Take ownership · Start work'}
                        </button>
                      )
                  }
                />
              )
            })
            : <EmptyState title="No open complaints" text="New citizen reports routed to your department will appear here." />}
        </div>
      </section>
    )
  }

  if (tab === 'resolved') {
    return (
      <section>
        <h1 className="text-2xl font-black sm:text-3xl">Resolved Complaints</h1>
        <p className="mt-2 text-slate-500">Completed complaints handled by {user.department}.</p>
        <div className="mt-7 space-y-4">
          {resolvedReports.length
            ? resolvedReports.map((report) => <ReportCard key={report.id} report={report} />)
            : <EmptyState title="No resolved complaints yet" text="Complaints marked resolved will be listed here." />}
        </div>
      </section>
    )
  }

  if (tab === 'map') {
    return (
      <section>
        <h1 className="text-2xl font-black sm:text-3xl">Map View</h1>
        <p className="mt-2 text-slate-500">Browse reported issue locations for your department.</p>
        <div className="mt-7 space-y-4">
          {deptReports.length
            ? deptReports.map((report) => {
              const { latitude, longitude } = report.location || {}
              const hasCoordinates = Number.isFinite(latitude) && Number.isFinite(longitude)
              const mapUrl = hasCoordinates
                ? `https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=17/${latitude}/${longitude}`
                : ''
              return (
                <ReportCard
                  key={report.id}
                  report={report}
                  action={hasCoordinates
                    ? <a href={mapUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-xs font-extrabold text-brand hover:underline"><MapPin size={14} /> Open GPS location on map</a>
                    : <span className="text-xs font-semibold text-slate-500">Manual location · {report.location?.manualDescription || 'No location description'}</span>}
                />
              )
            })
            : <EmptyState title="No locations to display" text="Submitted reports will appear here with their GPS coordinates or manual location." />}
        </div>
      </section>
    )
  }

  if (tab === 'profile') {
    return <ProfilePanel user={user} />
  }

  return (
    <section>
      <div className="rounded-3xl bg-[#12213d] p-6 text-white sm:p-9">
        <p className="text-xs font-extrabold uppercase tracking-[.18em] text-blue-300">Department workspace</p>
        <h1 className="mt-3 text-3xl font-black">Good day, {user.name}</h1>
        <p className="mt-3 max-w-2xl leading-7 text-slate-300">Managing complaints for <strong className="text-white">{user.department}</strong>.</p>
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Department total" value={deptReports.length} icon={FileText} />
        <StatCard label="Awaiting action" value={deptReports.filter((report) => report.status === 'Reported').length} icon={Clock3} tint="bg-amber-50 text-amber-700" />
        <StatCard label="In progress" value={deptReports.filter((report) => report.status === 'In Progress').length} icon={Building2} />
        <StatCard label="Resolved" value={resolvedReports.length} icon={Check} tint="bg-emerald-50 text-emerald-700" />
      </div>
      <div className="mt-9">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-lg font-black">Latest complaints</h2>
          <button type="button" onClick={() => onOpenTab('assigned')} className="text-sm font-bold text-brand hover:underline">Review open reports</button>
        </div>
        <div className="mt-4 space-y-4">
          {deptReports.length
            ? deptReports.slice(0, 3).map((report) => <ReportCard key={report.id} report={report} />)
            : <EmptyState title="No complaints have been reported" text="Citizen submissions routed to your department will appear here automatically." />}
        </div>
      </div>
    </section>
  )
}

function ProfilePanel({ user }) {
  return (
    <section className="max-w-2xl">
      <h1 className="text-2xl font-black sm:text-3xl">Profile</h1>
      <p className="mt-2 text-slate-500">Your authenticated ClickaFix account details.</p>
      <div className="mt-7 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <span className="grid h-14 w-14 place-items-center rounded-2xl bg-blue-50 text-brand"><UserRound size={25} /></span>
        <dl className="mt-6 space-y-5">
          <div><dt className="text-xs font-bold uppercase tracking-wider text-slate-400">Name</dt><dd className="mt-1 font-extrabold">{user.name}</dd></div>
          <div><dt className="text-xs font-bold uppercase tracking-wider text-slate-400">Email</dt><dd className="mt-1 font-extrabold">{user.email}</dd></div>
          <div><dt className="text-xs font-bold uppercase tracking-wider text-slate-400">Role</dt><dd className="mt-1 font-extrabold">{user.role === 'official' ? 'Government Department Official' : 'Citizen'}</dd></div>
          {user.department && (
            <div><dt className="text-xs font-bold uppercase tracking-wider text-slate-400">Department</dt><dd className="mt-1 font-extrabold">{user.department}</dd></div>
          )}
        </dl>
      </div>
    </section>
  )
}

function Dashboard({ user, onLogout }) {
  const isCitizen = user.role === 'citizen'
  const tabs = isCitizen ? citizenTabs : officialTabs
  const [activeTab, setActiveTab] = useState(tabs[0].id)
  const [ownReports, setOwnReports] = useState([])
  const [allReports, setAllReports] = useState([])
  const [deptReports, setDeptReports] = useState([])
  const [loadingReports, setLoadingReports] = useState(true)
  const [reportError, setReportError] = useState('')
  const [actionError, setActionError] = useState('')
  const [updatingId, setUpdatingId] = useState('')

  const loadComplaints = useCallback(async () => {
    setLoadingReports(true)
    setReportError('')
    try {
      if (isCitizen) {
        const [mine, community] = await Promise.all([
          listMyComplaints(user.id),
          listAllComplaints(),
        ])
        setOwnReports(mine)
        setAllReports(community)
      } else {
        const assigned = await listDepartmentComplaints(user.department)
        setDeptReports(assigned)
      }
    } catch (error) {
      setReportError(error instanceof Error ? `Reports could not be loaded: ${error.message}` : 'Reports could not be loaded.')
    } finally {
      setLoadingReports(false)
    }
  }, [isCitizen, user.department, user.id])

  useEffect(() => {
    loadComplaints()
  }, [loadComplaints])

  const updateReport = async (report, nextStatus) => {
    setUpdatingId(report.dbId)
    setActionError('')
    try {
      const updated = await updateComplaintStatus({
        dbId: report.dbId,
        officialId: user.id,
        oldStatus: report.status,
        newStatus: nextStatus,
      })
      setDeptReports((current) => current.map((item) => (item.dbId === updated.dbId ? updated : item)))
    } catch (error) {
      setActionError(error instanceof Error ? `The complaint could not be updated: ${error.message}` : 'The complaint could not be updated.')
    } finally {
      setUpdatingId('')
    }
  }

  const onReportSubmitted = (savedComplaint) => {
    setOwnReports((current) => [savedComplaint, ...current])
    setAllReports((current) => [savedComplaint, ...current])
  }

  const activePage = tabs.find((tab) => tab.id === activeTab)
  const ActiveIcon = activePage?.icon || LayoutDashboard

  return (
    <div className="min-h-screen bg-[#f7f9fc] text-ink">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 lg:px-8">
          <a href="#" className="flex items-center gap-2.5" aria-label="ClickaFix dashboard home">
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-brand text-white shadow-lg shadow-blue-200"><span className="text-xl font-black">C</span></span>
            <span className="text-xl font-extrabold tracking-tight">Clicka<span className="text-brand">Fix</span></span>
          </a>
          <div className="flex items-center gap-3">
            <span className="hidden items-center gap-2 rounded-full bg-slate-50 px-3 py-2 text-xs font-bold text-slate-600 sm:inline-flex">
              <ShieldCheck size={15} className="text-emerald-600" /> {isCitizen ? 'Citizen' : 'Department official'}
            </span>
            <span className="hidden text-sm font-semibold text-slate-600 md:block">{user.name}</span>
            <button type="button" onClick={onLogout} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 transition hover:border-rose-200 hover:text-rose-700">
              <LogOut size={15} /> Log out
            </button>
          </div>
        </div>
      </header>

      <nav aria-label="Dashboard tabs" className="sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl overflow-x-auto px-3 lg:px-8">
          <div className="flex min-w-max gap-1 py-2">
            {tabs.map(({ id, label, icon: Icon }) => (
              <button
                id={`dashboard-tab-${id}`}
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                aria-current={activeTab === id ? 'page' : undefined}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-bold transition ${
                  activeTab === id ? 'bg-blue-50 text-brand' : 'text-slate-500 hover:bg-slate-50 hover:text-ink'
                }`}
              >
                <Icon size={16} /> {label}
              </button>
            ))}
          </div>
        </div>
      </nav>

      <main className="mx-auto max-w-7xl px-5 py-8 lg:px-8">
        {reportError && <p role="alert" className="mb-5 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-800">{reportError}</p>}
        {actionError && <p role="alert" className="mb-5 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-800">{actionError}</p>}
        <div className="mb-6 flex items-center gap-2 text-xs font-extrabold uppercase tracking-[.16em] text-brand">
          <ActiveIcon size={15} /> {activePage?.label}
        </div>
        {loadingReports ? (
          <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center text-sm font-bold text-slate-500">
            Loading complaints...
          </div>
        ) : isCitizen ? (
          <CitizenContent
            tab={activeTab}
            user={user}
            ownReports={ownReports}
            allReports={allReports}
            onOpenTab={setActiveTab}
            onReportSubmitted={onReportSubmitted}
          />
        ) : (
          <OfficialContent
            tab={activeTab}
            user={user}
            deptReports={deptReports}
            updatingId={updatingId}
            onUpdateReport={updateReport}
            onOpenTab={setActiveTab}
          />
        )}
      </main>
      <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-400">
        ClickaFix · Civic Issue Reporting & Resolution Platform
      </footer>
    </div>
  )
}

export default Dashboard