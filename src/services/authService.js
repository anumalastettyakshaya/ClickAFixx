import { supabase } from '../lib/supabaseClient'
import { getProfile } from './profileService'

export async function signUpCitizen({ name, email, password }) {
  const { data, error } = await supabase.auth.signUp({
    email: email.trim().toLowerCase(),
    password,
    options: {
      data: { full_name: name.trim() },
    },
  })

  if (error) throw new Error(error.message)
  if (!data.user) throw new Error('Signup succeeded, please verify your email to continue.')
  if (!data.session) return { user: null, needsEmailConfirmation: true }

  const profile = await getProfile(data.user.id)
  return { user: profile, needsEmailConfirmation: false }
}

export async function signInUser({ email, password }) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password,
  })

  if (error) throw new Error(error.message)
  return getProfile(data.user.id)
}

export async function signOutUser() {
  const { error } = await supabase.auth.signOut()
  if (error) throw new Error(error.message)
}

export async function getCurrentUserProfile() {
  const { data: { session }, error } = await supabase.auth.getSession()
  if (error) throw new Error(error.message)
  if (!session?.user) return null
  return getProfile(session.user.id)
}