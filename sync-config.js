/* MILO cloud sync settings (optional).
   Leave both values empty to run MILO as a local-only planner.
   To switch sync on: make a free Supabase project, run the SQL from README.md,
   then paste the Project URL and the anon public key below and deploy. */
window.MILO_SYNC = window.MILO_SYNC || { url: '', key: '' };
