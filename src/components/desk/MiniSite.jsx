import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'

/**
 * Το website που τρέχει μέσα στον browser της οθόνης. Έχει δικό του μικρό
 * «ιστορικό» (πίσω/μπροστά) και μπάρα διευθύνσεων· οι κάρτες έργων ανοίγουν τις
 * πραγματικές σελίδες της εφαρμογής.
 */

const PAGES = {
  home: { path: '', label: 'Αρχική' },
  projects: { path: 'erga', label: 'Έργα' },
  about: { path: 'sxetika', label: 'Σχετικά' },
  contact: { path: 'epikoinonia', label: 'Επικοινωνία' },
}

const PROJECTS = [
  {
    to: '/dashboard',
    title: 'Ψηφιακό καντράν',
    body: 'Όργανα στιλ Civic EK με προσομοίωση: γκάζι, φρένο, ταχύτητες, warning lights.',
    tag: 'React · SVG',
    color: '#f59e0b',
  },
  {
    to: '/lab',
    title: 'Εργαστήριο Arduino',
    body: 'Σχεδίασε button box ή πεντάλ, δες την καλωδίωση και κατέβασε έτοιμο σκίτσο.',
    tag: 'Hardware',
    color: '#34d399',
  },
  {
    to: '/podcast',
    title: 'Podcast coach',
    body: 'Ανάλυση RSS και απομαγνητοφώνησης με συμβουλές παρουσίασης στα ελληνικά.',
    tag: 'Ήχος · Λόγος',
    color: '#ff4d47',
  },
]

const SKILLS = ['Sim racing', 'React', 'Arduino', 'Ηλεκτρονικά', 'Podcasting', 'Telemetry']

