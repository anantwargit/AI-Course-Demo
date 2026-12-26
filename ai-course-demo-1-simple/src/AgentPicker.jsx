import { useEffect, useRef, useState } from 'react'

const icons = {
  general: 'M4 5h16v11H9l-5 4z',
  orders: 'M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8',
  complaints: 'M5 21V4h13l-3 4.500 3 4.500H5',
  competitors: 'M5 20v-7M12 20V4M19 20v-11',
}

export function AgentIcon({ id }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d={icons[id] ?? icons.general} />
    </svg>
  )
}

// The agent menu inside the message box.
export default function AgentPicker({ agents, agent, onPick }) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef(null)
  const buttonRef = useRef(null)
  const menuRef = useRef(null)

  useEffect(() => {
    if (!open) return
    menuRef.current.querySelector('[aria-checked="true"]')?.focus()
    menuRef.current.scrollIntoView({ block: 'nearest' })
    const closeOutside = (event) => !rootRef.current.contains(event.target) && setOpen(false)
    document.addEventListener('pointerdown', closeOutside)
    return () => document.removeEventListener('pointerdown', closeOutside)
  }, [open])

  function handleKeys(event) {
    if (event.key === 'Tab') return setOpen(false)
    if (event.key === 'Escape') {
      event.stopPropagation()
      setOpen(false)
      return buttonRef.current.focus()
    }
    const items = [...menuRef.current.children]
    const at = items.indexOf(document.activeElement)
    const next = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: items.length - 1 }[event.key]
    if (next === undefined) return
    event.preventDefault()
    items.at(next % items.length).focus()
  }

  return (
    <div className="picker" ref={rootRef}>
      <button
        type="button"
        ref={buttonRef}
        className="picker-button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <AgentIcon id={agent.id} />
        <span className="visually-hidden">Agent: </span>
        {agent.name}
        <svg className="icon chevron" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10l5 5 5-5" /></svg>
      </button>
      {open && (
        <div className="menu" role="menu" aria-label="Choose an agent" ref={menuRef} onKeyDown={handleKeys}>
          {agents.map((item) => (
            <button
              type="button"
              key={item.id}
              role="menuitemradio"
              aria-checked={item.id === agent.id}
              tabIndex={-1}
              onClick={() => { setOpen(false); onPick(item.id) }}
            >
              <AgentIcon id={item.id} />
              <span><strong>{item.name}</strong><small>{item.description}</small></span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
