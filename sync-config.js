/* MILO cloud sync settings (optional).
   The hosted MILO site has cloud sync built in (it uses the site's own store).
   Leave both values empty to use the built-in sync.
   To use a Supabase project instead, fill in its Project URL and anon public key. */
window.MILO_SYNC = window.MILO_SYNC || { url: '', key: '' };
