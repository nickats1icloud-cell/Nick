import { useEffect, useRef, useState } from 'react'
import Computer from '../components/desk/Computer.jsx'
import Keyboard from '../components/desk/Keyboard.jsx'
import WallClock from '../components/desk/WallClock.jsx'

/**
 * «Γραφείο»: σκηνή πρώτου προσώπου — κάθεσαι στην καρέκλα, μπροστά σου το
 * γραφείο και ο υπολογιστής, και στην οθόνη τρέχει ένα μικρό website.
 *
 * Το parallax (κίνηση «κεφαλιού») γράφεται απευθείας ως CSS μεταβλητές στο
 * στοιχείο της σκηνής, ώστε η κίνηση του ποντικιού να μην προκαλεί re-render.
 */

/** Πόσο γρήγορα το «κεφάλι» ακολουθεί τον δείκτη (0…1 ανά καρέ). */
const PARALLAX_EASE = 0.12

/** Ώρα της ημέρας → φωτισμός του δωματίου και ουρανός στο παράθυρο. */
function timeOfDay(date) {
  const h = date.getHours()
  if (h >= 7 && h < 17) return 'day'
  if (h >= 17 && h < 20) return 'dusk'
  if (h >= 5 && h < 7) return 'dusk'
  return 'night'
}

