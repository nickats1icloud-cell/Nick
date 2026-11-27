import { useEffect, useState } from 'react'
import CarArt from '../CarArt.jsx'
import PhotoManager from './PhotoManager.jsx'
import { adminApi } from '../../../lib/atsiworks/api.js'

const FIELDS = [
  ['name', 'Μοντέλο'],
  ['chassis', 'Πλαίσιο (π.χ. KE70)'],
  ['era', 'Χρονιές παραγωγής'],
  ['jp', 'Ιαπωνικά (διακοσμητικό)'],
  ['tagline', 'Σύντομη φράση (αγγλικά)', 'wide'],
  ['engine', 'Κινητήρας'],
  ['power', 'Ιπποδύναμη'],
  ['gearbox', 'Κιβώτιο'],
  ['mods', 'Mods', 'wide'],
]

/** Αυτοκίνητα: στοιχεία, χρώμα σχεδίου και φωτογραφίες. */
export default function AdminCars({ notify, onChange }) {
  const [cars, setCars] = useState(null)
  const [sel, setSel] = useState(null)

  useEffect(() => {
    adminApi.cars().then((c) => {
      setCars(c)
      setSel((s) => s ?? c[0]?.id)
    })
  }, [])

  if (!cars) return <p className="awa-muted">Φόρτωση…</p>
  const car = cars.find((c) => c.id === sel)

  const save = async (e) => {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    const patch = {}
    for (const [k] of FIELDS) patch[k] = fd.get(k)?.trim() || null
    patch.story = fd.get('story')?.trim() || null
    patch.paint = fd.get('paint')
    if (!patch.name || !patch.chassis) return notify('Μοντέλο και πλαίσιο είναι υποχρεωτικά.', 'bad')
    try {
      await adminApi.saveCar(car.id, patch)
      setCars((all) => all.map((c) => (c.id === car.id ? { ...c, ...patch } : c)))
      notify(`Το ${patch.chassis} αποθηκεύτηκε.`)
      onChange()
    } catch (err) {
      notify(err.message, 'bad')
    }
  }

  return (
    <>
      <div className="awa-tabs">
        {cars.map((c) => (
          <button key={c.id} type="button" className={c.id === sel ? 'is-active' : ''} onClick={() => setSel(c.id)}>
            {c.chassis}
          </button>
        ))}
      </div>
      {car && (
        <form key={car.id} className="awa-card awa-form" onSubmit={save}>
          <div className="awa-carprev">
            <CarArt model={car.id} paint={car.paint} />
          </div>
          <div className="awa-grid">
            {FIELDS.map(([k, label, wide]) => (
              <label key={k} className={wide ? 'is-wide' : undefined}>
                {label}
                <input name={k} defaultValue={car[k] ?? ''} />
              </label>
            ))}
            <label>
              Χρώμα στο σχέδιο
              <input
                name="paint"
                type="color"
                defaultValue={car.paint}
                onChange={(e) => setCars((all) => all.map((c) => (c.id === car.id ? { ...c, paint: e.target.value } : c)))}
              />
            </label>
            <label className="is-wide">
              Ιστορία (αγγλικά)
              <textarea name="story" rows={5} defaultValue={car.story ?? ''} />
            </label>
          </div>
          <button className="awa-btn awa-btn--red" type="submit">
            Αποθήκευση
          </button>
        </form>
      )}
      {car && (
        <section className="awa-card">
          <h2>Φωτογραφίες {car.chassis}</h2>
          <PhotoManager owner={{ car_id: car.id }} notify={notify} />
        </section>
      )}
    </>
  )
}
