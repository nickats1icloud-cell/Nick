import { useState } from 'react'
import AtsiSite from '../atsiworks/AtsiSite.jsx'

/**
 * Ο browser της οθόνης: δικό του ιστορικό (πίσω/μπροστά) και μπάρα
 * διευθύνσεων, με το site AtsiWorks μέσα. Κάθε αλλαγή σελίδας αναφέρεται προς
 * τα πάνω (`onPathChange`), ώστε το «Full screen» να ανοίγει την ίδια σελίδα.
 */
export default function MiniSite({ initialPath = '', onPathChange }) {
  const [hist, setHist] = useState({ stack: [initialPath], i: 0 })
  const path = hist.stack[hist.i]

  const go = (p) => {
    if (p === path) return
    setHist(({ stack, i }) => ({ stack: [...stack.slice(0, i + 1), p], i: i + 1 }))
    onPathChange?.(p)
  }
  const step = (d) => {
    const i = Math.max(0, Math.min(hist.stack.length - 1, hist.i + d))
    setHist((h) => ({ ...h, i }))
    onPathChange?.(hist.stack[i])
  }

  return (
    <div className="site">
      <div className="site__chrome">
        <button type="button" onClick={() => step(-1)} disabled={hist.i === 0} aria-label="Πίσω">
          ‹
        </button>
        <button
          type="button"
          onClick={() => step(1)}
          disabled={hist.i === hist.stack.length - 1}
          aria-label="Μπροστά"
        >
          ›
        </button>
        <button type="button" onClick={() => go('')} aria-label="Αρχική">
          ⌂
        </button>
        <div className="site__url">
          <span className="site__lock" aria-hidden="true" />
          atsiworks.gr/{path}
        </div>
      </div>
      <div className="site__frame">
        <AtsiSite mode="embed" path={path} go={go} />
      </div>
    </div>
  )
}
