import { supabase } from '../lib/supabaseClient'

export async function getProfile(userId) {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, email, full_name, role, department, created_at')
    .eq('id', userId)
    .single()

  if (error) throw new Error(error.message)
  return {
    id: data.id,
    email: data.email,
    name: data.full_name,
    role: data.role,
    department: data.department,
  }
}

export async function updateProfileName(userId, fullName) {
  const { data, error } = await supabase
    .from('profiles')
    .update({ full_name: fullName.trim() })
    .eq('id', userId)
    .select('id, email, full_name, role, department')
    .single()

  if (error) throw new Error(error.message)
  return {
    id: data.id,
    email: data.email,
    name: data.full_name,
    role: data.role,
    department: data.department,
  }
}