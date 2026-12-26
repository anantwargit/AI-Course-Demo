import { useEffect, useRef, useState } from 'react'
import { faqs as builtInFaqs, getReply, greeting } from './demoData.js'
import { loadFaqs } from './supabase.js'

export default function App() {
  const [faqs, setFaqs] = useState(builtInFaqs)
  const [source, setSource] = useState('Built-in demo FAQs')
  const [messages, setMessages] = useState([{ from: 'bot', text: greeting }])
  const [draft, setDraft] = useState('')
  const listRef = useRef(null)

  // Try Supabase once when the page opens. If it fails, keep the built-in FAQs.
  useEffect(() => {
    loadFaqs().then((rows) => {
      if (!rows) return
      setFaqs(rows)
      setSource('FAQs loaded from Supabase')
    })
  }, [])

  // Scroll the chat to the newest message.
  useEffect(() => {
    listRef.current.scrollTop = listRef.current.scrollHeight
  }, [messages])

  // Add the visitor's message, followed by the prewritten reply.
  function send(text) {
    const message = text.trim()
    if (!message) return
    setMessages((current) => [
      ...current,
      { from: 'user', text: message },
      { from: 'bot', text: getReply(message, faqs) },
    ])
  }

  function handleSubmit(event) {
    event.preventDefault()
    send(draft)
    setDraft('')
  }

  return (
    <div className="page">
      <header>
        <strong className="brand">Sahaay</strong>
        <span className="demo-label">Demo data</span>
      </header>

      <main>
        <h1>How can we help?</h1>
        <p className="intro">Pick a common question, or type your own in the chat.</p>
        <p className="source">{source}</p>

        <section className="cards" aria-label="Common questions">
          {faqs.map((faq) => (
            <article className="card" key={faq.question}>
              <h2>{faq.question}</h2>
              <p>{faq.answer}</p>
              <button
                type="button"
                aria-label={`Ask in chat: ${faq.question}`}
                onClick={() => send(faq.question)}
              >
                Ask in chat
              </button>
            </article>
          ))}
          {faqs.length === 0 && <p>No published FAQs yet.</p>}
        </section>

        <section className="chat" aria-labelledby="chat-title">
          <h2 id="chat-title">Support chat</h2>
          <p className="note">Prewritten replies, not live AI</p>

          <ul ref={listRef} aria-live="polite">
            {messages.map((message, index) => (
              <li key={index} className={message.from}>{message.text}</li>
            ))}
          </ul>

          <form onSubmit={handleSubmit}>
            <input
              aria-label="Your message"
              placeholder="Type your message"
              autoComplete="off"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
            />
            <button type="submit" disabled={!draft.trim()}>Send</button>
          </form>
        </section>
      </main>

      <footer>Classroom demo. All orders and answers are fictional.</footer>
    </div>
  )
}
