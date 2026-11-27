import { useEffect, useState } from 'react'
import { STATIC_CONTENT } from '../lib/atsiworks/content.js'

/**
 * Το περιεχόμενο του site AtsiWorks. Ξεκινά με τα στατικά δεδομένα (ώστε να μη
 * φαίνεται άδειο) και τα αντικαθιστά όταν απαντήσει η βάση. Ένα κοινό
 * αίτημα για όλη τη σελίδα· `refresh()` ξαναφορτώνει (π.χ. μετά από αλλαγή).
 */
let cache = null

export function refreshAtsiContent() {
  // Δυναμικό import: η βιβλιοθήκη του Supabase δεν μπαίνει στο αρχικό bundle.
  cache = import('../lib/atsiworks/api.js').then((m) => m.loadContent())
  return cache
}

export default function useAtsiContent() {
  const [content, setContent] = useState(STATIC_CONTENT)

  useEffect(() => {
    let alive = true
    ;(cache ?? refreshAtsiContent()).then((c) => {
      if (alive) setContent(c)
    })
    return () => {
      alive = false
    }
  }, [])

  return content
}
