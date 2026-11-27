import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import Computer from '../components/desk/Computer.jsx'
import CarArt from '../components/atsiworks/CarArt.jsx'
import { CARS } from '../lib/atsiworks/content.js'
import { brandAsset } from '../lib/brand.js'
import Keyboard from '../components/desk/Keyboard.jsx'
import WallClock from '../components/desk/WallClock.jsx'

/**
 * «Γκαράζ»: σκηνή πρώτου προσώπου — κάθεσαι στον πάγκο του γκαράζ AtsiWorks,
 * πίσω τα τρία αυτοκίνητα σκεπασμένα, και στην οθόνη τρέχει το site AtsiWorks.
 * Τρεις καταστάσεις: κανονική, «Lean in» (zoom στην οθόνη) και «Full screen»
 * (μετάβαση στο `/atsiworks/…`, στην ίδια σελίδα του site).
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
  const navigate = useNavigate()
  const { state: navState } = useLocation()
  // Η σελίδα του site στην οθόνη — ref, γιατί χρειάζεται μόνο στο «Full screen».
  const sitePath = useRef(navState?.sitePath ?? '')
  const fullScreen = () => navigate(`/atsiworks${sitePath.current ? `/${sitePath.current}` : ''}`)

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
            <div className="desk__floor" />

            <span className="desk__tube desk__tube--a" />
            <span className="desk__tube desk__tube--b" />

            {/* Ρολό γκαραζόπορτας· τα τζαμάκια δείχνουν τον ουρανό της ώρας. */}
            <div className="desk__door" aria-hidden="true">
              <div className="desk__door-win">
                <div className="desk__sky">
                  <span className="desk__sun" />
                  <span className="desk__stars" />
                </div>
              </div>
            </div>

            <WallClock date={now} />

            <div className="desk__neon" aria-hidden="true">
              <img src={brandAsset('atsiworks-mark.webp')} alt="" width="399" height="160" />
            </div>

            <div className="desk__pegboard" aria-hidden="true">
              <svg viewBox="0 0 140 100">
                <g fill="#9aa1ab">
                  <path d="M14 14h6v44a3 3 0 0 1-6 0Z" />
                  <circle cx="17" cy="12" r="7" fill="none" stroke="#9aa1ab" strokeWidth="4" />
                  <path d="M34 10h5v50h-5Z" />
                  <rect x="28" y="6" width="17" height="8" rx="2" fill="#e8231f" />
                  <path d="M56 12l4 0 0 40-4 0Z" />
                  <rect x="51" y="50" width="14" height="16" rx="3" fill="#1f2937" />
                  <path d="M80 8h4v30h-4Z M74 38h16v6H74Z" />
                  <circle cx="110" cy="28" r="16" fill="none" stroke="#e8231f" strokeWidth="5" />
                  <path d="M98 64h30v5H98Z M100 74h26v5h-26Z M102 84h22v5h-22Z" />
                </g>
              </svg>
            </div>

            <div className="desk__tyres" aria-hidden="true">
              <span />
              <span />
              <span />
            </div>

            {/* Τα αυτοκίνητα κάτω από κουκούλες — από πίσω προς τα μπρος. */}
            {['eg5', 'ke70', 'e36'].map((id) => {
              const car = CARS.find((c) => c.id === id)
              return (
                <div key={id} className={`desk__car desk__car--${id}`}>
                  <CarArt model={id} covered paint={car.paint} tag={car.chassis} />
                </div>
              )
            })}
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

            <div className="desk__toolbox" aria-hidden="true">
              <span className="desk__toolbox-handle" />
              <span className="desk__toolbox-label">AW-</span>
            </div>

            <div className="desk__monitor">
              <div className="desk__stand" />
              <div className="desk__foot" />
              <div className="desk__bezel">
                <Computer
                  now={now}
                  initialPath={sitePath.current}
                  onPathChange={(p) => {
                    sitePath.current = p
                  }}
                  skipBoot={Boolean(navState?.skipBoot)}
                />
                <span className="desk__brand">ATSIWORKS</span>
                <div className="desk__sticky" aria-hidden="true">
                  Λάδια
                  <br />
                  στο KE70!
                </div>
              </div>
            </div>

            <div className="desk__mug" aria-hidden="true">
              <span className="desk__steam" />
              <span className="desk__steam" />
              <span className="desk__steam" />
              <span className="desk__mug-body">
                <span className="desk__mug-text">AW</span>
              </span>
              <span className="desk__mug-handle" />
            </div>

            <div className="desk__wrench" aria-hidden="true">
              <svg viewBox="0 0 120 40">
                <path
                  d="M14 8a12 12 0 1 0 8 21l70-4a10 10 0 1 0 0-10l-70-4a12 12 0 0 0-8-3Zm-2 7h8v10h-8Z"
                  fill="#b8bec7"
                  stroke="#6b7280"
                  strokeWidth="1.5"
                />
              </svg>
              <span className="desk__socket" />
              <span className="desk__socket desk__socket--b" />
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
          {zoomed ? (
            <button type="button" className="desk__hud-btn" onClick={() => setZoomed(false)}>
              ↙ Lean back
            </button>
          ) : (
            <button type="button" className="desk__hud-btn desk__hud-btn--lean" onClick={() => setZoomed(true)}>
              ↗ Lean in
            </button>
          )}
          <button type="button" className="desk__hud-btn desk__hud-btn--red" onClick={fullScreen}>
            ⛶ Full screen
          </button>
          <button type="button" className="desk__hud-btn" onClick={() => setLamp((v) => !v)}>
            {lamp ? 'Σβήσε το φως' : 'Άναψε το φως'}
          </button>
        </div>
      </div>
      <p className="desk__hint">
        Κούνησε το ποντίκι για να «γυρίσεις το κεφάλι». <strong>Lean in</strong> για να σκύψεις στην
        οθόνη, <strong>Full screen</strong> για το site AtsiWorks σε όλο το παράθυρο, <kbd>Esc</kbd> για
        να γείρεις πίσω. Κλικ στη λάμπα για φως.
      </p>
    </div>
  )
}