export default function Desk() {
  const [now, setNow] = useState(() => new Date())
  const [zoomed, setZoomed] = useState(false)
  const [lamp, setLamp] = useState(() => timeOfDay(new Date()) !== 'day')
  const stageRef = useRef(null)

  // Ρολόι: ένα tick το δευτερόλεπτο για το ρολόι τοίχου και τη γραμμή εργασιών.
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)
  }, [])

  // Parallax με εξομάλυνση: ο στόχος ακολουθεί τον δείκτη, η τιμή τον στόχο.
  useEffect(() => {
    const el = stageRef.current
    if (!el) return undefined
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined

    const target = { x: 0, y: 0 }
    const cur = { x: 0, y: 0 }
    let raf = 0

    const onMove = (e) => {
      const r = el.getBoundingClientRect()
      target.x = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1))
      target.y = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1))
    }
    const onLeave = () => {
      target.x = 0
      target.y = 0
    }
    const tick = () => {
      cur.x += (target.x - cur.x) * PARALLAX_EASE
      cur.y += (target.y - cur.y) * PARALLAX_EASE
      el.style.setProperty('--px', cur.x.toFixed(4))
      el.style.setProperty('--py', cur.y.toFixed(4))
      raf = requestAnimationFrame(tick)
    }

    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerleave', onLeave)
    raf = requestAnimationFrame(tick)
    return () => {
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerleave', onLeave)
      cancelAnimationFrame(raf)
    }
  }, [])

  // Esc: γείρε πάλι πίσω στην καρέκλα.
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') setZoomed(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const tod = timeOfDay(now)

  return (
    <div className="desk">
      <div
        ref={stageRef}
        className={`desk__stage desk__stage--${tod}${lamp ? ' desk__stage--lamp' : ''}`}
      >
        <div className={`desk__scene${zoomed ? ' desk__scene--zoomed' : ''}`}>
          {/* ── Τοίχος ───────────────────────────────────────── */}
          <div className="desk__layer desk__layer--wall">
            <div className="desk__wall" />

            <div className="desk__window" aria-hidden="true">
              <div className="desk__sky">
                <span className="desk__sun" />
                <span className="desk__stars" />
                <span className="desk__city" />
              </div>
              <div className="desk__blinds" />
              <div className="desk__window-cross" />
            </div>

            <div className="desk__poster" aria-hidden="true">
              <svg viewBox="0 0 60 80">
                <rect width="60" height="80" fill="#12161f" />
                <path
                  d="M8 58 C 14 30, 26 64, 32 40 S 48 22, 52 34"
                  fill="none"
                  stroke="#f59e0b"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
                <circle cx="8" cy="58" r="2.6" fill="#f87171" />
                <text x="30" y="72" textAnchor="middle" fontSize="6" fill="#e8ecf4" fontWeight="700">
                  SPA · 7.004 km
                </text>
                <text x="30" y="12" textAnchor="middle" fontSize="5" fill="#93a0b8" letterSpacing="1">
                  SIM RACING
                </text>
              </svg>
            </div>

            <WallClock date={now} />

            <div className="desk__shelf" aria-hidden="true">
              <div className="desk__books">
                <span style={{ '--h': '86%', '--c': '#7c3aed' }} />
                <span style={{ '--h': '72%', '--c': '#0891b2' }} />
                <span style={{ '--h': '94%', '--c': '#b45309' }} />
                <span style={{ '--h': '64%', '--c': '#334155' }} />
                <span style={{ '--h': '80%', '--c': '#be123c', '--r': '-12deg' }} />
              </div>
              <div className="desk__trophy" />
              <div className="desk__cactus" />
              <div className="desk__board" />
            </div>
          </div>

          {/* ── Γραφείο ──────────────────────────────────────── */}
          <div className="desk__layer desk__layer--desk">
            <div className="desk__top" />
            <div className="desk__edge" />

            <div className="desk__lamp">
              <div className="desk__lamp-light" />
              <div className="desk__lamp-base" />
              <div className="desk__lamp-arm" />
              <button
                type="button"
                className="desk__lamp-head"
                onClick={() => setLamp((v) => !v)}
                aria-pressed={lamp}
                aria-label={lamp ? 'Σβήσε το φωτιστικό' : 'Άναψε το φωτιστικό'}
                title="Φωτιστικό"
              />
            </div>

            <div className="desk__plant" aria-hidden="true">
              <span className="desk__leaf" style={{ '--r': '-38deg' }} />
              <span className="desk__leaf" style={{ '--r': '-12deg' }} />
              <span className="desk__leaf" style={{ '--r': '14deg' }} />
              <span className="desk__leaf" style={{ '--r': '40deg' }} />
              <span className="desk__pot" />
            </div>

            <div className="desk__monitor">
              <div className="desk__stand" />
              <div className="desk__foot" />
              <div className="desk__bezel">
                <Computer now={now} />
                <span className="desk__brand">ATSIWORKS</span>
                <div className="desk__sticky" aria-hidden="true">
                  Backup
                  <br />
                  την Παρασκευή!
                </div>
              </div>
            </div>

            <div className="desk__mug" aria-hidden="true">
              <span className="desk__steam" />
              <span className="desk__steam" />
              <span className="desk__steam" />
              <span className="desk__mug-body">
                <span className="desk__mug-text">GT</span>
              </span>
              <span className="desk__mug-handle" />
            </div>

            <div className="desk__notebook" aria-hidden="true">
              <span className="desk__pen" />
            </div>

            <Keyboard />

            <div className="desk__pad" aria-hidden="true">
              <div className="desk__mouse">
                <span className="desk__mouse-wheel" />
              </div>
              <span className="desk__cable" />
            </div>
          </div>

          {/* ── Καρέκλα (πρώτο πλάνο) ─────────────────────────── */}
          <div className="desk__layer desk__layer--chair" aria-hidden="true">
            <div className="desk__arm desk__arm--left" />
            <div className="desk__arm desk__arm--right" />
          </div>
          <div className="desk__vignette" aria-hidden="true" />
        </div>

        <div className="desk__hud">
          <button type="button" className="desk__hud-btn" onClick={() => setZoomed((z) => !z)}>
            {zoomed ? '↙ Γείρε πίσω' : '↗ Πλησίασε την οθόνη'}
          </button>
          <button type="button" className="desk__hud-btn" onClick={() => setLamp((v) => !v)}>
            {lamp ? 'Σβήσε το φως' : 'Άναψε το φως'}
          </button>
        </div>
      </div>
      <p className="desk__hint">
        Κούνησε το ποντίκι για να «γυρίσεις το κεφάλι». Πάτα πλήκτρα και δες το πληκτρολόγιο,
        κλικ στο φωτιστικό για φως, <kbd>Esc</kbd> για να γείρεις πίσω.
      </p>
    </div>
  )
}
