Drop ambient audio here when running in local mode (no Supabase configured):
  lofi.mp3, nature.mp3, white-noise.mp3, breathing-guide.mp3

In cloud mode these same file names are read from the Supabase `ambient` bucket.
File names are declared in src/features/ambient-sound/library.ts.
