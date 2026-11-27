import { useEffect, useState } from 'react'
import MiniSite from './MiniSite.jsx'

/**
 * Ο υπολογιστής μέσα στην οθόνη: εκκίνηση, επιφάνεια εργασίας, γραμμή εργασιών
 * και δύο «παράθυρα» — ο browser με το website και ένα σημειωματάριο.
 */

const BOOT_MS = 1600
const NOTES_KEY = 'nick.desk.notes'

const APPS = {
  browser: { title: 'Browser — atsiworks.gr', icon: 'browser', label: 'Browser' },
  notes: { title: 'Σημειώσεις', icon: 'notes', label: 'Σημειώσεις' },
}

function readNotes() {
  try {
    return localStorage.getItem(NOTES_KEY) ?? 'Λίστα:\n- Ρύθμιση FFB\n- Νέο button box\n- Επεισόδιο Πέμπτης'
  } catch {
    return ''
  }
}

function AppIcon({ kind }) {
  if (kind === 'browser') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="10" fill="#e8231f" />
        <path d="M2 12h20M12 2c3 3 3 17 0 20M12 2c-3 3-3 17 0 20" stroke="#e0f2fe" strokeWidth="1.4" fill="none" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="4" y="2" width="16" height="20" rx="2" fill="#fde68a" />
      <path d="M7 8h10M7 12h10M7 16h6" stroke="#92400e" strokeWidth="1.5" />
    </svg>
  )
}

export default function Computer({ now, initialPath = '', onPathChange, skipBoot = false }) {
  const [power, setPower] = useState(skipBoot ? 'on' : 'booting') // 'off' | 'booting' | 'on'
  // Κατάσταση κάθε παραθύρου: 'open' | 'min' | 'closed'
  const [wins, setWins] = useState({ browser: 'open', notes: 'closed' })
  const [front, setFront] = useState('browser')
  const [notes, setNotes] = useState(readNotes)

  useEffect(() => {
    if (power !== 'booting') return undefined
    const id = setTimeout(() => setPower('on'), BOOT_MS)
    return () => clearTimeout(id)
  }, [power])

  useEffect(() => {
    try {
      localStorage.setItem(NOTES_KEY, notes)
    } catch {
      /* ιδιωτική περιήγηση — οι σημειώσεις απλώς δεν μένουν */
    }
  }, [notes])

  const open = (id) => {
    setWins((w) => ({ ...w, [id]: 'open' }))
    setFront(id)
  }
  const setWin = (id, v) => setWins((w) => ({ ...w, [id]: v }))
  const toggleTask = (id) => {
    if (wins[id] === 'open' && front === id) setWin(id, 'min')
    else open(id)
  }

  const togglePower = () => setPower((p) => (p === 'off' ? 'booting' : 'off'))

  const time = now.toLocaleTimeString('el-GR', { hour: '2-digit', minute: '2-digit' })
  const date = now.toLocaleDateString('el-GR', { day: 'numeric', month: 'short' })

  const renderWindow = (id) => {
    if (wins[id] === 'closed') return null
    return (
      <section
        key={id}
        className={`os__win os__win--${id}${wins[id] === 'min' ? ' os__win--min' : ''}`}
        style={{ zIndex: front === id ? 3 : 2 }}
        onPointerDown={() => setFront(id)}
        aria-label={APPS[id].title}
      >
        <header className="os__titlebar">
          <span className="os__title">
            <AppIcon kind={APPS[id].icon} />
            {APPS[id].title}
          </span>
          <span className="os__ctrls">
            <button type="button" onClick={() => setWin(id, 'min')} aria-label="Ελαχιστοποίηση">
              –
            </button>
            <button type="button" onClick={() => setWin(id, 'closed')} aria-label="Κλείσιμο" className="os__close">
              ×
            </button>
          </span>
        </header>
        {id === 'browser' ? (
          <MiniSite initialPath={initialPath} onPathChange={onPathChange} />
        ) : (
          <textarea
            className="os__notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            spellCheck={false}
            aria-label="Σημειώσεις"
          />
        )}
      </section>
    )
  }

  return (
    <>
    <div className="desk__screen">
    <div className={`os os--${power}`}>
      {power === 'booting' && (
        <div className="os__boot">
          <div className="os__logo">AtsiOS</div>
          <div className="os__spinner" />
        </div>
      )}

      {power === 'on' && (
        <>
          <div className="os__desktop">
            {Object.entries(APPS).map(([id, app]) => (
              <button key={id} type="button" className="os__icon"  onClick={() => open(id)}>
                <AppIcon kind={app.icon} />
                <span>{app.label}</span>
              </button>
            ))}
            {renderWindow('browser')}
            {renderWindow('notes')}
          </div>

          <footer className="os__taskbar">
            <span className="os__start">AW</span>
            {Object.entries(APPS).map(([id, app]) => (
              <button
                key={id}
                type="button"
                className={`os__task${wins[id] !== 'closed' ? ' os__task--running' : ''}${
                  wins[id] === 'open' && front === id ? ' os__task--active' : ''
                }`}
                onClick={() => toggleTask(id)}
                title={app.label}
              >
                <AppIcon kind={app.icon} />
              </button>
            ))}
            <span className="os__tray">
              <span>{time}</span>
              <small>{date}</small>
            </span>
          </footer>
        </>
      )}
    </div>
    <div className="desk__glare" aria-hidden="true" />
    </div>

      <button
        type="button"
        className={`os__power${power === 'off' ? '' : ' os__power--on'}`}
        onClick={togglePower}
        aria-label={power === 'off' ? 'Άναψε την οθόνη' : 'Σβήσε την οθόνη'}
        title="Power"
      />
    </>
  )
}
