import { BRAND_JP, INSTAGRAM_HANDLE, INSTAGRAM_URL, brandAsset } from '../lib/brand.js'

export default function About() {
  return (
    <section className="aw-about">
      <img
        className="aw-about__badge"
        src={brandAsset('atsiworks-badge.jpg')}
        alt="Το στρογγυλό σήμα της AtsiWorks"
        width="512"
        height="512"
      />
      <div>
        <p className="aw-eyebrow">
          Σχετικά <span className="jp">{BRAND_JP}</span>
        </p>
        <h1>AtsiWorks</h1>
        <p>
          Η AtsiWorks είναι ένα γκαράζ για sim racing: εδώ σχεδιάζονται και δοκιμάζονται τα
          εργαλεία που μπαίνουν στο rig, από ψηφιακά καντράν μέχρι button boxes και πεντάλ με
          Arduino.
        </p>
        <p>
          Δίπλα στις κατασκευές τρέχει και ένα ελληνόφωνο podcast για sim racing, με δικό του
          εργαλείο που αναλύει κάθε επεισόδιο και προτείνει πώς να γίνει καλύτερο.
        </p>
        <h2>Τι θα βρεις εδώ</h2>
        <ul>
          <li>
            <strong>Καντράν</strong>: όργανα αυτοκινήτου με προσομοίωση που οδηγείς.
          </li>
          <li>
            <strong>Εργαστήριο</strong>: σχεδίαση και δοκιμή κατασκευών Arduino.
          </li>
          <li>
            <strong>Podcast</strong>: ανάλυση επεισοδίων και συμβουλές παρουσίασης.
          </li>
          <li>
            <strong>Γραφείο</strong>: το γκαράζ σε πρώτο πρόσωπο.
          </li>
        </ul>
        <p>
          Για νέα και builds:{' '}
          <a href={INSTAGRAM_URL} target="_blank" rel="noopener">
            {INSTAGRAM_HANDLE}
          </a>{' '}
          στο Instagram.
        </p>
      </div>
    </section>
  )
}
