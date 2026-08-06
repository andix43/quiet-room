export interface AmbientTrack {
  id: string;
  label: string;
  /** File name inside the Supabase `ambient` bucket, or /public/audio in local mode. */
  file: string | null;
  credit?: string;
}

/**
 * Swap the file names for whatever you upload — see README section "Audio".
 * Every file must be royalty-free or licensed by you; record the source in `credit`.
 */
export const AMBIENT_TRACKS: AmbientTrack[] = [
  { id: "silence", label: "Silence", file: null },
  { id: "lofi", label: "Lo-fi", file: "lofi.mp3", credit: "replace me" },
  { id: "nature", label: "Nature", file: "nature.mp3", credit: "replace me" },
  { id: "white_noise", label: "White noise", file: "white-noise.mp3", credit: "replace me" },
];
