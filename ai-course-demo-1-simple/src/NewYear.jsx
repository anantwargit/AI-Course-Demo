import { useRef } from 'react'

// In December we greet the coming year; otherwise the current one.
const today = new Date()
const year = today.getFullYear() + (today.getMonth() === 11 ? 1 : 0)

function Burst({ x, y, size, color, delay = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <g className="burst" stroke={color} fill={color} style={{ animationDelay: `${delay}s` }}>
        {Array.from({ length: 12 }, (_, i) => (
          <g key={i} transform={`rotate(${i * 30})`}>
            <line y1={i % 2 ? -8 : -6} y2={i % 2 ? -13 : -16} />
            <circle cy={i % 2 ? -17 : -21} r="1.500" stroke="none" />
          </g>
        ))}
      </g>
    </g>
  )
}

// Fireworks over a small city at night.
function NightSky() {
  return (
    <svg className="night-sky" viewBox="0 0 360 120" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <Burst x="62" y="44" size="1.500" color="#ffb526" />
      <Burst x="150" y="32" size="0.900" color="#ff8f70" delay={0.3} />
      <Burst x="226" y="52" size="1.200" color="#8fe0d8" delay={0.15} />
      <Burst x="308" y="36" size="1.400" color="#ffb526" delay={0.45} />
      <path fill="#07333a" d="M0 120V96h18V84h20v14h14V76h8l5-10 5 10h8v24h16V88h24v14h12V80h22v18h18V90h14V72h20v24h16V86h26v14h14V78h8l6-12 6 12h8v20h18V88h22v12H360v20z" />
      <path stroke="#ffd98a" strokeWidth="3" strokeDasharray="3 9" d="M22 92h14M58 84h18M106 95h18M148 88h18M198 80h14M234 93h20M276 86h20M322 95h16" />
    </svg>
  )
}

// The same scene in a wide, short strip, with room for text in the middle.
function BannerArt() {
  return (
    <svg className="night-sky" viewBox="0 0 330 52" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <Burst x="30" y="22" size="0.850" color="#ffb526" />
      <Burst x="65" y="17" size="0.550" color="#ff8f70" delay={0.3} />
      <Burst x="266" y="18" size="0.600" color="#8fe0d8" delay={0.15} />
      <Burst x="301" y="22" size="0.850" color="#ffb526" delay={0.45} />
      <path fill="#07333a" d="M0 52v-7h14v-4h12v5h16v-7h10v6h22v-4h14v5h24v-3h20v3h34v-4h18v4h26v-5h16v5h22v-7h12v6h18v-4h14v5h18v-3H330v9z" />
    </svg>
  )
}

// The New Year banner in the header, and the message it opens.
export default function NewYear({ onStart }) {
  const dialogRef = useRef(null)

  function start() {
    dialogRef.current.close()
    onStart()
  }

  return (
    <>
      <button type="button" className="new-year" aria-haspopup="dialog" onClick={() => dialogRef.current.showModal()}>
        <BannerArt />
        <span>Happy New Year {year}</span>
      </button>

      <dialog ref={dialogRef} className="greeting" aria-labelledby="new-year-title"
        onClick={(event) => event.target === dialogRef.current && dialogRef.current.close()}>
        <div className="greeting-card">
          <NightSky />
          <h2 id="new-year-title">Happy New Year {year}!</h2>
          <p>Wishing you a bright start and quick answers all year long.</p>
          <button type="button" className="start" onClick={start}>Start a conversation</button>
          <button type="button" className="later" onClick={() => dialogRef.current.close()}>Close</button>
        </div>
      </dialog>
    </>
  )
}
