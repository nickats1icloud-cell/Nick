import { Link } from 'react-router-dom'
import { BRAND_JP, INSTAGRAM_HANDLE, INSTAGRAM_URL, brandAsset } from '../lib/brand.js'

/** Τα έργα της αρχικής — κάθε κάρτα ανοίγει την πραγματική σελίδα. */
const PROJECTS = [
  {
    to: '/dashboard',
    num: '01',
    jp: 'メーター',
    title: 'Ψηφιακό καντράν',
    body: 'Στροφόμετρο, ταχύμετρο, boost, λάδι και warning lights σε στιλ Civic EK — με προσομοίωση που οδηγείς.',
    tag: 'Καντράν',
  },
  {
    to: '/lab',
    num: '02',
    jp: 'ガレージ',
    title: 'Εργαστήριο Arduino',
    body: 'Button box, πεντάλ, rev lights: καλωδίωσέ τα εικονικά, δοκίμασέ τα και κατέβασε έτοιμο σκίτσο.',
    tag: 'Hardware',
  },
  {
    to: '/podcast',
    num: '03',
    jp: 'ラジオ',
    title: 'Podcast coach',
    body: 'Ανάλυση RSS και απομαγνητοφώνησης, με συμβουλές παρουσίασης στα ελληνικά.',
    tag: 'Podcast',
  },
  {
    to: '/desk',
    num: '04',
    jp: 'デスク',
    title: 'Το γραφείο',
    body: 'Κάτσε στην καρέκλα: ένα γραφείο σε πρώτο πρόσωπο με υπολογιστή που τρέχει το δικό του site.',
    tag: 'Εμπειρία',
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
            alt="AtsiWorks: το σήμα AW- με την επιγραφή ATSI WORKS"
            width="900"
            height="655"
          />
          <h1 className="aw-hero__title">Από το γκαράζ στην πίστα.</h1>
          <p className="aw-hero__sub">
            Καντράν, button boxes, πεντάλ και ένα podcast — όλα στημένα, δοκιμασμένα και
            οδηγημένα στο ίδιο rig.
          </p>
          <div className="aw-hero__cta">
            <a href="#erga" className="aw-btn aw-btn--red">
              Δες τα έργα
            </a>
            <a href={INSTAGRAM_URL} target="_blank" rel="noopener" className="aw-btn aw-btn--ghost">
              {INSTAGRAM_HANDLE}
            </a>
          </div>
        </div>
      </section>

      {/* ── Διαγώνια κόκκινη ταινία ───────────────────────── */}
      <div className="aw-marquee" aria-hidden="true">
        <div className="aw-marquee__track">
          {[...MARQUEE, ...MARQUEE].map((w, i) => (
            <span key={i} className={/[\u3040-\u9fff]/.test(w) ? 'jp' : undefined}>
              {w}
            </span>
          ))}
        </div>
      </div>

      {/* ── 01 Έργα ────────────────────────────────────────── */}
      <section className="aw-section" id="erga">
        <header className="aw-section__head">
          <span className="aw-section__num">01</span>
          <div>
            <p className="aw-section__jp jp">プロジェクト</p>
            <h2 className="aw-section__title">Τα έργα</h2>
          </div>
        </header>
        <p className="aw-section__lead">Όλα τρέχουν στον browser. Διάλεξε ένα και ξεκίνα.</p>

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
              <span className="aw-card__go">Άνοιγμα →</span>
            </Link>
          ))}
        </div>
      </section>

      {/* ── 02 Η φιλοσοφία ─────────────────────────────────── */}
      <section className="aw-section">
        <header className="aw-section__head">
          <span className="aw-section__num">02</span>
          <div>
            <p className="aw-section__jp jp">哲学</p>
            <h2 className="aw-section__title">Πώς δουλεύουμε</h2>
          </div>
        </header>
        <div className="aw-pillars">
          <div>
            <strong>Σχεδίασε</strong>
            <p>Κάθε κατασκευή ξεκινά στο εργαστήριο: εξαρτήματα, καλωδίωση, έλεγχος κανόνων.</p>
          </div>
          <div>
            <strong>Δοκίμασε</strong>
            <p>Η προσομοίωση δείχνει debounce, θόρυβο ADC και χρόνο loop πριν πιάσεις κολλητήρι.</p>
          </div>
          <div>
            <strong>Οδήγησε</strong>
            <p>Ό,τι βγαίνει από εδώ περνά πρώτα από το δικό μας rig. Αν δεν αντέχει, δεν ανεβαίνει.</p>
          </div>
        </div>
      </section>

      {/* ── 03 Instagram ───────────────────────────────────── */}
      <section className="aw-section">
        <header className="aw-section__head">
          <span className="aw-section__num">03</span>
          <div>
            <p className="aw-section__jp jp">メディア</p>
            <h2 className="aw-section__title">Ακολούθησε το γκαράζ</h2>
          </div>
        </header>
        <p className="aw-section__lead">Νέα builds, δοκιμές και επεισόδια ανεβαίνουν πρώτα εκεί.</p>
        <a href={INSTAGRAM_URL} target="_blank" rel="noopener" className="aw-follow">
          <img
            src={brandAsset('atsiworks-ig.jpg')}
            alt={`AtsiWorks στο Instagram: ${INSTAGRAM_HANDLE}`}
            width="1000"
            height="133"
            loading="lazy"
          />
        </a>
      </section>
    </div>
  )
}
