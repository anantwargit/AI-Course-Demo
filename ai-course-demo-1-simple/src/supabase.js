import { createClient } from '@supabase/supabase-js'

// Public settings from .env.local. Never use a secret or service_role key here.
const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
const supabase = url && key ? createClient(url, key) : null

async function read(table, columns, orderBy) {
  const { data, error } = await supabase.from(table).select(columns).order(orderBy)
  if (error) throw error
  return data
}

// Both loaders return null if Supabase isn't set up or can't be reached,
// so the page can keep using its built-in demo data.
async function attempt(load) {
  if (!supabase) return null
  try {
    return await load()
  } catch (error) {
    console.warn('Using built-in demo data. Supabase said:', error.message)
    return null
  }
}

export const loadFaqs = () => attempt(() => read('faq_entries', 'id, question, answer', 'id'))

export const loadAgentData = () =>
  attempt(async () => {
    const [agents, responses, orders, complaints, competitors] = await Promise.all([
      read('agents', 'id, name, description, heading, placeholder, data_source', 'sort_order'),
      read(
        'agent_responses',
        'agent_id, prompt, response, keywords, show_records, status_filter, sort_by',
        'id',
      ),
      read('demo_orders', '*', 'order_number'),
      read('demo_complaints', '*', 'ticket_number'),
      read('demo_competitors', '*', 'name'),
    ])
    if (agents.length === 0) throw new Error('there are no published agents')
    return { agents, responses, records: { orders, complaints, competitors } }
  })
