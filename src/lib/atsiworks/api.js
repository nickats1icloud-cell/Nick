import { supabase, PHOTO_BUCKET } from './supabase.js'
import { DEFAULT_SETTINGS, STATIC_CONTENT } from './content.js'

/**
 * Ανάγνωση/εγγραφή του περιεχομένου AtsiWorks στο Supabase.
 * Πίνακες: aw_cars, aw_events, aw_photos, aw_settings, aw_members, aw_invites.
 */

export const publicPhotoUrl = (path) =>
  supabase ? supabase.storage.from(PHOTO_BUCKET).getPublicUrl(path).data.publicUrl : path

const photoOut = (p) => ({ id: p.id, path: p.path, caption: p.caption, src: publicPhotoUrl(p.path) })

function settingsFromRows(rows) {
  const s = structuredClone(DEFAULT_SETTINGS)
  for (const r of rows ?? []) {
    if (r.key in s && r.value != null) {
      s[r.key] = typeof s[r.key] === 'object' && !Array.isArray(s[r.key]) ? { ...s[r.key], ...r.value } : r.value
    }
  }
  return s
}

/** Όλο το δημόσιο περιεχόμενο· σε αποτυχία γυρίζει τα στατικά δεδομένα. */
export async function loadContent() {
  if (!supabase) return STATIC_CONTENT
  try {
    const [cars, events, photos, settings] = await Promise.all([
      supabase.from('aw_cars').select('*').order('sort'),
      supabase.from('aw_events').select('*').order('date', { ascending: false }),
      supabase.from('aw_photos').select('*').order('sort').order('created_at'),
      supabase.from('aw_settings').select('*'),
    ])
    const err = cars.error || events.error || photos.error || settings.error
    if (err) throw err
    if (!cars.data.length) return STATIC_CONTENT
    return {
      source: 'db',
      cars: cars.data.map((c) => ({
        id: c.id,
        name: c.name,
        chassis: c.chassis,
        era: c.era,
        jp: c.jp,
        paint: c.paint,
        tagline: c.tagline,
        specs: { engine: c.engine, power: c.power, gearbox: c.gearbox, mods: c.mods },
        story: c.story,
        photos: photos.data.filter((p) => p.car_id === c.id).map(photoOut),
      })),
      events: events.data.map((e) => ({
        id: e.id,
        title: e.title,
        date: e.date,
        place: e.place,
        summary: e.summary,
        photos: photos.data.filter((p) => p.event_id === e.id).map(photoOut),
      })),
      gallery: photos.data.filter((p) => !p.car_id && !p.event_id).map(photoOut),
      settings: settingsFromRows(settings.data),
    }
  } catch (e) {
    console.warn('AtsiWorks: η βάση δεν απάντησε, χρησιμοποιώ τα στατικά δεδομένα.', e)
    return STATIC_CONTENT
  }
}

// ── Admin ──────────────────────────────────────────────────────────────────

/** Μικραίνει μια φωτογραφία στον browser (μεγαλύτερη πλευρά ≤ max) σε JPEG. */
async function shrink(file, max = 2000, quality = 0.86) {
  try {
    const bmp = await createImageBitmap(file)
    const k = Math.min(1, max / Math.max(bmp.width, bmp.height))
    if (k === 1 && file.size < 1.5e6) return file
    const c = document.createElement('canvas')
    c.width = Math.round(bmp.width * k)
    c.height = Math.round(bmp.height * k)
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height)
    const blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', quality))
    return blob ? new File([blob], file.name.replace(/\.\w+$/, '.jpg'), { type: 'image/jpeg' }) : file
  } catch {
    return file
  }
}

const check = ({ data, error }) => {
  if (error) throw error
  return data
}

export const adminApi = {
  cars: () => supabase.from('aw_cars').select('*').order('sort').then(check),
  saveCar: (id, patch) => supabase.from('aw_cars').update(patch).eq('id', id).then(check),

  events: () => supabase.from('aw_events').select('*').order('date', { ascending: false }).then(check),
  createEvent: (row) => supabase.from('aw_events').insert(row).select().single().then(check),
  saveEvent: (id, patch) => supabase.from('aw_events').update(patch).eq('id', id).then(check),
  deleteEvent: async (id) => {
    const photos = check(await supabase.from('aw_photos').select('path').eq('event_id', id))
    if (photos.length) await supabase.storage.from(PHOTO_BUCKET).remove(photos.map((p) => p.path))
    return supabase.from('aw_events').delete().eq('id', id).then(check)
  },

  photos: () => supabase.from('aw_photos').select('*').order('created_at', { ascending: false }).then(check),
  /** Ανέβασμα αρχείου και εγγραφή στη βάση· `owner` = { car_id } ή { event_id } ή {}. */
  uploadPhoto: async (original, owner = {}, caption = null) => {
    const file = await shrink(original)
    const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '')
    const folder = owner.car_id ? `cars/${owner.car_id}` : owner.event_id ? `events/${owner.event_id}` : 'misc'
    const path = `${folder}/${crypto.randomUUID()}.${ext}`
    check(await supabase.storage.from(PHOTO_BUCKET).upload(path, file, { contentType: file.type, upsert: false }))
    return supabase
      .from('aw_photos')
      .insert({ path, caption, car_id: owner.car_id ?? null, event_id: owner.event_id ?? null })
      .select()
      .single()
      .then(check)
  },
  savePhoto: (id, patch) => supabase.from('aw_photos').update(patch).eq('id', id).then(check),
  deletePhoto: async (photo) => {
    await supabase.storage.from(PHOTO_BUCKET).remove([photo.path])
    return supabase.from('aw_photos').delete().eq('id', photo.id).then(check)
  },

  settings: () => supabase.from('aw_settings').select('*').then((r) => settingsFromRows(check(r))),
  saveSetting: (key, value) => supabase.from('aw_settings').upsert({ key, value }).then(check),

  members: () => supabase.from('aw_members').select('*').order('created_at').then(check),
  setRole: (userId, role) => supabase.from('aw_members').update({ role }).eq('user_id', userId).then(check),
  removeMember: (userId) => supabase.from('aw_members').delete().eq('user_id', userId).then(check),
  invites: () => supabase.from('aw_invites').select('*').order('created_at').then(check),
  invite: (email, role) => supabase.from('aw_invites').upsert({ email: email.trim().toLowerCase(), role }).then(check),
  cancelInvite: (email) => supabase.from('aw_invites').delete().eq('email', email).then(check),
  myRole: async () => {
    const { data: u } = await supabase.auth.getUser()
    if (!u?.user) return null
    const r = check(await supabase.from('aw_members').select('role').eq('user_id', u.user.id).maybeSingle())
    return r?.role ?? null
  },
}
