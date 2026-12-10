import { supabase } from '../lib/supabaseClient'

const BUCKET = 'complaint-images'
const ALLOWED_TYPES = ['image/jpeg', 'image/png']
const MAX_BYTES = 5 * 1024 * 1024

export async function uploadIssuePhoto(file, userId, folder = 'complaints') {
  if (!file) throw new Error('No image file provided.')
  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new Error('Only JPG and PNG images are allowed.')
  }
  if (file.size > MAX_BYTES) {
    throw new Error('Image size must be 5 MB or less.')
  }

  const ext = file.type === 'image/png' ? 'png' : 'jpg'
  const fileName = `${crypto.randomUUID()}.${ext}`
  const filePath = `${folder}/${userId}/${fileName}`

  const { error: uploadError } = await supabase.storage
    .from(BUCKET)
    .upload(filePath, file, { contentType: file.type, upsert: false })

  if (uploadError) throw new Error(uploadError.message)

  const { data } = supabase.storage.from(BUCKET).getPublicUrl(filePath)
  return { path: filePath, publicUrl: data.publicUrl }
}