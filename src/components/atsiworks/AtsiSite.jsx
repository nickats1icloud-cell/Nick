import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import CarArt from './CarArt.jsx'
import SocialIcon from '../SocialIcon.jsx'
import { BRAND_JP, SOCIALS, brandAsset } from '../../lib/brand.js'
import { SPEC_LABELS, allPhotos } from '../../lib/atsiworks/content.js'
import useAtsiContent from '../../hooks/useAtsiContent.js'

/**
 * Το site AtsiWorks (στα αγγλικά). Τρέχει σε δύο τρόπους:
 *  - `embed`: μέσα στον browser της οθόνης του γκαράζ (η πλοήγηση είναι state),
 *  - `full`: σε όλο το παράθυρο, κάτω από το `/atsiworks/*` (η πλοήγηση είναι URL).
 * Και στους δύο, το `path` είναι η σελίδα ('' | 'cars' | 'cars/ke70' | 'events' |
 * 'gallery') και το `go(path)` αλλάζει σελίδα.
 */

const NAV = [
  ['', 'Home'],
  ['cars', 'Cars'],
  ['events', 'Events'],
  ['gallery', 'Gallery'],
]

const MARQUEE = ['ATSIWORKS', BRAND_JP, 'KE70', 'EG5', 'E36', '走り屋', 'GARAGE LIFE', '全開']
const isJp = (w) => /[\u3040-\u9fff]/.test(w)

