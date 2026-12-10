import { supabase } from '../lib/supabaseClient'
import { resolveDepartment } from '../config/departmentRouting'

function mapComplaintRow(row) {
  return {
    dbId: row.id,
    id: row.complaint_number,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    category: row.category,
    severity: row.severity,
    department: row.department,
    aiConfidence: row.ai_confidence,
    aiFallbackUsed: row.ai_fallback_used,
    description: row.description,
    photo: row.image_url,
    citizenId: row.citizen_id,
    reportedBy: row.citizen?.email ?? '',
    reportedByName: row.citizen?.full_name ?? '',
    assignedTo: row.assignee?.email ?? '',
    assignedToId: row.assigned_to ?? null,
    location: {
      latitude: row.latitude,
      longitude: row.longitude,
      manualDescription: row.location,
      source: row.location_source,
    },
    updates: (row.complaint_updates || []).map((u) => ({
      id: u.id,
      oldStatus: u.old_status,
      newStatus: u.new_status,
      remarks: u.remarks,
      createdAt: u.created_at,
    })),
    resolutionPhotos: (row.resolution_photos || []).map((p) => ({
      id: p.id,
      imageUrl: p.image_url,
      notes: p.notes,
      createdAt: p.created_at,
    })),
  }
}

const COMPLAINT_SELECT = `
  *,
  citizen:profiles!complaints_citizen_id_fkey(email, full_name),
  assignee:profiles!complaints_assigned_to_fkey(email, full_name),
  complaint_updates(id, old_status, new_status, remarks, created_at),
  resolution_photos(id, image_url, notes, created_at)
`

export async function createComplaint({
  citizenId,
  imageUrl,
  category,
  severity = 'medium',
  department,
  description,
  latitude = null,
  longitude = null,
  location = '',
  locationSource = 'manual',
  aiConfidence = 0,
  aiFallbackUsed = false,
}) {
  const resolvedDept = department || resolveDepartment(category)

  const { data, error } = await supabase
    .from('complaints')
    .insert({
      citizen_id: citizenId,
      image_url: imageUrl,
      category,
      severity,
      department: resolvedDept,
      description: description.trim(),
      latitude,
      longitude,
      location: location.trim(),
      location_source: locationSource,
      ai_confidence: aiConfidence,
      ai_fallback_used: aiFallbackUsed,
    })
    .select(COMPLAINT_SELECT)
    .single()

  if (error) throw new Error(error.message)
  return mapComplaintRow(data)
}

export async function listAllComplaints() {
  const { data, error } = await supabase
    .from('complaints')
    .select(COMPLAINT_SELECT)
    .order('created_at', { ascending: false })

  if (error) throw new Error(error.message)
  return (data || []).map(mapComplaintRow)
}

export async function listMyComplaints(citizenId) {
  const { data, error } = await supabase
    .from('complaints')
    .select(COMPLAINT_SELECT)
    .eq('citizen_id', citizenId)
    .order('created_at', { ascending: false })

  if (error) throw new Error(error.message)
  return (data || []).map(mapComplaintRow)
}

export async function listDepartmentComplaints(department) {
  const { data, error } = await supabase
    .from('complaints')
    .select(COMPLAINT_SELECT)
    .eq('department', department)
    .order('created_at', { ascending: false })

  if (error) throw new Error(error.message)
  return (data || []).map(mapComplaintRow)
}

export async function updateComplaintStatus({
  dbId,
  officialId,
  oldStatus,
  newStatus,
  remarks = '',
  resolutionImageUrl = '',
}) {
  const { data, error } = await supabase
    .from('complaints')
    .update({
      status: newStatus,
      assigned_to: officialId,
    })
    .eq('id', dbId)
    .select(COMPLAINT_SELECT)
    .single()

  if (error) throw new Error(error.message)

  const { error: logError } = await supabase
    .from('complaint_updates')
    .insert({
      complaint_id: dbId,
      updated_by: officialId,
      old_status: oldStatus,
      new_status: newStatus,
      remarks: remarks.trim(),
    })

  if (logError) throw new Error(logError.message)

  if (resolutionImageUrl) {
    const { error: photoError } = await supabase
      .from('resolution_photos')
      .insert({
        complaint_id: dbId,
        uploaded_by: officialId,
        image_url: resolutionImageUrl,
        notes: remarks.trim(),
      })

    if (photoError) throw new Error(photoError.message)
  }

  return mapComplaintRow(data)
}