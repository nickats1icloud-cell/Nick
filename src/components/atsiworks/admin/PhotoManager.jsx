import { useEffect, useState } from 'react'
import { adminApi, publicPhotoUrl } from '../../../lib/atsiworks/api.js'

/**
 * Φωτογραφίες ενός αυτοκινήτου / event / της gallery: ανέβασμα (πολλά μαζί,
 * με σμίκρυνση στον browser), λεζάντα, διαγραφή.
 * `owner`: { car_id } | { event_id } | {} (= γενική gallery).
 */
export default function PhotoManager({ owner, notify }) {
  const [photos, setPhotos] = useState(null)
  const [busy, setBusy] = useState('')
  const key = owner.car_id ?? owner.event_id ?? 'misc'

  useEffect(() => {
    let alive = true
    adminApi.photos().then((all) => {
      if (!alive) return
      setPhotos(
        all.filter((p) =>
          owner.car_id ? p.car_id === owner.car_id : owner.event_id ? p.event_id === owner.event_id : !p.car_id && !p.event_id,
        ),
      )
    })
    return () => {
      alive = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- το `key` συνοψίζει το owner
  }, [key])

  const upload = async (files) => {
    const list = [...files]
    try {
      for (let i = 0; i < list.length; i++) {
        setBusy(`Ανέβασμα ${i + 1}/${list.length}…`)
        const row = await adminApi.uploadPhoto(list[i], owner)
        setPhotos((p) => [row, ...(p ?? [])])
      }
      notify(`Ανέβηκαν ${list.length} φωτογραφίες.`)
    } catch (e) {
      notify(e.message, 'bad')
    } finally {
      setBusy('')
    }
  }

  const caption = async (p, text) => {
    if ((p.caption ?? '') === text) return
    try {
      await adminApi.savePhoto(p.id, { caption: text || null })
      setPhotos((all) => all.map((x) => (x.id === p.id ? { ...x, caption: text } : x)))
      notify('Η λεζάντα αποθηκεύτηκε.')
    } catch (e) {
      notify(e.message, 'bad')
    }
  }

  const remove = async (p) => {
    if (!window.confirm('Διαγραφή αυτής της φωτογραφίας;')) return
    try {
      await adminApi.deletePhoto(p)
      setPhotos((all) => all.filter((x) => x.id !== p.id))
      notify('Η φωτογραφία διαγράφηκε.')
    } catch (e) {
      notify(e.message, 'bad')
    }
  }

  return (
    <div className="awa-photos">
      <label className={`awa-drop${busy ? ' is-busy' : ''}`}>
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          multiple
          disabled={Boolean(busy)}
          onChange={(e) => {
            upload(e.target.files)
            e.target.value = ''
          }}
        />
        <strong>{busy || '+ Πρόσθεσε φωτογραφίες'}</strong>
        <span>JPG, PNG, WebP · μικραίνουν αυτόματα στα 2000px</span>
      </label>
      {photos === null ? (
        <p className="awa-muted">Φόρτωση…</p>
      ) : (
        photos.map((p) => (
          <figure key={p.id} className="awa-photo">
            <img src={publicPhotoUrl(p.path)} alt={p.caption ?? ''} loading="lazy" />
            <input
              defaultValue={p.caption ?? ''}
              placeholder="Λεζάντα (αγγλικά)"
              onBlur={(e) => caption(p, e.target.value.trim())}
            />
            <button type="button" className="awa-x" onClick={() => remove(p)} aria-label="Διαγραφή">
              ×
            </button>
          </figure>
        ))
      )}
    </div>
  )
}