function fmtDate(iso) {
  const d = new Date(`${iso}T12:00:00`)
  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

/** Κενό πλαίσιο όσο δεν υπάρχει φωτογραφία. */
function PhotoSlot({ label = 'Photo coming soon' }) {
  return (
    <div className="aws-slot">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M4 7h3l2-2.5h6L17 7h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
        />
        <circle cx="12" cy="12.5" r="3.6" fill="none" stroke="currentColor" strokeWidth="1.6" />
      </svg>
      <span>{label}</span>
    </div>
  )
}

function SectionHead({ num, jp, title, lead }) {
  return (
    <>
      <header className="aws-head">
        <span className="aws-head__num">{num}</span>
        <div>
          <p className="aws-head__jp jp">{jp}</p>
          <h2 className="aws-head__title">{title}</h2>
        </div>
      </header>
      {lead && <p className="aws-lead">{lead}</p>}
    </>
  )
}

export default function AtsiSite({ path = '', go, mode = 'embed', onGarage }) {
  const scrollRef = useRef(null)
  const [lightbox, setLightbox] = useState(null) // { list, i }

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 })
    setLightbox(null)
  }, [path])

  useEffect(() => {
    if (!lightbox) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape') setLightbox(null)
      if (e.key === 'ArrowRight') setLightbox((l) => ({ ...l, i: (l.i + 1) % l.list.length }))
      if (e.key === 'ArrowLeft') setLightbox((l) => ({ ...l, i: (l.i - 1 + l.list.length) % l.list.length }))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [lightbox])

  /** Σύνδεσμος εσωτερικής σελίδας: πραγματικό <Link> σε full, κουμπί σε embed. */
  const SiteLink = ({ to, className, children }) =>
    mode === 'full' ? (
      <Link to={`/atsiworks${to ? `/${to}` : ''}`} className={className}>
        {children}
      </Link>
    ) : (
      <button type="button" className={className} onClick={() => go(to)}>
        {children}
      </button>
    )

  const [section, sub] = path.split('/')
  const content = useAtsiContent()
  const { cars: CARS, events: EVENTS, settings } = content
  const photos = allPhotos(content)
  // Οι σύνδεσμοι social έρχονται από τις ρυθμίσεις (admin → Κείμενα & social).
  const socials = SOCIALS.map((s) => ({ ...s, url: settings.socials?.[s.id] || s.url }))

  const Gallery = ({ list, slots = 6 }) =>
    list.length ? (
      <div className="aws-grid">
        {list.map((p, i) => (
          <button
            key={p.src}
            type="button"
            className="aws-photo"
            onClick={() => setLightbox({ list, i })}
            aria-label={p.caption ?? 'Open photo'}
          >
            <img src={p.src} alt={p.caption ?? ''} loading="lazy" />
            {p.from && <span>{p.from}</span>}
          </button>
        ))}
      </div>
    ) : (
      <div className="aws-grid">
        {Array.from({ length: slots }, (_, i) => (
          <PhotoSlot key={i} />
        ))}
      </div>
    )

  const CarCard = ({ car }) => (
    <SiteLink to={`cars/${car.id}`} className="aws-car">
      <span className="aws-car__jp jp" aria-hidden="true">
        {car.jp}
      </span>
      <CarArt model={car.id} paint={car.paint} className="aws-car__art" tag={car.chassis} />
      <span className="aws-car__chassis">{car.chassis}</span>
      <span className="aws-car__name">{car.name}</span>
      <span className="aws-car__era">{car.era}</span>
      <span className="aws-car__go">View build →</span>
    </SiteLink>
  )

  const Socials = () => (
    <div className="aws-socials">
      {socials.map((s) => (
        <a key={s.id} href={s.url} target="_blank" rel="noopener" className="aws-social">
          <span className="aws-social__icon">
            <SocialIcon id={s.id} size={26} />
          </span>
          <span className="aws-social__text">
            <strong>{s.label}</strong>
            <span>{s.handle}</span>
          </span>
          <span className="aws-social__go" aria-hidden="true">
            →
          </span>
        </a>
      ))}
    </div>
  )

  const EventsList = ({ limit }) =>
    EVENTS.length ? (
      <div className="aws-events">
        {[...EVENTS]
          .sort((a, b) => b.date.localeCompare(a.date))
          .slice(0, limit)
          .map((e) => (
            <article key={e.id} className="aws-event">
              <div className="aws-event__date">{fmtDate(e.date)}</div>
              <h3>{e.title}</h3>
              {e.place && <p className="aws-event__place">{e.place}</p>}
              {e.summary && <p>{e.summary}</p>}
              <Gallery
                list={e.photos}
                slots={3}
              />
            </article>
          ))}
      </div>
    ) : (
      <div className="aws-empty">
        <strong>Event photos are on the way.</strong>
        <p>Track days, meets and shoots will land here. Until then, catch them on our socials.</p>
        <Socials />
      </div>
    )

  // ── Σελίδες ────────────────────────────────────────────────────────────
  let page
  if (section === 'cars' && sub) {
    const car = CARS.find((c) => c.id === sub)
    page = car ? (
      <>
        <section className="aws-carhero">
          <span className="aws-carhero__jp jp" aria-hidden="true">
            {car.jp}
          </span>
          <SiteLink to="cars" className="aws-back">
            ← All cars
          </SiteLink>
          <p className="aws-eyebrow">
            {car.name} · {car.era}
          </p>
          <h1 className="aws-carhero__title">{car.chassis}</h1>
          <p className="aws-carhero__tag">{car.tagline}</p>
          <CarArt model={car.id} paint={car.paint} className="aws-carhero__art" tag={car.chassis} />
        </section>
        <section className="aws-section">
          <SectionHead num="01" jp="スペック" title="Spec sheet" />
          <dl className="aws-specs">
            {Object.entries(SPEC_LABELS).map(([k, label]) => (
              <div key={k}>
                <dt>{label}</dt>
                <dd>{car.specs[k] ?? <span className="aws-tba">TBA</span>}</dd>
              </div>
            ))}
          </dl>
          <p className="aws-story">{car.story ?? 'The full story of this build is coming soon.'}</p>
        </section>
        <section className="aws-section">
          <SectionHead num="02" jp="写真" title="Photos" />
          <Gallery list={car.photos} />
        </section>
      </>
    ) : (
      <section className="aws-section">
        <h1 className="aws-title">Car not found</h1>
        <SiteLink to="cars" className="aws-btn aws-btn--red">
          All cars
        </SiteLink>
      </section>
    )
  } else if (section === 'cars') {
    page = (
      <section className="aws-section aws-section--top">
        <SectionHead num="01" jp="ガレージ" title="The cars" lead="Three chassis, three different kinds of fun." />
        <div className="aws-cars">
          {CARS.map((c) => (
            <CarCard key={c.id} car={c} />
          ))}
        </div>
      </section>
    )
  } else if (section === 'events') {
    page = (
      <section className="aws-section aws-section--top">
        <SectionHead num="02" jp="イベント" title="Events" lead="Meets, track days and everything in between." />
        <EventsList />
      </section>
    )
  } else if (section === 'gallery') {
    page = (
      <section className="aws-section aws-section--top">
        <SectionHead num="03" jp="ギャラリー" title="Gallery" lead="Cars, events and garage life." />
        <Gallery list={photos} slots={9} />
      </section>
    )
  } else {
    page = (
      <>
        <section className="aws-hero">
          <div className="aws-hero__lines" aria-hidden="true" />
          <div className="aws-hero__jp jp" aria-hidden="true">
            アツィ
          </div>
          <div className="aws-hero__inner">
            <p className="aws-eyebrow">{settings.eyebrow}</p>
            <img
              className="aws-hero__logo"
              src={brandAsset('atsiworks-logo.webp')}
              alt="AtsiWorks: the AW- mark above the words ATSI WORKS"
              width="900"
              height="655"
            />
            <h1 className="aws-hero__title">{settings.heroTitle}</h1>
            <p className="aws-hero__sub">{settings.heroSub}</p>
            <div className="aws-hero__cta">
              <SiteLink to="cars" className="aws-btn aws-btn--red">
                Meet the cars
              </SiteLink>
              <SiteLink to="events" className="aws-btn aws-btn--ghost">
                Events
              </SiteLink>
            </div>
          </div>
        </section>

        <div className="aws-marquee" aria-hidden="true">
          <div className="aws-marquee__track">
            {[...MARQUEE, ...MARQUEE].map((w, i) => (
              <span key={i} className={isJp(w) ? 'jp' : undefined}>
                {w}
              </span>
            ))}
          </div>
        </div>

        <section className="aws-section">
          <SectionHead num="01" jp="ガレージ" title="The cars" lead="Three chassis, three different kinds of fun." />
          <div className="aws-cars">
            {CARS.map((c) => (
              <CarCard key={c.id} car={c} />
            ))}
          </div>
        </section>

        <section className="aws-section">
          <SectionHead num="02" jp="イベント" title="Events" lead="Where the cars actually get driven." />
          <EventsList limit={3} />
        </section>

        <section className="aws-section">
          <SectionHead num="03" jp="ギャラリー" title="Gallery" />
          <Gallery list={photos.slice(0, 6)} slots={6} />
          <div className="aws-more">
            <SiteLink to="gallery" className="aws-btn aws-btn--ghost">
              Full gallery
            </SiteLink>
          </div>
        </section>

        <section className="aws-section">
          <SectionHead num="04" jp="メディア" title="Follow the garage" lead="New builds and events land here first." />
          <Socials />
        </section>
      </>
    )
  }

  if (settings.maintenance?.on) {
    page = (
      <section className="aws-section aws-section--top aws-maint">
        <p className="aws-eyebrow">Maintenance</p>
        <h1 className="aws-title">Back soon.</h1>
        <p className="aws-lead">{settings.maintenance.message}</p>
        <Socials />
      </section>
    )
  }

  return (
    <div className={`aws aws--${mode}`} lang="en">
      <div className="aws__scroll" ref={scrollRef}>
        <nav className="aws-nav">
          <SiteLink to="" className="aws-nav__brand">
            <img src={brandAsset('atsiworks-mark.webp')} alt="" width="60" height="24" />
            <span>
              Atsi<b>Works</b>
            </span>
          </SiteLink>
          <div className="aws-nav__links">
            {NAV.map(([to, label]) => (
              <SiteLink key={label} to={to} className={section === to || (!section && !to) ? 'is-active' : ''}>
                {label}
              </SiteLink>
            ))}
          </div>
          {onGarage && (
            <button type="button" className="aws-nav__garage" onClick={onGarage}>
              ↙ Lean back
            </button>
          )}
        </nav>

        <main>{page}</main>

        <footer className="aws-footer">
          <img src={brandAsset('atsiworks-logo.webp')} alt="AtsiWorks" width="150" height="109" loading="lazy" />
          <div className="aws-footer__meta">
            <div className="aws-footer__socials">
              {socials.map((s) => (
                <a key={s.id} href={s.url} target="_blank" rel="noopener" aria-label={`AtsiWorks on ${s.label}`} title={s.label}>
                  <SocialIcon id={s.id} size={18} />
                </a>
              ))}
            </div>
            <span>
              © {new Date().getFullYear()} AtsiWorks <span className="jp">{BRAND_JP}</span>
            </span>
          </div>
        </footer>
      </div>

      {lightbox && (
        <div className="aws-lightbox" role="dialog" aria-label="Photo" onClick={() => setLightbox(null)}>
          <img src={lightbox.list[lightbox.i].src} alt={lightbox.list[lightbox.i].caption ?? ''} />
          {lightbox.list[lightbox.i].caption && <p>{lightbox.list[lightbox.i].caption}</p>}
          <button type="button" className="aws-lightbox__close" aria-label="Close">
            ×
          </button>
        </div>
      )}
    </div>
  )
}
