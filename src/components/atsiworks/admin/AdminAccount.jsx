import { useEffect, useState } from 'react'
import { supabase } from '../../../lib/atsiworks/supabase.js'

/** Ο λογαριασμός μου: αλλαγή κωδικού, κατάσταση 2FA, αποσύνδεση. */
export default function AdminAccount({ notify, email, role, onLogout }) {
  const [factors, setFactors] = useState([])

  useEffect(() => {
    supabase.auth.mfa.listFactors().then(({ data }) => setFactors(data?.totp ?? []))
  }, [])

  const changePassword = async (e) => {
    e.preventDefault()
    const form = e.currentTarget
    const fd = new FormData(form)
    const password = fd.get('password')
    if (password.length < 12) return notify('Ο κωδικός θέλει τουλάχιστον 12 χαρακτήρες.', 'bad')
    if (password !== fd.get('password2')) return notify('Οι δύο κωδικοί δεν ταιριάζουν.', 'bad')
    const { error } = await supabase.auth.updateUser({ password })
    if (error) return notify(error.message, 'bad')
    form.reset()
    notify('Ο κωδικός άλλαξε.')
  }

  return (
    <>
      <section className="awa-card">
        <h2>Στοιχεία</h2>
        <p>
          {email} · <span className="awa-pill">{role}</span>
        </p>
        <p className="awa-muted">
          2FA: {factors.length ? `ενεργό (${factors.map((f) => f.friendly_name).join(', ')})` : 'ανενεργό'}
        </p>
        <button type="button" className="awa-btn" onClick={onLogout}>
          Αποσύνδεση
        </button>
      </section>
      <form className="awa-card awa-form" onSubmit={changePassword}>
        <h2>Αλλαγή κωδικού</h2>
        <div className="awa-grid">
          <label>
            Νέος κωδικός
            <input name="password" type="password" autoComplete="new-password" required />
          </label>
          <label>
            Ξανά
            <input name="password2" type="password" autoComplete="new-password" required />
          </label>
        </div>
        <button className="awa-btn awa-btn--red" type="submit">
          Αλλαγή
        </button>
      </form>
    </>
  )
}
