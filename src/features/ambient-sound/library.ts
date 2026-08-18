export interface AmbientTrack {
  id: string;
  label: string;
  /** File name in the Supabase `ambient` bucket, or /public/audio in local mode. */
  file: string;
  /** Source + licence. CC-BY obliges you to credit; fill public/audio/CREDITS.md too. */
  credit?: string;
}

export interface AmbientCategory {
  id: string;
  label: string;
  /** One line on what this group is for, shown under the tabs. */
  hint: string;
  tracks: AmbientTrack[];
}

/**
 * Grouped by what a sound *does* for you rather than where it was recorded — someone
 * opening this is choosing a working condition, not browsing a field-recording archive.
 * Adding a track is one line; `file` must match the uploaded name exactly.
 */
export const AMBIENT_CATEGORIES: AmbientCategory[] = [
  {
    id: "steady",
    label: "Steady noise",
    hint: "Even and featureless. Covers other sound without asking for attention.",
    tracks: [
      { id: "traffic-driving", label: "Driving", file: "trafficdriving.mp3" },
      { id: "toilet", label: "Running water", file: "toilet.mp3" },
      { id: "rainy-restaurant", label: "Rain outside", file: "rainyrestaurant.mp3" },
    ],
  },
  {
    id: "people",
    label: "People nearby",
    hint: "Company without conversation.",
    tracks: [
      { id: "studio-cafe", label: "Studio café", file: "studiocafe.mp3" },
      { id: "street-cafe-norway", label: "Street café", file: "streetcafenorway.mp3" },
      { id: "barcelona-restaurant", label: "Barcelona", file: "barcelonarestaurant.mp3" },
      { id: "chinese-restaurant", label: "Chinese restaurant", file: "chineserestaurant.mp3" },
      { id: "classical-restaurant", label: "Classical music", file: "classicalrestaurant.mp3" },
      { id: "fancy-restaurant", label: "Somewhere fancy", file: "fancyrestaurant.mp3" },
      { id: "salad-king", label: "Salad King", file: "saladking.mp3" },
      { id: "history-classroom", label: "History class", file: "historyclassroom.mp3" },
      { id: "outdoor-university", label: "Campus outside", file: "outdooruniversity.mp3" },
    ],
  },
  {
    id: "electronic",
    label: "Electronic",
    hint: "A pulse to move to. Some brains start better with a beat.",
    tracks: [
      { id: "interweb", label: "Interweb", file: "interweb.mp3" },
      { id: "lofi-morning-breeze", label: "Morning breeze", file: "lofimorningbreeze.mp3" },
      { id: "guitar", label: "Guitar", file: "guitar.mp3" },
    ],
  },
  {
    id: "nature",
    label: "Nature",
    hint: "Moving water. Varied enough to be interesting, regular enough to ignore.",
    tracks: [
      { id: "mountain-stream", label: "Mountain stream", file: "mountainstream.mp3" },
      { id: "park-stream", label: "Park stream", file: "parkstream.mp3" },
      { id: "hot-water-river", label: "Hot spring river", file: "hotwaterriver.mp3" },
    ],
  },
  {
    id: "close",
    label: "Close up",
    hint: "Quiet, near sounds. Some people find these settling; others can't stand them.",
    tracks: [
      { id: "eat-oatmeal", label: "Oatmeal", file: "eatoatmeal.mp3" },
      { id: "eat-carrot", label: "Carrot", file: "eatcarrot.mp3" },
      { id: "eat-chips-whisper", label: "Chips and whispering", file: "eatchipsandwhisper.mp3" },
    ],
  },
  {
    id: "voice",
    label: "Voice",
    hint: "Words. Worth a try, though speech can pull focus while reading or writing.",
    tracks: [
      { id: "relaxation-tape", label: "Relaxation tape", file: "relaxationtape.mp3" },
      { id: "om-namah-shivaya", label: "Om Namah Shivaya", file: "omnamahshivaya.mp3" },
    ],
  },
];

export const ALL_TRACKS: AmbientTrack[] = AMBIENT_CATEGORIES.flatMap((c) => c.tracks);

export const findTrack = (id: string) => ALL_TRACKS.find((t) => t.id === id);
export const categoryOf = (trackId: string) =>
  AMBIENT_CATEGORIES.find((c) => c.tracks.some((t) => t.id === trackId));
