// Works out each reply. No AI here: it looks up sample records and
// matches keywords to the answers saved in Supabase.
import { faqs as builtInFaqs } from './demoData.js'

// How each kind of sample record is found, described and shown as a table.
const recordTypes = {
  orders: {
    id: 'order_number',
    name: 'item',
    describe: (r) => `${r.order_number} (${r.item}): ${r.status}. ${r.delivery}.`,
    columns: { order_number: 'Order', item: 'Item', status: 'Status', delivery: 'Delivery' },
  },
  complaints: {
    id: 'ticket_number',
    name: 'issue',
    describe: (r) =>
      `${r.ticket_number} (${r.issue}): ${r.status}, ${r.priority.toLowerCase()} priority. ${r.next_step}.`,
    columns: { ticket_number: 'Ticket', issue: 'Issue', status: 'Status', next_step: 'Next step' },
  },
  competitors: {
    id: 'name',
    name: 'name',
    describe: (r) =>
      `${r.name}: average price ₹${r.average_price}, delivery in ${days(r.delivery_days)}, rated ${r.rating} out of 5. Known for: ${r.strength.toLowerCase()}.`,
    columns: {
      name: 'Store',
      average_price: 'Average price',
      delivery_days: 'Delivery',
      rating: 'Rating',
      strength: 'Known for',
    },
  },
}

const days = (n) => `${n} ${n === 1 ? 'day' : 'days'}`
const format = { average_price: (v) => `₹${v}`, delivery_days: days, rating: (v) => `${v} / 5` }

const smallWords = ['what', 'when', 'where', 'which', 'does', 'have', 'your', 'with', 'this', 'that']

// General help answers from the FAQs; other agents have their own answers.
export function getAnswers(agent, data) {
  if (agent.id !== 'general') return data.responses.filter((r) => r.agent_id === agent.id)
  return data.faqs.map((faq) => ({
    prompt: faq.question,
    response: faq.answer,
    keywords: [
      ...(faq.question.toLowerCase().match(/[a-z]{4,}/g) ?? []).filter((w) => !smallWords.includes(w)),
      ...(builtInFaqs.find((item) => item.question === faq.question)?.keywords ?? []),
    ],
  }))
}

// "deliver" also matches "delivery"; very short words must match exactly.
function hasKeyword(text, keyword) {
  const word = keyword.toLowerCase().replace(/[^a-z0-9 ]/g, '')
  return word !== '' && new RegExp(`\\b${word}${word.length < 4 ? '\\b' : ''}`).test(text)
}

function findAnswer(text, answers) {
  const exact = answers.find((a) => a.prompt.toLowerCase() === text)
  if (exact) return exact
  const score = (a) => new Set(a.keywords.filter((k) => hasKeyword(text, k))).size
  // The first answer is the broadest, so use it only if nothing else matches.
  const [first, ...rest] = answers
  const best = rest.reduce((top, a) => (score(a) > (top ? score(top) : 0) ? a : top), null)
  return best ?? (first && score(first) > 0 ? first : null)
}

function findRecord(text, type, records) {
  return records.find(
    (r) => text.includes(r[type.id].toLowerCase()) || text.includes(r[type.name].toLowerCase()),
  )
}

function buildTable(answer, type, records) {
  const rows = records.filter((r) => !answer.status_filter || r.status === answer.status_filter)
  if (answer.sort_by) {
    const direction = answer.sort_by === 'rating' ? -1 : 1 // highest rating first
    rows.sort((a, b) => direction * (a[answer.sort_by] - b[answer.sort_by]))
  }
  return {
    headings: Object.values(type.columns),
    rows: rows.map((r) => Object.keys(type.columns).map((c) => format[c]?.(r[c]) ?? r[c])),
  }
}

// Returns { text, table } or null if this agent has nothing to say.
function answerAs(agent, text, data) {
  const type = recordTypes[agent.data_source]
  const records = type ? data.records[agent.data_source] : []

  const record = type && findRecord(text, type, records)
  if (record) return { text: type.describe(record) }

  const answer = findAnswer(text, getAnswers(agent, data))
  if (!answer) return null
  if (!answer.show_records || !type) return { text: answer.response }
  const table = buildTable(answer, type, records)
  return table.rows.length ? { text: answer.response, table } : { text: 'No sample records match that right now.' }
}

export function getReply(message, agent, data) {
  const text = message.trim().toLowerCase()

  // An order or complaint number that isn't in the sample records.
  const number = text.match(/\b(demo|cmp)-?\d+\b/)?.[0]
  const known = ['orders', 'complaints'].some((name) => findRecord(text, recordTypes[name], data.records[name]))
  if (number && !known) {
    return { text: `I can’t find ${number.toUpperCase()} in the sample records. Check the number, or try a suggestion.` }
  }

  const own = answerAs(agent, text, data)
  if (own && !(number && !mentionsOwnRecord(agent, text, data))) return own

  const other = data.agents.find((a) => a.id !== agent.id && answerAs(a, text, data))
  if (other) return { text: `That’s one for ${other.name}. Choose it in the message box, then ask again.` }
  return own ?? { text: 'Sorry, I only know a few demo answers. Try one of the suggestions.' }
}

function mentionsOwnRecord(agent, text, data) {
  const type = recordTypes[agent.data_source]
  return Boolean(type && findRecord(text, type, data.records[agent.data_source]))
}
