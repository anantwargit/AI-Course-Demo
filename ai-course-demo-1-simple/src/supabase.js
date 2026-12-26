import { createClient } from '@supabase/supabase-js'

// Public settings from .env.local. Never use a secret or service_role key here.
const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

// Reads the published FAQs. Returns null if Supabase isn't set up or can't be
// reached, so the page can keep showing its built-in demo FAQs.
export async function loadFaqs() {
  if (!url || !key) return null
  try {
    const { data, error } = await createClient(url, key)
      .from('faq_entries')
      .select('id, question, answer')
      .order('id')
    if (error) throw error
    return data
  } catch (error) {
    console.warn('Using built-in demo FAQs. Supabase said:', error.message)
    return null
  }
}
