import { useEffect, useState } from 'react'
import { adminApi } from '../../../lib/atsiworks/api.js'

/** Κείμενα αρχικής, σύνδεσμοι social και λειτουργία συντήρησης. */
export default function AdminSite({ notify, onChange }) {
  const [s, setS] = useState(null)

  useEffect(() => {
    adminApi.settings().then(setS)
  }, [])

  if (!s) return <p className="awa-muted">Φόρτωση…</p>

  const save = async (e) => {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    const next = {
      eyebrow: fd.get('eyebrow').trim(),
      heroTitle: fd.get('heroTitle').trim(),
      heroSub: fd.get('heroSub').trim(),
      socials: {
        instagram: fd.get('instagram').trim(),
        tiktok: fd.get('tiktok').trim(),
        facebook: fd.get('facebook').trim(),
      },
      maintenance: { on: fd.get('maint') === 'on', message: fd.get('maintMsg').trim() },
    }
    try {
      for (const [k, v] of Object.entries(next)) await adminApi.saveSetting(k, v)
      setS(next)
      notify('Οι ρυθμίσεις αποθηκεύτηκαν.')
      onChange()
    } catch (err) {
      notify(err.message, 'bad')
    }
  }

  return (
    <form className="awa-card awa-form" onSubmit={save}>
      <h2>Αρχική σελίδα</h2>
      <div className="awa-grid">
        <label className="is-wide">
          Μικρός τίτλος (πάνω από το λογότυπο)
          <input name="eyebrow" defaultValue={s.eyebrow} />
        </label>
        <label className="is-wide">
          Μεγάλος τίτλος
          <input name="heroTitle" defaultValue={s.heroTitle} required />
        </label>
        <label className="is-wide">
          Υπότιτλος
          <textarea name="heroSub" rows={2} defaultValue={s.heroSub} />
        </label>
      </div>

      <h2>Social</h2>
      <div className="awa-grid">
        <label className="is-wide">
          Instagram
          <input name="instagram" type="url" defaultValue={s.socials.instagram} />
        </label>
        <label className="is-wide">
          TikTok
          <input name="tiktok" type="url" defaultValue={s.socials.tiktok} />
        </label>
        <label className="is-wide">
          Facebook
          <input name="facebook" type="url" defaultValue={s.socials.facebook} />
        </label>
      </div>

      <h2>Συντήρηση</h2>
      <label className="awa-check">
        <input name="maint" type="checkbox" defaultChecked={s.maintenance.on} />
        Το site δείχνει μόνο μήνυμα συντήρησης
      </label>
      <label>
        Μήνυμα (αγγλικά)
        <input name="maintMsg" defaultValue={s.maintenance.message} />
      </label>

      <button className="awa-btn awa-btn--red" type="submit">
        Αποθήκευση
      </button>
    </form>
  )
}