export default function MiniSite() {
  const [hist, setHist] = useState({ stack: ['home'], i: 0 })
  const [sent, setSent] = useState(false)
  const bodyRef = useRef(null)
  const page = hist.stack[hist.i]

  const go = (id) => {
    if (id === page) return
    setHist(({ stack, i }) => ({ stack: [...stack.slice(0, i + 1), id], i: i + 1 }))
    setSent(false)
    bodyRef.current?.scrollTo({ top: 0 })
  }
  const step = (d) => {
    setHist((h) => ({ ...h, i: Math.max(0, Math.min(h.stack.length - 1, h.i + d)) }))
    bodyRef.current?.scrollTo({ top: 0 })
  }

  return (
    <div className="site">
      <div className="site__chrome">
        <button type="button" onClick={() => step(-1)} disabled={hist.i === 0} aria-label="Πίσω">
          ‹
        </button>
        <button
          type="button"
          onClick={() => step(1)}
          disabled={hist.i === hist.stack.length - 1}
          aria-label="Μπροστά"
        >
          ›
        </button>
        <button type="button" onClick={() => go('home')} aria-label="Αρχική">
          ⌂
        </button>
        <div className="site__url">
          <span className="site__lock" aria-hidden="true" />
          atsiworks.gr/{PAGES[page].path}
        </div>
      </div>

      <div className="site__body" ref={bodyRef}>
        <nav className="site__nav">
          <button type="button" className="site__logo" onClick={() => go('home')}>
            atsi<span>works</span>
          </button>
          <div className="site__links">
            {Object.entries(PAGES).map(([id, p]) => (
              <button
                key={id}
                type="button"
                className={id === page ? 'is-active' : ''}
                onClick={() => go(id)}
              >
                {p.label}
              </button>
            ))}
          </div>
        </nav>

        {page === 'home' && (
          <>
            <header className="site__hero">
              <p className="site__eyebrow">Sim racing · Maker · Podcast</p>
              <h1>
                Χτίζω τα δικά μου
                <br />
                <em>εργαλεία για την πίστα.</em>
              </h1>
              <p>
                Καντράν, button boxes, πεντάλ και ένα podcast για όσους ζουν πίσω από ένα τιμόνι —
                έστω κι αν αυτό είναι βιδωμένο σε ένα γραφείο.
              </p>
              <div className="site__cta">
                <button type="button" className="site__btn" onClick={() => go('projects')}>
                  Δες τα έργα
                </button>
                <button type="button" className="site__btn site__btn--ghost" onClick={() => go('contact')}>
                  Γράψε μου
                </button>
              </div>
            </header>

            <section className="site__stats">
              <div>
                <strong>3</strong>
                <span>ενεργά έργα</span>
              </div>
              <div>
                <strong>1:58.4</strong>
                <span>καλύτερος γύρος Spa</span>
              </div>
              <div>
                <strong>24/7</strong>
                <span>στο γραφείο</span>
              </div>
            </section>

            <section className="site__section">
              <h2>Τελευταία νέα</h2>
              <ul className="site__news">
                <li>
                  <time>Νοέ</time> Νέο preset button box με 12 κουμπιά και 2 encoders στο εργαστήριο.
                </li>
                <li>
                  <time>Οκτ</time> Το καντράν απέκτησε turbo boost και θερμοκρασία λαδιού.
                </li>
                <li>
                  <time>Σεπ</time> Ο podcast coach διαβάζει πλέον αρχεία SRT και WebVTT.
                </li>
              </ul>
            </section>
          </>
        )}

        {page === 'projects' && (
          <section className="site__section">
            <h2>Έργα</h2>
            <p className="site__lead">Όλα τρέχουν εδώ, στον browser — κλικ για να τα ανοίξεις «στα αλήθεια».</p>
            <div className="site__cards">
              {PROJECTS.map((p) => (
                <article key={p.to} className="site__card" style={{ '--c': p.color }}>
                  <span className="site__tag">{p.tag}</span>
                  <h3>{p.title}</h3>
                  <p>{p.body}</p>
                  <Link to={p.to} className="site__more">
                    Άνοιγμα →
                  </Link>
                </article>
              ))}
            </div>
          </section>
        )}

        {page === 'about' && (
          <section className="site__section">
            <h2>Σχετικά</h2>
            <p className="site__lead">
              Ξεκίνησα με ένα τιμόνι στο γραφείο και κατέληξα με κολλητήρι, Arduino και μικρόφωνο.
              Ό,τι φτιάχνω εδώ το δοκιμάζω πρώτα στο δικό μου rig.
            </p>
            <div className="site__chips">
              {SKILLS.map((s) => (
                <span key={s}>{s}</span>
              ))}
            </div>
            <blockquote className="site__quote">«Ένα δέκατο του δευτερολέπτου είναι ολόκληρη ιστορία.»</blockquote>
          </section>
        )}

        {page === 'contact' && (
          <section className="site__section">
            <h2>Επικοινωνία</h2>
            {sent ? (
              <div className="site__sent">
                Ευχαριστώ! Το μήνυμα «στάλθηκε» — αυτή είναι φόρμα επίδειξης, οπότε δεν έφυγε πουθενά.
                <button type="button" className="site__btn site__btn--ghost" onClick={() => setSent(false)}>
                  Νέο μήνυμα
                </button>
              </div>
            ) : (
              <form
                className="site__form"
                onSubmit={(e) => {
                  e.preventDefault()
                  setSent(true)
                }}
              >
                <label>
                  Όνομα
                  <input required placeholder="Το όνομά σου" />
                </label>
                <label>
                  Email
                  <input required type="email" placeholder="you@example.com" />
                </label>
                <label>
                  Μήνυμα
                  <textarea required rows={3} placeholder="Τι έχεις στο μυαλό σου;" />
                </label>
                <button type="submit" className="site__btn">
                  Αποστολή
                </button>
              </form>
            )}
          </section>
        )}

        <footer className="site__footer">© AtsiWorks · アツィワークス · φτιαγμένο στο γκαράζ</footer>
      </div>
    </div>
  )
}
