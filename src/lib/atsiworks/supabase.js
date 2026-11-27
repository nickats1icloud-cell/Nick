import { createClient } from '@supabase/supabase-js'

/**
 * Σύνδεση με το Supabase του AtsiWorks. Το URL και το publishable key είναι
 * δημόσια από σχεδιασμό — την ασφάλεια την κάνουν οι πολιτικές RLS στη βάση
 * (βλ. `supabase/atsiworks/`). Αν μείνουν κενά, το site δουλεύει με τα στατικά
 * δεδομένα του `content.js` και το admin δείχνει ότι δεν έχει ρυθμιστεί.
 */
export const SUPABASE_URL = 'https://syqylbivlflqsivhkjfg.supabase.co'
export const SUPABASE_KEY = 'sb_publishable_gAW-0RCOKEnpmrbT3GqlEg_00tosBWp'

export const supabase =
  SUPABASE_URL && SUPABASE_KEY
    ? createClient(SUPABASE_URL, SUPABASE_KEY, {
        auth: { persistSession: true, storageKey: 'atsiworks-auth' },
      })
    : null

export const PHOTO_BUCKET = 'atsiworks'
