import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'

/**
 * The website running inside the on-screen browser. It keeps its own small
 * back/forward history and address bar; project cards open the real pages of
 * the app.
 */

const PAGES = {
  home: { path: '', label: 'Home' },
  projects: { path: 'builds', label: 'Builds' },
  about: { path: 'about', label: 'About' },
  contact: { path: 'contact', label: 'Contact' },
}

const PROJECTS = [
  {
    to: '/dashboard',
    title: 'Digital dashboard',
    body: 'Civic EK style gauges with a simulation: throttle, brake, gears, warning lights.',
    tag: 'React · SVG',
    color: '#f59e0b',
  },
  {
    to: '/lab',
    title: 'Arduino lab',
    body: 'Design a button box or pedals, check the wiring and download a ready sketch.',
    tag: 'Hardware',
    color: '#34d399',
  },
  {
    to: '/podcast',
    title: 'Podcast coach',
    body: 'RSS and transcript analysis with presentation tips for a Greek podcast.',
    tag: 'Audio · Voice',
    color: '#ff4d47',
  },
]

const SKILLS = ['Sim racing', 'React', 'Arduino', 'Electronics', 'Podcasting', 'Telemetry']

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
        <button type="button" onClick={() => step(-1)} disabled={hist.i === 0} aria-label="Back">
          ‹
        </button>
        <button
          type="button"
          onClick={() => step(1)}
          disabled={hist.i === hist.stack.length - 1}
          aria-label="Forward"
        >
          ›
        </button>
        <button type="button" onClick={() => go('home')} aria-label="Home">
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
                Building our own
                <br />
                <em>gear for the track.</em>
              </h1>
              <p>
                Dashboards, button boxes, pedals and a podcast for people who live behind a wheel —
                even if it&apos;s clamped to a desk.
              </p>
              <div className="site__cta">
                <button type="button" className="site__btn" onClick={() => go('projects')}>
                  See the builds
                </button>
                <button type="button" className="site__btn site__btn--ghost" onClick={() => go('contact')}>
                  Get in touch
                </button>
              </div>
            </header>

            <section className="site__stats">
              <div>
                <strong>3</strong>
                <span>active builds</span>
              </div>
              <div>
                <strong>1:58.4</strong>
                <span>best lap at Spa</span>
              </div>
              <div>
                <strong>24/7</strong>
                <span>in the garage</span>
              </div>
            </section>

            <section className="site__section">
              <h2>Latest news</h2>
              <ul className="site__news">
                <li>
                  <time>Nov</time> New button box preset in the lab: 12 buttons and 2 encoders.
                </li>
                <li>
                  <time>Oct</time> The dashboard gained turbo boost and oil temperature.
                </li>
                <li>
                  <time>Sep</time> The podcast coach now reads SRT and WebVTT files.
                </li>
              </ul>
            </section>
          </>
        )}

        {page === 'projects' && (
          <section className="site__section">
            <h2>Builds</h2>
            <p className="site__lead">Everything runs right here in the browser — click to open the real thing.</p>
            <div className="site__cards">
              {PROJECTS.map((p) => (
                <article key={p.to} className="site__card" style={{ '--c': p.color }}>
                  <span className="site__tag">{p.tag}</span>
                  <h3>{p.title}</h3>
                  <p>{p.body}</p>
                  <Link to={p.to} className="site__more">
                    Open →
                  </Link>
                </article>
              ))}
            </div>
          </section>
        )}

        {page === 'about' && (
          <section className="site__section">
            <h2>About</h2>
            <p className="site__lead">
              It started with a wheel on a desk and ended with a soldering iron, an Arduino and a
              microphone. Everything built here gets tested on our own rig first.
            </p>
            <div className="site__chips">
              {SKILLS.map((s) => (
                <span key={s}>{s}</span>
              ))}
            </div>
            <blockquote className="site__quote">“A tenth of a second is a whole story.”</blockquote>
          </section>
        )}

        {page === 'contact' && (
          <section className="site__section">
            <h2>Contact</h2>
            {sent ? (
              <div className="site__sent">
                Thanks! Message “sent” — this is a demo form, so it didn&apos;t actually go anywhere.
                <button type="button" className="site__btn site__btn--ghost" onClick={() => setSent(false)}>
                  New message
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
                  Name
                  <input required placeholder="Your name" />
                </label>
                <label>
                  Email
                  <input required type="email" placeholder="you@example.com" />
                </label>
                <label>
                  Message
                  <textarea required rows={3} placeholder="What's on your mind?" />
                </label>
                <button type="submit" className="site__btn">
                  Send
                </button>
              </form>
            )}
          </section>
        )}

        <footer className="site__footer">© AtsiWorks · アツィワークス · built in the garage</footer>
      </div>
    </div>
  )
}
