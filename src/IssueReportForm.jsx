import { useEffect, useRef, useState } from 'react'
import {
  AlertCircle, Building2, Camera, Check, ClipboardList, Clock3,
  Loader2, LocateFixed, MapPin, ShieldCheck, Sparkles, Trash2,
} from 'lucide-react'
import { readReports, writeReports } from './reportStorage'
import { classifyCivicIssue } from './services/aiService'
import {
  ALLOWED_CATEGORIES,
  ALLOWED_SEVERITIES,
  resolveDepartment,
} from './config/departmentRouting'

const acceptedMimeTypes = ['image/jpeg', 'image/png']
const acceptedExtensions = /\.(jpe?g|png)$/i

function createComplaintId() {
  const token = typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`

  return `CAF-${token.toUpperCase()}`
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result)
      } else {
        reject(new Error('The selected photo could not be read. Please choose another image.'))
      }
    }
    reader.onerror = () => reject(new Error('The selected photo could not be read. Please choose another image.'))
    reader.readAsDataURL(file)
  })
}

function getLocationErrorMessage(error) {
  if (error.code === error.PERMISSION_DENIED) {
    return 'Location permission was denied. Allow location access in your browser, or enter the location manually.'
  }
  if (error.code === error.POSITION_UNAVAILABLE) {
    return 'Your location is unavailable right now. Please enter the location manually.'
  }
  if (error.code === error.TIMEOUT) {
    return 'Detecting your location timed out. Please try again or enter the location manually.'
  }
  return 'We could not detect your location. Please enter it manually.'
}

function IssueReportForm({ user, onSubmitted }) {
  const fileInputRef = useRef(null)
  const [selectedFile, setSelectedFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [coordinates, setCoordinates] = useState(null)
  const [manualLocation, setManualLocation] = useState('')
  const [locationFeedback, setLocationFeedback] = useState(null)
  const [locating, setLocating] = useState(false)
  const [category, setCategory] = useState('')
  const [severity, setSeverity] = useState('medium')
  const [department, setDepartment] = useState('')
  const [description, setDescription] = useState('')
  const [classifying, setClassifying] = useState(false)
  const [aiStatus, setAiStatus] = useState(null)
  const [aiMeta, setAiMeta] = useState({ confidence: 0, fallbackUsed: false })
  const [errors, setErrors] = useState({})
  const [submissionError, setSubmissionError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [complaintId, setComplaintId] = useState('')

  useEffect(() => {
    if (!previewUrl) return undefined
    return () => URL.revokeObjectURL(previewUrl)
  }, [previewUrl])

  const openFilePicker = () => fileInputRef.current?.click()

  const runAiClassification = async (file, currentDescription = description, currentLocation = manualLocation) => {
    if (!file) return
    setClassifying(true)
    setAiStatus({ type: 'info', message: 'Analyzing photo with Gemini AI to detect category and department...' })

    try {
      const result = await classifyCivicIssue({
        imageFile: file,
        description: currentDescription,
        locationText: currentLocation,
      })

      const resolvedCategory = ALLOWED_CATEGORIES.includes(result.category)
        ? result.category
        : 'Other'
      const resolvedSeverity = ALLOWED_SEVERITIES.includes(result.severity)
        ? result.severity
        : 'medium'
      const resolvedDepartment = result.department || resolveDepartment(resolvedCategory)

      setCategory(resolvedCategory)
      setSeverity(resolvedSeverity)
      setDepartment(resolvedDepartment)
      if (!currentDescription.trim() && result.short_description) {
        setDescription(result.short_description)
      }
      setAiMeta({
        confidence: typeof result.confidence === 'number' ? result.confidence : 0,
        fallbackUsed: Boolean(result.fallback_used),
      })
      setErrors((previous) => ({
        ...previous,
        category: '',
        ...(result.short_description ? { description: '' } : {}),
      }))

      setAiStatus({
        type: result.fallback_used ? 'warning' : 'success',
        message: result.fallback_used
          ? 'AI confidence was low; defaulted to general routing. Please review category and description.'
          : `AI detected "${resolvedCategory}" (${Math.round((result.confidence || 0) * 100)}% confidence) and routed to ${resolvedDepartment}.`,
      })
    } catch (error) {
      setAiStatus({
        type: 'warning',
        message: 'Could not reach the AI routing service. Please choose the category manually.',
      })
      console.error('AI classification failed:', error)
    } finally {
      setClassifying(false)
    }
  }

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    const hasAcceptedType = acceptedMimeTypes.includes(file.type) || acceptedExtensions.test(file.name)
    if (!hasAcceptedType) {
      setErrors((previous) => ({
        ...previous,
        photo: 'Choose a JPG, JPEG or PNG image.',
      }))
      return
    }

    setSelectedFile(file)
    setPreviewUrl(URL.createObjectURL(file))
    setErrors((previous) => ({ ...previous, photo: '' }))
    setSubmissionError('')

    await runAiClassification(file)
  }

  const removePhoto = () => {
    setSelectedFile(null)
    setPreviewUrl('')
    setAiStatus(null)
    setAiMeta({ confidence: 0, fallbackUsed: false })
    setErrors((previous) => ({
      ...previous,
      photo: 'Please upload a photo of the issue.',
    }))
  }

  const detectLocation = () => {
    if (!navigator.geolocation) {
      setLocationFeedback({
        type: 'error',
        message: 'Geolocation is not supported by this browser. Please enter the location manually.',
      })
      return
    }

    setLocating(true)
    setLocationFeedback({ type: 'info', message: 'Checking your location...' })
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setCoordinates({
          latitude: coords.latitude,
          longitude: coords.longitude,
        })
        setLocationFeedback({ type: 'success', message: 'Location detected successfully.' })
        setErrors((previous) => ({ ...previous, location: '' }))
        setLocating(false)
      },
      (error) => {
        setLocationFeedback({ type: 'error', message: getLocationErrorMessage(error) })
        setLocating(false)
      },
      { enableHighAccuracy: true, timeout: 10000 },
    )
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setComplaintId('')
    setSubmissionError('')

    const nextErrors = {}
    if (!selectedFile) nextErrors.photo = 'Please upload a photo of the issue.'
    if (!coordinates && !manualLocation.trim()) {
      nextErrors.location = 'Detect your location or enter a street, landmark or neighborhood.'
    }
    if (!category) nextErrors.category = 'Please select an issue category.'
    if (!description.trim()) nextErrors.description = 'Please describe the issue.'

    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setSubmitting(true)
    try {
      const photoDataUrl = await readFileAsDataUrl(selectedFile)
      const reports = readReports()
      const finalDepartment = department || resolveDepartment(category)

      const id = createComplaintId()
      const report = {
        id,
        status: 'Reported',
        createdAt: new Date().toISOString(),
        category,
        severity,
        department: finalDepartment,
        aiConfidence: aiMeta.confidence,
        aiFallbackUsed: aiMeta.fallbackUsed,
        description: description.trim(),
        photo: photoDataUrl,
        reportedBy: user?.email ?? '',
        reportedByName: user?.name ?? '',
        location: {
          latitude: coordinates?.latitude ?? null,
          longitude: coordinates?.longitude ?? null,
          manualDescription: manualLocation.trim(),
          source: coordinates ? 'gps' : 'manual',
        },
      }

      writeReports([...reports, report])
      setComplaintId(id)
      onSubmitted?.(report)
      setSelectedFile(null)
      setPreviewUrl('')
      setCoordinates(null)
      setManualLocation('')
      setLocationFeedback(null)
      setCategory('')
      setSeverity('medium')
      setDepartment('')
      setDescription('')
      setAiStatus(null)
      setAiMeta({ confidence: 0, fallbackUsed: false })
      setErrors({})
    } catch (error) {
      setSubmissionError(error instanceof Error
        ? `Your report could not be saved: ${error.message}`
        : 'Your report could not be saved. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section id="report" className="bg-[#12213d] py-20 text-white">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 lg:grid-cols-[.9fr_1.1fr] lg:items-center lg:px-8">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[.18em] text-blue-300">Your city. Your voice.</p>
          <h2 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Make the first move towards a better street.</h2>
          <p className="mt-5 max-w-lg leading-7 text-slate-300">Share a photo, add the location and tell us what needs attention. Our AI classifies the issue and routes it to the right municipal department automatically.</p>
          <div className="mt-8 flex flex-wrap gap-5 text-sm text-slate-300">
            <span className="inline-flex items-center gap-2"><ShieldCheck size={17} className="text-emerald-300" /> Citizen-first design</span>
            <span className="inline-flex items-center gap-2"><Clock3 size={17} className="text-blue-300" /> Trackable updates</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} noValidate className="rounded-[2rem] bg-white p-5 text-ink shadow-2xl sm:p-7">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-black">Start a report</h3>
              <p className="mt-1 text-sm text-slate-500">Upload a photo to auto-fill category and department.</p>
            </div>
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-blue-50 text-brand"><ClipboardList /></span>
          </div>

          {complaintId && (
            <div role="status" className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-900">
              <div className="flex items-start gap-3">
                <Check size={20} className="mt-0.5 shrink-0 text-emerald-700" />
                <div>
                  <p className="font-extrabold">Report submitted successfully</p>
                  <p className="mt-1 text-sm">Your complaint ID is <span className="font-black">{complaintId}</span>. Status: Reported.</p>
                  <p className="mt-1 text-xs text-emerald-800">Saved in this browser only. Keep the ID to refer to your report.</p>
                </div>
              </div>
            </div>
          )}

          <input
            ref={fileInputRef}
            id="issue-photo-input"
            type="file"
            accept=".jpg,.jpeg,.png,image/jpeg,image/png"
            className="sr-only"
            onChange={handleFileChange}
            aria-label="Choose an issue photo"
          />
          <div className="mt-6">
            <div className="flex items-center justify-between">
              <label className="text-sm font-extrabold" htmlFor="issue-photo-input">Photo <span className="text-rose-600">*</span></label>
              <span className="text-xs text-slate-500">JPG or PNG</span>
            </div>
            <div className="mt-2 overflow-hidden rounded-2xl border-2 border-dashed border-blue-200 bg-blue-50/60">
              {previewUrl ? (
                <img src={previewUrl} alt="Preview of the selected civic issue" className="max-h-60 w-full object-contain" />
              ) : (
                <button
                  type="button"
                  onClick={openFilePicker}
                  className="flex min-h-40 w-full flex-col items-center justify-center p-4 text-center transition hover:bg-blue-50"
                >
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white text-brand shadow-sm"><Camera size={23} /></span>
                  <span className="mt-3 font-extrabold">Choose a photo</span>
                  <span className="mt-1 text-xs text-slate-500">Select an image from your device</span>
                </button>
              )}
            </div>
            {selectedFile && (
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                <p className="min-w-0 truncate text-xs font-semibold text-emerald-700"><Check size={13} className="mr-1 inline" />{selectedFile.name}</p>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => runAiClassification(selectedFile)}
                    disabled={classifying}
                    className="inline-flex items-center gap-1 text-xs font-bold text-brand hover:underline disabled:opacity-50"
                  >
                    <Sparkles size={13} /> {classifying ? 'Analyzing...' : 'Re-analyze AI'}
                  </button>
                  <button type="button" onClick={openFilePicker} className="text-xs font-bold text-brand hover:underline">Change photo</button>
                  <button type="button" onClick={removePhoto} className="inline-flex items-center gap-1 text-xs font-bold text-rose-700 hover:underline">
                    <Trash2 size={13} /> Remove
                  </button>
                </div>
              </div>
            )}
            {errors.photo && <p className="mt-2 text-xs font-semibold text-rose-700">{errors.photo}</p>}
          </div>

          {aiStatus && (
            <div
              role="status"
              className={`mt-4 flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-xs leading-5 ${
                aiStatus.type === 'success'
                  ? 'border-blue-200 bg-blue-50 text-blue-950'
                  : aiStatus.type === 'warning'
                    ? 'border-amber-200 bg-amber-50 text-amber-950'
                    : 'border-slate-200 bg-slate-50 text-slate-700'
              }`}
            >
              {classifying
                ? <Loader2 size={15} className="mt-0.5 shrink-0 animate-spin text-brand" />
                : <Sparkles size={15} className="mt-0.5 shrink-0 text-brand" />}
              <span>{aiStatus.message}</span>
            </div>
          )}

          <div className="mt-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="manual-location" className="text-sm font-extrabold">Issue location <span className="text-rose-600">*</span></label>
              <button
                type="button"
                onClick={detectLocation}
                disabled={locating}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-brand transition hover:bg-blue-50 disabled:cursor-wait disabled:opacity-60"
              >
                <LocateFixed size={15} /> {locating ? 'Detecting...' : 'Detect My Location'}
              </button>
            </div>
            {coordinates && (
              <p className="mt-2 inline-flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800">
                <MapPin size={14} />
                GPS: {coordinates.latitude.toFixed(6)}, {coordinates.longitude.toFixed(6)}
              </p>
            )}
            <input
              id="manual-location"
              type="text"
              value={manualLocation}
              onChange={(event) => {
                setManualLocation(event.target.value)
                if (event.target.value.trim() || coordinates) {
                  setErrors((previous) => ({ ...previous, location: '' }))
                }
              }}
              placeholder="Street address, landmark or neighborhood"
              className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-ink outline-none transition placeholder:text-slate-400 focus:border-brand focus:ring-4 focus:ring-blue-100"
              aria-invalid={Boolean(errors.location)}
              aria-describedby={errors.location ? 'location-error' : undefined}
            />
            {locationFeedback && (
              <p className={`mt-2 text-xs leading-5 ${
                locationFeedback.type === 'error'
                  ? 'text-rose-700'
                  : locationFeedback.type === 'success'
                    ? 'text-emerald-700'
                    : 'text-slate-500'
              }`}>
                {locationFeedback.message}
              </p>
            )}
            {errors.location && <p id="location-error" className="mt-2 text-xs font-semibold text-rose-700">{errors.location}</p>}
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-[1.4fr_.6fr]">
            <div>
              <label htmlFor="issue-category" className="text-sm font-extrabold">Issue category <span className="text-rose-600">*</span></label>
              <select
                id="issue-category"
                value={category}
                onChange={(event) => {
                  const nextCategory = event.target.value
                  setCategory(nextCategory)
                  setDepartment(nextCategory ? resolveDepartment(nextCategory) : '')
                  if (nextCategory) setErrors((previous) => ({ ...previous, category: '' }))
                }}
                className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-brand focus:ring-4 focus:ring-blue-100"
                aria-invalid={Boolean(errors.category)}
                aria-describedby={errors.category ? 'category-error' : undefined}
              >
                <option value="">Select a category</option>
                {ALLOWED_CATEGORIES.map((option) => <option key={option} value={option}>{option}</option>)}
              </select>
              {errors.category && <p id="category-error" className="mt-2 text-xs font-semibold text-rose-700">{errors.category}</p>}
            </div>

            <div>
              <label htmlFor="issue-severity" className="text-sm font-extrabold">Severity</label>
              <select
                id="issue-severity"
                value={severity}
                onChange={(event) => setSeverity(event.target.value)}
                className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm capitalize text-ink outline-none transition focus:border-brand focus:ring-4 focus:ring-blue-100"
              >
                {ALLOWED_SEVERITIES.map((level) => (
                  <option key={level} value={level}>{level}</option>
                ))}
              </select>
            </div>
          </div>

          {department && (
            <div className="mt-4 flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-700">
              <Building2 size={15} className="shrink-0 text-brand" />
              <span>
                Assigned Department: <strong className="font-extrabold text-ink">{department}</strong>
              </span>
            </div>
          )}

          <div className="mt-5">
            <label htmlFor="issue-description" className="text-sm font-extrabold">Description <span className="text-rose-600">*</span></label>
            <textarea
              id="issue-description"
              value={description}
              onChange={(event) => {
                setDescription(event.target.value)
                if (event.target.value.trim()) setErrors((previous) => ({ ...previous, description: '' }))
              }}
              rows={4}
              placeholder="Describe the issue and where it is affecting the neighborhood..."
              className="mt-2 w-full resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm text-ink outline-none transition placeholder:text-slate-400 focus:border-brand focus:ring-4 focus:ring-blue-100"
              aria-invalid={Boolean(errors.description)}
              aria-describedby={errors.description ? 'description-error' : undefined}
            />
            {errors.description && <p id="description-error" className="mt-2 text-xs font-semibold text-rose-700">{errors.description}</p>}
          </div>

          {submissionError && (
            <p role="alert" className="mt-5 flex items-start gap-2 rounded-xl bg-rose-50 px-4 py-3 text-sm leading-5 text-rose-800">
              <AlertCircle size={17} className="mt-0.5 shrink-0" /> {submissionError}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting || classifying}
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-blue-200 transition hover:bg-blue-700 disabled:cursor-wait disabled:opacity-60"
          >
            <ClipboardList size={17} /> {submitting ? 'Saving report...' : 'Submit Report'}
          </button>
          <p className="mt-3 text-center text-xs leading-5 text-slate-500">Reports are stored locally in this browser for this prototype.</p>
        </form>
      </div>
    </section>
  )
}

export default IssueReportForm
