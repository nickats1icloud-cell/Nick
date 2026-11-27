# AtsiWorks — βάση (Supabase)

Project: `nickats1icloud-cell's Project` (`syqylbivlflqsivhkjfg`, eu-central-1).
Οι μεταναστεύσεις εφαρμόστηκαν με τη σειρά `001`, `002`.

- Δημόσια ανάγνωση: `aw_cars`, `aw_events`, `aw_photos`, `aw_settings`, bucket `atsiworks`.
- Εγγραφή: μόνο μέλη του `aw_members` (admin/editor) **με 2FA** (`aal2`) — το
  ελέγχουν οι πολιτικές RLS μέσω `aw_private.aw_is_editor()/aw_is_admin()`.
- Ο **πρώτος** λογαριασμός που γράφεται γίνεται admin. Κάθε επόμενος
  χρειάζεται πρόσκληση (`aw_invites`) με το ίδιο email· χωρίς αυτήν ο
  λογαριασμός δημιουργείται αλλά δεν έχει κανένα δικαίωμα.
- Ο τελευταίος admin δεν μπορεί να αφαιρεθεί ή να υποβιβαστεί.

Ρυθμίσεις στο Supabase dashboard → Authentication → URL Configuration:
Site URL `https://nickats1icloud-cell.github.io/Nick/atsiworks/admin` και στα
Redirect URLs το ίδιο, ώστε ο σύνδεσμος επιβεβαίωσης email να γυρίζει στο admin.

Το δωρεάν πλάνο κάνει παύση στο project μετά από ~1 εβδομάδα χωρίς κίνηση·
τότε το site δείχνει τα στατικά δεδομένα του `src/lib/atsiworks/content.js`
μέχρι να γίνει restore από το dashboard.
