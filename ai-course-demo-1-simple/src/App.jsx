import { useEffect, useRef, useState } from 'react'
import AgentPicker, { AgentIcon } from './AgentPicker.jsx'
import NewYear from './NewYear.jsx'
import Profile from './Profile.jsx'
import { faqs } from './demoData.js'
import builtInAgents from './demoAgents.json'
import { loadProfile, saveProfile } from './profile.js'
import { getAnswers, getReply } from './replies.js'
import { loadAgentData, loadFaqs } from './supabase.js'

const BRAND = 'Anant’s demo Assistance'
const REPLY_DELAY = 700 // a short pause, so replies feel like a conversation

// "Anant" means endless, so the logo is an infinity loop.
const Logo = () => <img className="logo" src="/favicon.svg" alt="" width="32" height="32" />

export default function App() {
  const [data, setData] = useState({ faqs, ...builtInAgents })
  const [source, setSource] = useState('Built-in demo data')
  const [chats, setChats] = useState([]) // newest first; kept until the page is refreshed
  const [chatId, setChatId] = useState(null) // null means the welcome screen
  const [profile, setProfile] = useState(loadProfile)
  const [agentId, setAgentId] = useState(profile.startAgent)
  const [draft, setDraft] = useState('')
  const [replyingIn, setReplyingIn] = useState(null)
  const [sidebarOpen, setSidebarOpen] = useState(false) // phones only
  const inputRef = useRef(null)
  const logRef = useRef(null)

  const agent = data.agents.find((a) => a.id === agentId) ?? data.agents[0]
  const chat = chats.find((c) => c.id === chatId)
  const messages = chat?.messages ?? []
  const busy = replyingIn !== null

  // Load everything from Supabase once. Anything that fails stays built-in.
  useEffect(() => {
    Promise.all([loadFaqs(), loadAgentData()]).then(([liveFaqs, liveAgents]) => {
      setData((current) => ({ ...current, ...(liveFaqs && { faqs: liveFaqs }), ...liveAgents }))
      if (liveFaqs && liveAgents) setSource('Loaded from Supabase')
      else if (liveFaqs) setSource('FAQs from Supabase, agents from built-in demo data')
      else if (liveAgents) setSource('Agents from Supabase, FAQs from built-in demo data')
    })
  }, [])

  // Save the profile, and apply its appearance and text size to the whole page.
  useEffect(() => {
    saveProfile(profile)
    document.documentElement.dataset.appearance = profile.appearance
    document.documentElement.dataset.textSize = profile.textSize
  }, [profile])

  // Keep the newest message in view.
  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight
  }, [chatId, messages.length, replyingIn])

  // Let the message box grow with the text.
  useEffect(() => {
    inputRef.current.style.height = 'auto'
    inputRef.current.style.height = `${inputRef.current.scrollHeight}px`
  }, [draft])

  function addMessage(id, message) {
    setChats((all) => all.map((c) => (c.id === id ? { ...c, messages: [...c.messages, message] } : c)))
  }

  function send(text) {
    const question = text.trim()
    if (!question || busy) return
    const id = chatId ?? Date.now()
    if (chatId === null) {
      setChats((all) => [{ id, title: question, agentId: agent.id, messages: [] }, ...all])
      setChatId(id)
    }
    addMessage(id, { from: 'user', text: question })
    setReplyingIn(id)
    setTimeout(() => {
      addMessage(id, { from: 'assistant', agent, ...getReply(question, agent, data) })
      setReplyingIn(null)
    }, REPLY_DELAY)
    inputRef.current.focus()
  }

  function submit(event) {
    event.preventDefault()
    if (busy || !draft.trim()) return
    send(draft)
    setDraft('')
  }

  // Enter sends; Shift+Enter starts a new line.
  function handleKeys(event) {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) submit(event)
  }

  function pickAgent(id) {
    setAgentId(id)
    setChats((all) => all.map((c) => (c.id === chatId ? { ...c, agentId: id } : c)))
    inputRef.current.focus()
  }

  function changeProfile(next) {
    // On the welcome screen, a new starting agent applies straight away.
    if (!chat && next.startAgent !== profile.startAgent) setAgentId(next.startAgent)
    setProfile(next)
  }

  function openChat(target) {
    setChatId(target?.id ?? null)
    setAgentId(target?.agentId ?? profile.startAgent)
    setDraft('')
    setSidebarOpen(false)
    inputRef.current.focus()
  }

  const asked = messages.filter((m) => m.from === 'user').map((m) => m.text)
  const suggestions = getAnswers(agent, data).filter((a) => !asked.includes(a.prompt))
  const chips = profile.showSuggestions && suggestions.length > 0 && (
    <div className="chips" role="group" aria-label={`Suggestions for ${agent.name}`}>
      {suggestions.map((a) => (
        <button type="button" key={a.prompt} disabled={busy} onClick={() => send(a.prompt)}>{a.prompt}</button>
      ))}
    </div>
  )

  return (
    <div className="app" onKeyDown={(event) => event.key === 'Escape' && setSidebarOpen(false)}>
      {sidebarOpen && <div className="shade" onClick={() => setSidebarOpen(false)} />}
      <aside id="sidebar" className={sidebarOpen ? 'open' : ''} aria-label="Chats">
        <div className="brand"><Logo /><span>{BRAND}</span></div>
        <button type="button" className="new-chat" onClick={() => openChat(null)}>
          <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
          New chat
        </button>
        <h2>Recent chats</h2>
        {chats.length === 0 && <p className="hint">Your chats appear here until you refresh the page.</p>}
        <ul>
          {chats.map((c) => (
            <li key={c.id}>
              <button type="button" aria-current={c.id === chatId || undefined} onClick={() => openChat(c)}>
                <AgentIcon id={c.agentId} /><span>{c.title}</span>
              </button>
            </li>
          ))}
        </ul>
      </aside>

      <div className="stage">
        <header>
          <button
            type="button"
            className="menu-button"
            aria-label="Chats"
            aria-controls="sidebar"
            aria-expanded={sidebarOpen}
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h10" /></svg>
          </button>
          <span className="header-brand">{BRAND}</span>
          <NewYear onStart={() => inputRef.current.focus()} />
          <Profile profile={profile} agents={data.agents} onChange={changeProfile} />
        </header>

        <main className={chat ? 'chatting' : 'welcome'}>
          {chat ? (
            <div className="log" ref={logRef} role="log" aria-label="Conversation" tabIndex="0">
              <div className="thread">
                {messages.map((message, index) => <Message key={index} {...message} />)}
                {replyingIn === chatId && (
                  <div className="message assistant">
                    <Logo />
                    <div className="typing"><span className="visually-hidden">Replying</span><i /><i /><i /></div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <h1>{agent.heading}</h1>
          )}

          {chat && chips}

          <form onSubmit={submit}>
            <textarea
              ref={inputRef}
              rows="1"
              aria-label="Your message"
              placeholder={agent.placeholder}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={handleKeys}
            />
            <div className="tools">
              <AgentPicker agents={data.agents} agent={agent} onPick={pickAgent} />
              <button type="submit" className="send" aria-label="Send" disabled={!draft.trim() || busy}>
                <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6" /></svg>
              </button>
            </div>
          </form>

          {!chat && chips}
        </main>

        <footer>Demo with fictional data and prewritten answers. {source}.</footer>
      </div>
    </div>
  )
}

function Message({ from, text, agent, table }) {
  if (from === 'user') {
    return <div className="message user"><p><span className="visually-hidden">You: </span>{text}</p></div>
  }
  return (
    <div className="message assistant">
      <Logo />
      <div className="answer">
        <strong>{agent.name}</strong>
        <p>{text}</p>
        {table && (
          <div className="table" tabIndex="0" role="region" aria-label="Sample records">
            <table>
              <thead><tr>{table.headings.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
              <tbody>
                {table.rows.map((row) => (
                  <tr key={row[0]}>{row.map((cell, i) => <td key={i}>{cell}</td>)}</tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
