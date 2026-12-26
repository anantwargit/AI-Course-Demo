import { useRef } from 'react'
import { sampleProfile } from './profile.js'

const initials = (name) =>
  name.trim().split(/\s+/).slice(0, 2).map((word) => [...word][0]).join('').toUpperCase()

function Avatar({ name }) {
  return (
    <span className="avatar" aria-hidden="true">
      {initials(name) || (
        <svg className="icon" viewBox="0 0 24 24"><path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 3.500-6 8-6s8 2 8 6" /></svg>
      )}
    </span>
  )
}

function Choice({ label, value, options, onChange }) {
  return (
    <label className="row">
      <span>{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        {options.map(([id, text]) => <option key={id} value={id}>{text}</option>)}
      </select>
    </label>
  )
}

// The profile button in the header, and the panel it opens.
export default function Profile({ profile, agents, onChange }) {
  const dialogRef = useRef(null)
  const set = (field) => (value) => onChange({ ...profile, [field]: value })
  const detail = (field, label, type = 'text') => (
    <label className="row">
      <span>{label}</span>
      <input type={type} value={profile[field]} maxLength="60" autoComplete="off"
        onChange={(event) => set(field)(event.target.value)} />
    </label>
  )

  return (
    <>
      <button type="button" className="profile-button" aria-label="Your profile and preferences"
        aria-haspopup="dialog" onClick={() => dialogRef.current.showModal()}>
        <Avatar name={profile.name} />
      </button>

      <dialog ref={dialogRef} className="profile" aria-labelledby="profile-title"
        onClick={(event) => event.target === dialogRef.current && dialogRef.current.close()}>
        <div className="profile-body">
          <div className="profile-top">
            <Avatar name={profile.name} />
            <div>
              <h2 id="profile-title">{profile.name.trim() || 'Your profile'}</h2>
              <p>{profile.email}</p>
            </div>
          </div>

          <h3>Details</h3>
          {detail('name', 'Name')}
          {detail('email', 'Email', 'email')}
          {detail('city', 'City')}

          <h3>Preferences</h3>
          <Choice label="Start new chats with" value={profile.startAgent} onChange={set('startAgent')}
            options={agents.map((a) => [a.id, a.name])} />
          <Choice label="Appearance" value={profile.appearance} onChange={set('appearance')}
            options={[['light', 'Light'], ['dark', 'Dark']]} />
          <Choice label="Text size" value={profile.textSize} onChange={set('textSize')}
            options={[['standard', 'Standard'], ['large', 'Large']]} />
          <label className="row">
            <span>Show suggested questions</span>
            <input type="checkbox" checked={profile.showSuggestions}
              onChange={(event) => set('showSuggestions')(event.target.checked)} />
          </label>

          <p className="hint">Sample profile, not a real account. Changes save only in this browser.</p>
          <div className="profile-actions">
            <button type="button" onClick={() => onChange(sampleProfile)}>Reset to sample</button>
            <button type="button" className="done" onClick={() => dialogRef.current.close()}>Done</button>
          </div>
        </div>
      </dialog>
    </>
  )
}
