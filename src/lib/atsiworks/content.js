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
    paint: '#d9cdb4',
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
    paint: '#e8e6e1',
    tagline: 'Short wheelbase, high revs, all attitude.',
    specs: { engine: null, power: null, gearbox: null, mods: null },
    story: null,
    photos: [],
  },
  {
    id: 'e36',
    name: 'BMW 3 Series',
    chassis: 'E36',
    era: '1990–2000',
    jp: 'ビーエム',
    paint: '#1f2a44',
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

/** Πλήρης διαδρομή μιας φωτογραφίας, με το base του GitHub Pages. */
export const photoUrl = (kind, id, file) =>
  `${import.meta.env.BASE_URL}atsiworks/${kind}/${id}/${file}`

/** Όλες οι φωτογραφίες του site, για τη σελίδα Gallery. */
export function allPhotos() {
  const out = []
  for (const c of CARS) {
    for (const p of c.photos) out.push({ ...p, src: photoUrl('cars', c.id, p.file), from: c.chassis })
  }
  for (const e of EVENTS) {
    for (const p of e.photos) out.push({ ...p, src: photoUrl('events', e.id, p.file), from: e.title })
  }
  return out
}
