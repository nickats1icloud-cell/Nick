import { useCallback, useEffect, useState } from 'react'
import AdminAuth from '../components/atsiworks/admin/AdminAuth.jsx'
import AdminCars from '../components/atsiworks/admin/AdminCars.jsx'
import AdminEvents from '../components/atsiworks/admin/AdminEvents.jsx'
import AdminSite from '../components/atsiworks/admin/AdminSite.jsx'
import AdminUsers from '../components/atsiworks/admin/AdminUsers.jsx'
import AdminAccount from '../components/atsiworks/admin/AdminAccount.jsx'
import PhotoManager from '../components/atsiworks/admin/PhotoManager.jsx'
import { supabase } from '../lib/atsiworks/supabase.js'
import { adminApi } from '../lib/atsiworks/api.js'
import { refreshAtsiContent } from '../hooks/useAtsiContent.js'
import { brandAsset } from '../lib/brand.js'

/**
 * Admin του AtsiWorks (`/atsiworks/admin`), στο πνεύμα του admin του Nattsu:
 * σύνδεση με κωδικό + 2FA, πλαϊνό μενού, ενότητες περιεχομένου και χρηστών.
 * Τα δικαιώματα τα επιβάλλει η βάση (RLS: μέλος + aal2) — το UI απλώς κρύβει
 * ό,τι δεν μπορείς να κάνεις.
 */

const SECTIONS = [
  ['dashboard', 'Αρχική'],
  ['cars', 'Αυτοκίνητα'],
  ['events', 'Events'],
  ['photos', 'Gallery'],
  ['site', 'Κείμενα & social'],
  ['users', 'Χρήστες & ρόλοι', 'admin'],
  ['account', 'Ο λογαριασμός μου'],
]

function readHash() {
  const h = location.hash.replace('#', '')
  return SECTIONS.some(([id]) => id === h) ? h : 'dashboard'
}

