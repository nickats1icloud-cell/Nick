import { Link } from 'react-router-dom'
import SocialIcon from '../components/SocialIcon.jsx'
import { BRAND_JP, SOCIALS, brandAsset } from '../lib/brand.js'

/** Home page projects — each card opens the real page. */
const PROJECTS = [
  {
    to: '/dashboard',
    num: '01',
    jp: 'メーター',
    title: 'Digital dashboard',
    body: 'Tacho, speedo, boost, oil and warning lights in Civic EK style — with a simulation you actually drive.',
    tag: 'Gauges',
  },
  {
    to: '/lab',
    num: '02',
    jp: 'ガレージ',
    title: 'Arduino lab',
    body: 'Button boxes, pedals, rev lights: wire them up virtually, test them, then download a ready-to-flash sketch.',
    tag: 'Hardware',
  },
  {
    to: '/podcast',
    num: '03',
    jp: 'ラジオ',
    title: 'Podcast coach',
    body: 'Analyses the RSS feed and episode transcripts of a Greek sim racing podcast and coaches the delivery.',
    tag: 'Podcast',
  },
  {
    to: '/desk',
    num: '04',
    jp: 'デスク',
    title: 'The desk',
    body: 'Take a seat: a first-person desk with a computer that runs its own little website.',
    tag: 'Experience',
  },
]

const MARQUEE = ['ATSIWORKS', BRAND_JP, 'SIM RACING', '全開', 'DIY RIGS', '走り屋']

export default function Home() {
  return (
    <div className="aw">
      {/* ── HERO ─────────────────────────────────────────── */}
      <section className="aw-hero">
        <div className="aw-hero__lines" aria-hidden="true" />
        <div className="aw-hero__jp jp" aria-hidden="true">
          アツィ
        </div>
        <div className="aw-hero__inner">
          <p className="aw-eyebrow">Sim racing · Builds · Podcast</p>
          <img
            className="aw-hero__logo"
            src={brandAsset('atsiworks-logo.webp')}
            alt="AtsiWorks: the AW- mark above the words ATSI WORKS"
            width="900"
            height="655"
          />
          <h1 className="aw-hero__title">From the garage to the grid.</h1>
          <p className="aw-hero__sub">
            Dashboards, button boxes, pedals and a podcast — all built, tested and driven on the
            same rig.
          </p>
          <div className="aw-hero__cta">
            <a href="#projects" className="aw-btn aw-btn--red">
              See the builds
            </a>
            <a href="#follow" className="aw-btn aw-btn--ghost">
              Follow us
            </a>
          </div>
        </div>
      </section>

      {/* ── Diagonal red band ─────────────────────────────── */}
      <div className="aw-marquee" aria-hidden="true">
        <div className="aw-marquee__track">
          {[...MARQUEE, ...MARQUEE].map((w, i) => (
            <span key={i} className={/[\u3040-\u9fff]/.test(w) ? 'jp' : undefined}>
              {w}
            </span>
          ))}
        </div>
      </div>

      {/* ── 01 Projects ───────────────────────────────────── */}
      <section className="aw-section" id="projects">
        <header className="aw-section__head">
          <span className="aw-section__num">01</span>
          <div>
            <p className="aw-section__jp jp">プロジェクト</p>
            <h2 className="aw-section__title">The builds</h2>
          </div>
        </header>
        <p className="aw-section__lead">Everything runs right here in the browser. Pick one and go.</p>

        <div className="aw-cards">
          {PROJECTS.map((p) => (
            <Link key={p.to} to={p.to} className="aw-card">
              <span className="aw-card__num" aria-hidden="true">
                {p.num}
              </span>
              <span className="aw-card__jp jp" aria-hidden="true">
                {p.jp}
              </span>
              <span className="aw-card__tag">{p.tag}</span>
              <h3 className="aw-card__title">{p.title}</h3>
              <p className="aw-card__body">{p.body}</p>
              <span className="aw-card__go">Open →</span>
            </Link>
          ))}
        </div>
      </section>

      {/* ── 02 How we work ────────────────────────────────── */}
      <section className="aw-section">
        <header className="aw-section__head">
          <span className="aw-section__num">02</span>
          <div>
            <p className="aw-section__jp jp">哲学</p>
            <h2 className="aw-section__title">How we work</h2>
          </div>
        </header>
        <div className="aw-pillars">
          <div>
            <strong>Design</strong>
            <p>Every build starts in the lab: parts, wiring and a design rule check.</p>
          </div>
          <div>
            <strong>Test</strong>
            <p>The simulation shows debounce, ADC noise and loop timing before you pick up a soldering iron.</p>
          </div>
          <div>
            <strong>Drive</strong>
            <p>Everything here runs on our own rig first. If it doesn&apos;t hold up, it doesn&apos;t ship.</p>
          </div>
        </div>
      </section>

      {/* ── 03 Socials ────────────────────────────────────── */}
      <section className="aw-section" id="follow">
        <header className="aw-section__head">
          <span className="aw-section__num">03</span>
          <div>
            <p className="aw-section__jp jp">メディア</p>
            <h2 className="aw-section__title">Follow the garage</h2>
          </div>
        </header>
        <p className="aw-section__lead">New builds, tests and episodes land here first.</p>

        <div className="aw-socials">
          {SOCIALS.map((s) => (
            <a key={s.id} href={s.url} target="_blank" rel="noopener" className={`aw-social aw-social--${s.id}`}>
              <span className="aw-social__icon">
                <SocialIcon id={s.id} size={30} />
              </span>
              <span className="aw-social__text">
                <strong>{s.label}</strong>
                <span>{s.handle}</span>
              </span>
              <span className="aw-social__go" aria-hidden="true">
                →
              </span>
            </a>
          ))}
        </div>
      </section>
    </div>
  )
}
