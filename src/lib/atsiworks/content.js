/**
 * Περιεχόμενο του site AtsiWorks (το site είναι στα αγγλικά).
 *
 * Για να προσθέσεις φωτογραφίες: βάλε τα αρχεία στο
 *   public/atsiworks/cars/<id>/…     (για αυτοκίνητο)
 *   public/atsiworks/events/<id>/…   (για event)
 * και γράψε το όνομα του αρχείου στη λίστα `photos` του αντίστοιχου στοιχείου,
 * π.χ. { file: 'front.jpg', caption: 'Fresh wheels' }.
 * Όσο μια λίστα είναι άδεια, το site δείχνει κενά πλαίσια «Photo coming soon».
 *
 * Τα πεδία με `null` εμφανίζονται ως «TBA» — συμπλήρωσέ τα με τα πραγματικά
 * στοιχεία κάθε αυτοκινήτου.
 */

export const CARS = [
  {
    id: 'ke70',
    name: 'Toyota Corolla',
    chassis: 'KE70',
    era: '1979–1987',
    jp: 'カローラ',
    paint: '#c4521d',
    tagline: 'Boxy, light and rear-wheel drive. Old-school done right.',
    specs: { engine: null, power: null, gearbox: null, mods: null },
    story: null,
    photos: [],
  },
  {
    id: 'eg5',
    name: 'Honda Civic',
    chassis: 'EG5',
    era: '1991–1995',
    jp: 'シビック',
    paint: '#3d5bb5',
    tagline: 'Short wheelbase, high revs, all attitude.',
    specs: { engine: null, power: null, gearbox: null, mods: null },
    story: null,
    photos: [],
  },
  {
    id: 'e36',
    name: 'BMW 3 Series Coupé',
    chassis: 'E36',
    era: '1990–2000',
    jp: 'ビーエム',
    paint: '#15171b',
    tagline: 'Long hood, straight six energy, built to go sideways.',
    specs: { engine: null, power: null, gearbox: null, mods: null },
    story: null,
    photos: [],
  },
]

/**
 * Events: { id, title, date: 'YYYY-MM-DD', place, summary, photos: [] }.
 * Άδεια λίστα = η σελίδα δείχνει «coming soon» με σύνδεσμο στα social.
 */
export const EVENTS = []

export const SPEC_LABELS = {
  engine: 'Engine',
  power: 'Power',
  gearbox: 'Gearbox',
  mods: 'Mods',
}

/** Πλήρης διαδρομή μιας στατικής φωτογραφίας, με το base του GitHub Pages. */
export const photoUrl = (kind, id, file) =>
  `${import.meta.env.BASE_URL}atsiworks/${kind}/${id}/${file}`

/** Προεπιλεγμένα κείμενα της αρχικής (το admin τα αλλάζει στη βάση). */
export const DEFAULT_SETTINGS = {
  eyebrow: 'JDM · Euro · Garage culture',
  heroTitle: 'Built in the garage.',
  heroSub: 'A KE70, an EG5 and an E36 — our cars, our builds and the events we take them to.',
  socials: {
    instagram: 'https://www.instagram.com/atsiworks/',
    tiktok: 'https://www.tiktok.com/@atsiworks',
    facebook: 'https://www.facebook.com/AtsiWorks/',
  },
  maintenance: { on: false, message: 'We are tuning the site. Back soon.' },
}

/**
 * Το περιεχόμενο σε κανονικοποιημένη μορφή — την ίδια που επιστρέφει και η
 * βάση (`api.js`): οι φωτογραφίες έχουν ήδη `src`.
 */
export const STATIC_CONTENT = {
  source: 'static',
  cars: CARS.map((c) => ({
    ...c,
    photos: c.photos.map((p) => ({ ...p, src: photoUrl('cars', c.id, p.file) })),
  })),
  events: EVENTS.map((e) => ({
    ...e,
    photos: e.photos.map((p) => ({ ...p, src: photoUrl('events', e.id, p.file) })),
  })),
  settings: DEFAULT_SETTINGS,
}

/** Όλες οι φωτογραφίες, για τη σελίδα Gallery. */
export function allPhotos(content) {
  const out = []
  for (const c of content.cars) for (const p of c.photos) out.push({ ...p, from: c.chassis })
  for (const e of content.events) for (const p of e.photos) out.push({ ...p, from: e.title })
  for (const p of content.gallery ?? []) out.push(p)
  return out
}