export default function AtsiAdmin() {
  // 'loading' | 'login' | 'enroll' | 'mfa' | 'norole' | 'ready'
  const [phase, setPhase] = useState('loading')
  const [user, setUser] = useState(null)
  const [role, setRole] = useState(null)
  const [section, setSection] = useState(readHash)
  const [toast, setToast] = useState(null)
  const [stats, setStats] = useState(null)
  const [menuOpen, setMenuOpen] = useState(false)

  const notify = useCallback((msg, tone = 'good') => {
    setToast({ msg, tone, at: Date.now() })
  }, [])

  useEffect(() => {
    if (!toast) return undefined
    const id = setTimeout(() => setToast(null), 3500)
    return () => clearTimeout(id)
  }, [toast])

  // Ποιο βήμα της σύνδεσης χρειάζεται τώρα.
  const resolve = useCallback(async () => {
    if (!supabase) return setPhase('noconfig')
    const { data } = await supabase.auth.getSession()
    if (!data.session) return setPhase('login')
    setUser(data.session.user)
    const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel()
    if (aal.currentLevel !== 'aal2') return setPhase(aal.nextLevel === 'aal2' ? 'mfa' : 'enroll')
    const r = await adminApi.myRole().catch(() => null)
    setRole(r)
    setPhase(r ? 'ready' : 'norole')
  }, [])

  useEffect(() => {
    const prevTitle = document.title
    document.title = 'Garage'
    const meta = document.createElement('meta')
    meta.name = 'robots'
    meta.content = 'noindex, nofollow'
    document.head.appendChild(meta)
    resolve()
    const onHash = () => setSection(readHash())
    window.addEventListener('hashchange', onHash)
    return () => {
      document.title = prevTitle
      meta.remove()
      window.removeEventListener('hashchange', onHash)
    }
  }, [resolve])

  useEffect(() => {
    if (phase !== 'ready' || section !== 'dashboard') return
    Promise.all([adminApi.cars(), adminApi.events(), adminApi.photos(), adminApi.settings()])
      .then(([c, e, p, s]) => setStats({ cars: c.length, events: e.length, photos: p.length, maint: s.maintenance.on }))
      .catch(() => setStats(null))
  }, [phase, section])

  const go = (id) => {
    location.hash = id
    setSection(id)
    setMenuOpen(false)
  }
  const logout = async () => {
    await supabase.auth.signOut()
    setRole(null)
    setPhase('login')
  }
  const changed = () => refreshAtsiContent()

  if (phase === 'loading') return <div className="awa awa-center-screen">Φόρτωση…</div>
  if (phase === 'noconfig')
    return (
      <div className="awa awa-center-screen">
        Το admin δεν έχει συνδεθεί ακόμα με βάση (κενό `SUPABASE_URL` στο `src/lib/atsiworks/supabase.js`).
      </div>
    )
  if (phase === 'login' || phase === 'enroll' || phase === 'mfa')
    return (
      <div className="awa">
        <AdminAuth step={phase} onDone={resolve} />
      </div>
    )
  if (phase === 'norole')
    return (
      <div className="awa awa-center-screen">
        <div className="awa-login__box">
          <h1>Χωρίς πρόσβαση</h1>
          <p className="awa-muted">
            Ο λογαριασμός {user?.email} δεν είναι μέλος της ομάδας. Ζήτα από έναν admin να σε προσκαλέσει
            με αυτό το email, και μετά δημιούργησε ξανά λογαριασμό.
          </p>
          <button type="button" className="awa-btn" onClick={logout}>
            Αποσύνδεση
          </button>
        </div>
      </div>
    )

  const visible = SECTIONS.filter(([, , need]) => !need || need === role)
  const title = SECTIONS.find(([id]) => id === section)?.[1]
  const site = `${import.meta.env.BASE_URL}atsiworks`

  return (
    <div className="awa awa-app">
      <aside className={`awa-side${menuOpen ? ' is-open' : ''}`}>
        <a className="awa-side__logo" href={site} target="_blank" rel="noopener" title="Άνοιγμα του site">
          <img src={brandAsset('atsiworks-logo.webp')} alt="AtsiWorks" width="900" height="655" />
        </a>
        <nav className="awa-side__nav">
          {visible.map(([id, label]) => (
            <button key={id} type="button" className={id === section ? 'is-active' : ''} onClick={() => go(id)}>
              {label}
            </button>
          ))}
        </nav>
        <div className="awa-side__user">
          <span>{user?.email}</span>
          <button type="button" onClick={logout}>
            Αποσύνδεση
          </button>
        </div>
      </aside>
      <button type="button" className="awa-menu" onClick={() => setMenuOpen((v) => !v)} aria-label="Μενού">
        ☰
      </button>

      <main className="awa-main">
        {stats?.maint && <div className="awa-maint">Το site είναι σε λειτουργία συντήρησης.</div>}
        <header className="awa-main__head">
          <p className="awa-eyebrow">AtsiWorks admin</p>
          <h1>{title}</h1>
        </header>

        {section === 'dashboard' && (
          <>
            <div className="awa-stats">
              {[
                ['Αυτοκίνητα', stats?.cars, 'cars'],
                ['Events', stats?.events, 'events'],
                ['Φωτογραφίες', stats?.photos, 'photos'],
              ].map(([label, n, id]) => (
                <button key={id} type="button" className="awa-stat" onClick={() => go(id)}>
                  <strong>{n ?? '—'}</strong>
                  <span>{label}</span>
                </button>
              ))}
            </div>
            <section className="awa-card">
              <h2>Γρήγορα</h2>
              <ul className="awa-list">
                <li>
                  <button type="button" className="awa-link" onClick={() => go('events')}>
                    + Νέο event με φωτογραφίες
                  </button>
                </li>
                <li>
                  <button type="button" className="awa-link" onClick={() => go('cars')}>
                    Συμπλήρωσε τα στοιχεία των αυτοκινήτων
                  </button>
                </li>
                <li>
                  <a className="awa-link" href={site} target="_blank" rel="noopener">
                    Άνοιγμα του site ↗
                  </a>
                </li>
              </ul>
            </section>
          </>
        )}
        {section === 'cars' && <AdminCars notify={notify} onChange={changed} />}
        {section === 'events' && <AdminEvents notify={notify} onChange={changed} />}
        {section === 'photos' && (
          <section className="awa-card">
            <p className="awa-muted">
              Φωτογραφίες που δεν ανήκουν σε αυτοκίνητο ή event — εμφανίζονται μόνο στη Gallery. Οι
              φωτογραφίες αυτοκινήτων και events μπαίνουν από τις δικές τους ενότητες.
            </p>
            <PhotoManager owner={{}} notify={notify} />
          </section>
        )}
        {section === 'site' && <AdminSite notify={notify} onChange={changed} />}
        {section === 'users' && role === 'admin' && <AdminUsers notify={notify} me={user?.id} />}
        {section === 'account' && <AdminAccount notify={notify} email={user?.email} role={role} onLogout={logout} />}
      </main>

      {toast && (
        <div key={toast.at} className={`awa-toast awa-toast--${toast.tone}`} role="status">
          {toast.msg}
        </div>
      )}
    </div>
  )
}
