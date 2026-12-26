// DEMO DATA ONLY. Everything here is made up for a classroom demo.
// Try editing the text below and saving: the website updates by itself.

export const greeting =
  "Hi, I'm the Sahaay demo assistant. Type a question or pick a card."

// "keywords" are the words the chat looks for in a message.
export const faqs = [
  {
    question: 'Where is my order?',
    answer: 'Demo order #DEMO-1042 is on its way and should arrive in 2 to 3 days.',
    keywords: ['order', 'track', 'parcel', 'package'],
  },
  {
    question: 'How do I get a refund?',
    answer: 'In this demo, you can return an item within 30 days for a full refund.',
    keywords: ['refund', 'return', 'money back'],
  },
  {
    question: 'How do I change my address?',
    answer: 'In this demo, you can change your address any time before the item ships.',
    keywords: ['address', 'moving', 'moved'],
  },
]

const fallback =
  'Sorry, this demo only knows the questions on the cards. Try one of those.'

const smallWords = ['what', 'when', 'where', 'which', 'does', 'have', 'your', 'with', 'this', 'that']

// Words to look for: the longer words in the question itself, plus any
// keywords listed above for the same question.
function getKeywords(faq) {
  const words = faq.question.toLowerCase().match(/[a-z]{4,}/g) ?? []
  const extra = faqs.find((item) => item.question === faq.question)?.keywords ?? []
  return [...new Set([...words, ...extra])].filter((word) => !smallWords.includes(word))
}

// No AI here: find the FAQ with the most keywords in the message.
// faqList is whatever is on the cards: from Supabase, or the built-in ones.
export function getReply(message, faqList) {
  const text = message.trim().toLowerCase()
  const exact = faqList.find((faq) => faq.question.toLowerCase() === text)
  if (exact) return exact.answer

  let best = null
  let bestScore = 0
  for (const faq of faqList) {
    const score = getKeywords(faq).filter((word) => text.includes(word)).length
    if (score > bestScore) {
      best = faq
      bestScore = score
    }
  }
  return best ? best.answer : fallback
}
