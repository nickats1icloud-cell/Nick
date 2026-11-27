import { useEffect, useState } from 'react'
import PhotoManager from './PhotoManager.jsx'
import { adminApi } from '../../../lib/atsiworks/api.js'

function EventForm({ ev, onSubmit, submitLabel }) {
  return (
    <form
      className="awa-grid"
      onSubmit={(e) => {
        e.preventDefault()
        const fd = new FormData(e.currentTarget)
        onSubmit({
          title: fd.get('title').trim(),
          date: fd.get('date'),
          place: fd.get('place').trim() || null,
          summary: fd.get('summary').trim() || null,
        })
      }}
    >
      <label className="is-wide">
        Τίτλος (αγγλικά)
        <input name="title" defaultValue={ev?.title ?? ''} required />
      </label>
      <label>
        Ημερομηνία
        <input name="date" type="date" defaultValue={ev?.date ?? ''} required />
      </label>
      <label>
        Τοποθεσία
        <input name="place" defaultValue={ev?.place ?? ''} />
      </label>
      <label className="is-wide">
        Περιγραφή (αγγλικά)
        <textarea name="summary" rows={3} defaultValue={ev?.summary ?? ''} />
      </label>
      <button className="awa-btn awa-btn--red" type="submit">
        {submitLabel}
      </button>
    </form>
  )
}

/** Events: δημιουργία, επεξεργασία, διαγραφή, φωτογραφίες. */
export default function AdminEvents({ notify, onChange }) {
  const [events, setEvents] = useState(null)
  const [open, setOpen] = useState(null) // id | 'new'

  useEffect(() => {
    adminApi.events().then(setEvents)
  }, [])

  const create = async (row) => {
    try {
      const ev = await adminApi.createEvent(row)
      setEvents((all) => [ev, ...all].sort((a, b) => b.date.localeCompare(a.date)))
      setOpen(ev.id)
      notify('Το event δημιουργήθηκε. Πρόσθεσε φωτογραφίες από κάτω.')
      onChange()
    } catch (e) {
      notify(e.message, 'bad')
    }
  }
  const save = async (ev, row) => {
    try {
      await adminApi.saveEvent(ev.id, row)
      setEvents((all) => all.map((x) => (x.id === ev.id ? { ...x, ...row } : x)))
      notify('Αποθηκεύτηκε.')
      onChange()
    } catch (e) {
      notify(e.message, 'bad')
    }
  }
  const remove = async (ev) => {
    if (!window.confirm(`Διαγραφή του «${ev.title}» μαζί με τις φωτογραφίες του;`)) return
    try {
      await adminApi.deleteEvent(ev.id)
      setEvents((all) => all.filter((x) => x.id !== ev.id))
      setOpen(null)
      notify('Το event διαγράφηκε.')
      onChange()
    } catch (e) {
      notify(e.message, 'bad')
    }
  }

  if (!events) return <p className="awa-muted">Φόρτωση…</p>

  return (
    <>
      <section className="awa-card">
        {open === 'new' ? (
          <>
            <h2>Νέο event</h2>
            <EventForm onSubmit={create} submitLabel="Δημιουργία" />
          </>
        ) : (
          <button type="button" className="awa-btn awa-btn--red" onClick={() => setOpen('new')}>
            + Νέο event
          </button>
        )}
      </section>

      {events.length === 0 && <p className="awa-muted">Δεν υπάρχουν events ακόμα.</p>}

      {events.map((ev) => (
        <section key={ev.id} className="awa-card">
          <header className="awa-row">
            <div>
              <h2>{ev.title}</h2>
              <p className="awa-muted">
                {ev.date}
                {ev.place ? ` · ${ev.place}` : ''}
              </p>
            </div>
            <div className="awa-actions">
              <button type="button" className="awa-btn" onClick={() => setOpen(open === ev.id ? null : ev.id)}>
                {open === ev.id ? 'Κλείσιμο' : 'Επεξεργασία'}
              </button>
              <button type="button" className="awa-btn awa-btn--danger" onClick={() => remove(ev)}>
                Διαγραφή
              </button>
            </div>
          </header>
          {open === ev.id && (
            <>
              <EventForm ev={ev} onSubmit={(row) => save(ev, row)} submitLabel="Αποθήκευση" />
              <h3>Φωτογραφίες</h3>
              <PhotoManager owner={{ event_id: ev.id }} notify={notify} />
            </>
          )}
        </section>
      ))}
    </>
  )
}
