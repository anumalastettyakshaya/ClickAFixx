import { useEffect, useRef, useState } from 'react'
import {
  AlertCircle, Camera, Check, ClipboardList, Clock3, ShieldCheck,
  Trash2, Upload, X,
} from 'lucide-react'
import { readReports, writeReports } from './reportStorage'
import LocationPicker from './components/report/LocationPicker'

const categories = [
  'Garbage & Waste Management',
  'Roads & Public Infrastructure',
  'Water Supply & Drainage',
  'Electricity',
  'Other',
]

const acceptedMimeTypes = ['image/jpeg', 'image/png']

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
      if (typeof reader.result === 'string') resolve(reader.result)
      else reject(new Error('The selected photo could not be read. Please choose another image.'))
    }
    reader.onerror = () => reject(new Error('The selected photo could not be read. Please choose another image.'))
    reader.readAsDataURL(file)
  })
}

function IssueReportForm({ user, onSubmitted }) {
  const fileInputRef = useRef(null)
  const videoRef = useRef(null)
  const streamRef = useRef(null)

  const [selectedFile, setSelectedFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [selectedLocation, setSelectedLocation] = useState(null)
  const [manualLocation, setManualLocation] = useState('')
  const [cameraOpen, setCameraOpen] = useState(false)
  const [cameraError, setCameraError] = useState('')
  const [imageKey, setImageKey] = useState(0)
  const [locationKey, setLocationKey] = useState(0)

  const [category, setCategory] = useState('')
  const [description, setDescription] = useState('')
  const [errors, setErrors] = useState({})
  const [submissionError, setSubmissionError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [complaintId, setComplaintId] = useState('')

  useEffect(() => {
    if (!previewUrl) return undefined
    return () => URL.revokeObjectURL(previewUrl)
  }, [previewUrl])

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((track) => track.stop())
    }
  }, [])

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((track) => track.stop())
    streamRef.current = null
    setCameraOpen(false)
  }

  const openCamera = async () => {
    setCameraError('')
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError('Camera access is not supported by this browser. Use Choose from Gallery instead.')
      return
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user' },
        audio: false,
      })
      streamRef.current = stream
      setCameraOpen(true)
      // The video element is rendered after cameraOpen becomes true.
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream
          videoRef.current.play().catch(() => {
            setCameraError('Could not start the camera preview. Please check browser permissions.')
          })
        }
      })
    } catch (error) {
      setCameraError(
        error?.name === 'NotAllowedError'
          ? 'Camera permission was denied. Allow camera access in your browser settings.'
          : 'Unable to open your camera. Check that it is connected and not being used by another app.',
      )
    }
  }

  const handleFileChange = (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    if (!acceptedMimeTypes.includes(file.type)) {
      setErrors((previous) => ({ ...previous, photo: 'Choose a JPG, JPEG or PNG image.' }))
      return
    }

    setSelectedFile(file)
    setPreviewUrl(URL.createObjectURL(file))
    setErrors((previous) => ({ ...previous, photo: '' }))
    setSubmissionError('')
  }

  const capturePhoto = () => {
    const video = videoRef.current
    if (!video || !video.videoWidth || !video.videoHeight) {
      setCameraError('Camera is not ready yet. Please try again.')
      return
    }

    const canvas = document.createElement('canvas')
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    const context = canvas.getContext('2d')
    context.drawImage(video, 0, 0, canvas.width, canvas.height)

    canvas.toBlob((blob) => {
      if (!blob) {
        setCameraError('Could not capture the photo. Please try again.')
        return
      }

      const file = new File([blob], `clickafix-${Date.now()}.jpg`, { type: 'image/jpeg' })
      setSelectedFile(file)
      setPreviewUrl(URL.createObjectURL(file))
      setErrors((previous) => ({ ...previous, photo: '' }))
      setSubmissionError('')
      stopCamera()
    }, 'image/jpeg', 0.92)
  }

  const removePhoto = () => {
    setSelectedFile(null)
    setPreviewUrl('')
    setErrors((previous) => ({ ...previous, photo: 'Please upload a photo of the issue.' }))
  }

  const handleLocationChange = (location) => {
    setSelectedLocation(location)
    setErrors((previous) => ({ ...previous, location: '' }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setComplaintId('')
    setSubmissionError('')

    const nextErrors = {}
    if (!selectedFile) nextErrors.photo = 'Please upload a photo of the issue.'
    if (!selectedLocation && !manualLocation.trim()) {
      nextErrors.location = 'Detect your location, select coordinates or enter a street, landmark or neighborhood.'
    }
    if (!category) nextErrors.category = 'Please select an issue category.'
    if (!description.trim()) nextErrors.description = 'Please describe the issue.'

    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setSubmitting(true)
    try {
      const photoDataUrl = await readFileAsDataUrl(selectedFile)
      const reports = readReports()
      const id = createComplaintId()

      const report = {
        id,
        status: 'Reported',
        createdAt: new Date().toISOString(),
        category,
        description: description.trim(),
        photo: photoDataUrl,
        reportedBy: user?.email ?? '',
        reportedByName: user?.name ?? '',
        location: {
          latitude: selectedLocation?.latitude ?? null,
          longitude: selectedLocation?.longitude ?? null,
          manualDescription: manualLocation.trim() || selectedLocation?.address || '',
          source: selectedLocation?.source?.toLowerCase() || 'manual',
        },
      }

      writeReports([...reports, report])
      setComplaintId(id)
      onSubmitted?.(report)

      setSelectedFile(null)
      setPreviewUrl('')
      setSelectedLocation(null)
      setManualLocation('')
      setImageKey((previous) => previous + 1)
      setLocationKey((previous) => previous + 1)
      setCategory('')
      setDescription('')
      setErrors({})
    } catch (error) {
      setSubmissionError(
        error instanceof Error
          ? `Your report could not be saved: ${error.message}`
          : 'Your report could not be saved. Please try again.',
      )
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
          <p className="mt-5 max-w-lg leading-7 text-slate-300">Share a photo, add the location and tell us what needs attention. Your report will be saved on this device with a complaint ID.</p>
          <div className="mt-8 flex flex-wrap gap-5 text-sm text-slate-300">
            <span className="inline-flex items-center gap-2"><ShieldCheck size={17} className="text-emerald-300" /> Citizen-first design</span>
            <span className="inline-flex items-center gap-2"><Clock3 size={17} className="text-blue-300" /> Trackable updates</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} noValidate className="rounded-[2rem] bg-white p-5 text-ink shadow-2xl sm:p-7">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-black">Start a report</h3>
              <p className="mt-1 text-sm text-slate-500">Fields marked required must be completed.</p>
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
            key={imageKey}
            ref={fileInputRef}
            type="file"
            accept=".jpg,.jpeg,.png,image/jpeg,image/png"
            className="sr-only"
            onChange={handleFileChange}
            aria-label="Choose an issue photo"
          />

          <div className="mt-6">
            <div className="flex items-center justify-between">
              <label className="text-sm font-extrabold">Photo <span className="text-rose-600">*</span></label>
              <span className="text-xs text-slate-500">JPG or PNG</span>
            </div>

            <div className="mt-2 overflow-hidden rounded-2xl border-2 border-dashed border-blue-200 bg-blue-50/60 p-4">
              {previewUrl ? (
                <div className="text-center">
                  <img src={previewUrl} alt="Preview of selected civic issue" className="mx-auto max-h-60 w-full rounded-xl object-contain" />
                  <p className="mt-2 break-all text-xs font-semibold text-emerald-700">{selectedFile?.name}</p>
                  <div className="mt-3 flex flex-wrap justify-center gap-2">
                    <button type="button" onClick={() => fileInputRef.current?.click()} className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white">Choose another</button>
                    <button type="button" onClick={removePhoto} className="inline-flex items-center gap-1 rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white"><Trash2 size={13} /> Remove</button>
                  </div>
                </div>
              ) : (
                <div className="flex min-h-36 flex-col items-center justify-center text-center">
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white text-brand shadow-sm"><Camera size={23} /></span>
                  <p className="mt-3 font-extrabold">Add a photo of the issue</p>
                  <div className="mt-4 flex flex-wrap justify-center gap-2">
                    <button type="button" onClick={openCamera} className="inline-flex items-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-700"><Camera size={15} /> Take Photo</button>
                    <button type="button" onClick={() => fileInputRef.current?.click()} className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"><Upload size={15} /> Choose from Gallery</button>
                  </div>
                </div>
              )}
            </div>
            {cameraError && <p role="alert" className="mt-2 text-xs font-semibold text-rose-700">{cameraError}</p>}
            {errors.photo && <p className="mt-2 text-xs font-semibold text-rose-700">{errors.photo}</p>}
          </div>

          {cameraOpen && (
            <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-950 p-3">
              <div className="mb-2 flex items-center justify-between text-sm font-bold text-white">
                <span>Camera preview</span>
                <button type="button" onClick={stopCamera} aria-label="Close camera" className="rounded-lg p-1 hover:bg-slate-800"><X size={18} /></button>
              </div>
              <video ref={videoRef} autoPlay playsInline className="max-h-72 w-full rounded-xl bg-black object-contain" />
              <button type="button" onClick={capturePhoto} className="mt-3 w-full rounded-xl bg-blue-600 px-4 py-3 text-sm font-extrabold text-white hover:bg-blue-700">Capture Photo</button>
            </div>
          )}

          <div className="mt-5">
            <LocationPicker key={locationKey} onLocationChange={handleLocationChange} />
            {selectedLocation && <p className="mt-2 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800">Location selected successfully.</p>}

            <label htmlFor="manual-location" className="mt-4 block text-sm font-extrabold">Or enter a street address / landmark</label>
            <input
              id="manual-location"
              type="text"
              value={manualLocation}
              onChange={(event) => {
                setManualLocation(event.target.value)
                if (event.target.value.trim() || selectedLocation) {
                  setErrors((previous) => ({ ...previous, location: '' }))
                }
              }}
              placeholder="Street address, landmark or neighborhood"
              className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-ink outline-none transition placeholder:text-slate-400 focus:border-brand focus:ring-4 focus:ring-blue-100"
              aria-invalid={Boolean(errors.location)}
              aria-describedby={errors.location ? 'location-error' : undefined}
            />
            {errors.location && <p id="location-error" className="mt-2 text-xs font-semibold text-rose-700">{errors.location}</p>}
          </div>

          <div className="mt-5">
            <label htmlFor="issue-category" className="text-sm font-extrabold">Issue category <span className="text-rose-600">*</span></label>
            <select
              id="issue-category"
              value={category}
              onChange={(event) => {
                setCategory(event.target.value)
                if (event.target.value) setErrors((previous) => ({ ...previous, category: '' }))
              }}
              className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-brand focus:ring-4 focus:ring-blue-100"
              aria-invalid={Boolean(errors.category)}
              aria-describedby={errors.category ? 'category-error' : undefined}
            >
              <option value="">Select a category</option>
              {categories.map((option) => <option key={option} value={option}>{option}</option>)}
            </select>
            {errors.category && <p id="category-error" className="mt-2 text-xs font-semibold text-rose-700">{errors.category}</p>}
          </div>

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
              placeholder="Describe the issue and where it is affecting the neighborhood…"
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
            disabled={submitting}
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-blue-200 transition hover:bg-blue-700 disabled:cursor-wait disabled:opacity-60"
          >
            <ClipboardList size={17} /> {submitting ? 'Saving report…' : 'Submit Report'}
          </button>
          <p className="mt-3 text-center text-xs leading-5 text-slate-500">Reports are stored locally in this browser for this prototype.</p>
        </form>
      </div>
    </section>
  )
}

export default IssueReportForm;
