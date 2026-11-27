import { useEffect, useState } from 'react'
import { supabase } from '../../../lib/atsiworks/supabase.js'
import { brandAsset } from '../../../lib/brand.js'

/**
 * Οθόνες σύνδεσης του admin: email/κωδικός → (πρώτη φορά) ενεργοποίηση 2FA
 * με QR → κωδικός 6 ψηφίων από την εφαρμογή του κινητού.
 * `step`: 'login' | 'enroll' | 'mfa'.
 */
export default function AdminAuth({ step, onDone }) {
  const [mode, setMode] = useState('login') // login | signup
  const [error, setError] = useState('')
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const [enroll, setEnroll] = useState(null) // { id, qr, secret }

  // Πρώτη φορά: φτιάχνει νέο TOTP factor (σβήνει τυχόν μισοτελειωμένα).
  useEffect(() => {
    if (step !== 'enroll') return
    let alive = true
    ;(async () => {
      const { data: f } = await supabase.auth.mfa.listFactors()
      for (const x of f?.all ?? []) {
        if (x.status !== 'verified') await supabase.auth.mfa.unenroll({ factorId: x.id })
      }
      const { data, error: e } = await supabase.auth.mfa.enroll({
        factorType: 'totp',
        friendlyName: `AtsiWorks ${new Date().toISOString().slice(0, 10)}`,
      })
      if (!alive) return
      if (e) setError(e.message)
      else setEnroll({ id: data.id, qr: data.totp.qr_code, secret: data.totp.secret })
    })()
    return () => {
      alive = false
    }
  }, [step])

  const run = (fn) => async (e) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      await fn(new FormData(e.currentTarget))
    } catch (err) {
      setError(err.message ?? String(err))
    } finally {
      setBusy(false)
    }
  }

  const login = run(async (fd) => {
    const email = fd.get('email').trim()
    const password = fd.get('password')
    if (mode === 'signup') {
      if (password.length < 12) throw new Error('Ο κωδικός θέλει τουλάχιστον 12 χαρακτήρες.')
      if (password !== fd.get('password2')) throw new Error('Οι δύο κωδικοί δεν ταιριάζουν.')
      const { data, error: e } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: `${location.origin}${import.meta.env.BASE_URL}atsiworks/admin` },
      })
      if (e) throw e
      if (!data.session) {
        setNote('Σου στείλαμε email επιβεβαίωσης. Πάτα τον σύνδεσμο και μετά συνδέσου εδώ.')
        setMode('login')
        return
      }
    } else {
      const { error: e } = await supabase.auth.signInWithPassword({ email, password })
      if (e) throw new Error(e.message === 'Invalid login credentials' ? 'Λάθος email ή κωδικός.' : e.message)
    }
    onDone()
  })

  const verify = run(async (fd) => {
    const code = String(fd.get('code')).replace(/\D/g, '')
    let factorId = enroll?.id
    if (step === 'mfa') {
      const { data } = await supabase.auth.mfa.listFactors()
      factorId = data?.totp?.[0]?.id
    }
    if (!factorId) throw new Error('Δεν βρέθηκε 2FA για τον λογαριασμό.')
    const { error: e } = await supabase.auth.mfa.challengeAndVerify({ factorId, code })
    if (e) throw new Error('Λάθος ή ληγμένος κωδικός. Δοκίμασε τον επόμενο που θα βγάλει η εφαρμογή.')
    onDone()
  })

  const logout = async () => {
    await supabase.auth.signOut()
    onDone()
  }

  return (
    <main className="awa-login">
      <div className="awa-login__box">
        <img src={brandAsset('atsiworks-logo.webp')} alt="AtsiWorks" className="awa-login__logo" width="900" height="655" />

        {step === 'login' && (
          <form onSubmit={login}>
            <h1>{mode === 'signup' ? 'Νέος λογαριασμός' : 'Σύνδεση'}</h1>
            {note && <p className="awa-note">{note}</p>}
            {mode === 'signup' && (
              <p className="awa-muted">
                Ο πρώτος λογαριασμός γίνεται admin. Οι επόμενοι χρειάζονται πρόσκληση από admin με το
                ίδιο email.
              </p>
            )}
            <label>
              Email
              <input name="email" type="email" autoComplete="username" required />
            </label>
            <label>
              Κωδικός
              <input
                name="password"
                type="password"
                autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                required
              />
            </label>
            {mode === 'signup' && (
              <label>
                Ξανά ο κωδικός
                <input name="password2" type="password" autoComplete="new-password" required />
              </label>
            )}
            <button className="awa-btn awa-btn--red" type="submit" disabled={busy}>
              {mode === 'signup' ? 'Δημιουργία' : 'Είσοδος'}
            </button>
            <button
              type="button"
              className="awa-link"
              onClick={() => {
                setMode(mode === 'signup' ? 'login' : 'signup')
                setError('')
              }}
            >
              {mode === 'signup' ? 'Έχω ήδη λογαριασμό' : 'Πρώτη φορά εδώ; Δημιούργησε λογαριασμό'}
            </button>
          </form>
        )}

        {step === 'enroll' && (
          <form onSubmit={verify}>
            <h1>Ενεργοποίηση 2FA</h1>
            <p className="awa-step">
              <b>1</b> Σκάναρε με εφαρμογή κωδικών (Google Authenticator, Authy…): «+» → «Σάρωση QR».
            </p>
            <div className="awa-qr">{enroll ? <img src={enroll.qr} alt="QR για την εφαρμογή 2FA" /> : '…'}</div>
            {enroll && (
              <p className="awa-muted awa-center">
                Δεν σκανάρει; «Εισαγωγή κλειδιού»: <code>{enroll.secret}</code>
              </p>
            )}
            <p className="awa-step">
              <b>2</b> Γράψε τον 6ψήφιο κωδικό που δείχνει τώρα η εφαρμογή.
            </p>
            <input
              name="code"
              className="awa-code"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="\d{6}"
              maxLength={6}
              placeholder="000000"
              required
            />
            <button className="awa-btn awa-btn--red" type="submit" disabled={busy || !enroll}>
              Ολοκλήρωση
            </button>
            <button type="button" className="awa-link" onClick={logout}>
              Αποσύνδεση
            </button>
          </form>
        )}

        {step === 'mfa' && (
          <form onSubmit={verify}>
            <h1>Κωδικός 2FA</h1>
            <p className="awa-muted">Γράψε τον 6ψήφιο κωδικό από την εφαρμογή του κινητού σου.</p>
            <input
              name="code"
              className="awa-code"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="\d{6}"
              maxLength={6}
              placeholder="000000"
              required
              autoFocus
            />
            <button className="awa-btn awa-btn--red" type="submit" disabled={busy}>
              Επιβεβαίωση
            </button>
            <button type="button" className="awa-link" onClick={logout}>
              Αποσύνδεση
            </button>
          </form>
        )}

        {error && (
          <p className="awa-error" role="alert">
            {error}
          </p>
        )}
      </div>
    </main>
  )
}
