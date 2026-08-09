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
  tracks: AmbientTrack[];
}

/** Adding a track is one line. `file` must match the uploaded name exactly. */
export const AMBIENT_CATEGORIES: AmbientCategory[] = [
  {
    id: "restaurants",
    label: "Restaurants",
    tracks: [
      { id: "rainy-restaurant", label: "Rainy day", file: "rainyrestaurant.mp3" },
      { id: "barcelona-restaurant", label: "Barcelona", file: "barcelonarestaurant.mp3" },
      { id: "chinese-restaurant", label: "Chinese", file: "chineserestaurant.mp3" },
      { id: "classical-restaurant", label: "Classical music", file: "classicalrestaurant.mp3" },
      { id: "fancy-restaurant", label: "Somewhere fancy", file: "fancyrestaurant.mp3" },
      { id: "salad-king", label: "Salad King", file: "saladking.mp3" },
    ],
  },
  {
    id: "places",
    label: "Places",
    tracks: [
      { id: "studio-cafe", label: "Studio café", file: "studiocafe.mp3" },
      { id: "street-cafe-norway", label: "Street café, Norway", file: "streetcafenorway.mp3" },
      { id: "history-classroom", label: "History class", file: "historyclassroom.mp3" },
      { id: "traffic-driving", label: "Driving", file: "trafficdriving.mp3" },
      { id: "toilet", label: "Bathroom", file: "toilet.mp3" },
    ],
  },
  {
    id: "nature",
    label: "Nature",
    tracks: [
      { id: "mountain-stream", label: "Mountain stream", file: "mountainstream.mp3" },
      { id: "park-stream", label: "Park stream", file: "parkstream.mp3" },
      { id: "hot-water-river", label: "Hot spring river", file: "hotwaterriver.mp3" },
    ],
  },
  {
    id: "music",
    label: "Music",
    tracks: [
      { id: "lofi-morning-breeze", label: "Morning breeze", file: "lofimorningbreeze.mp3" },
      { id: "guitar", label: "Guitar", file: "guitar.mp3" },
      { id: "interweb", label: "Interweb", file: "interweb.mp3" },
    ],
  },
  {
    id: "eating",
    label: "Eating",
    tracks: [
      { id: "eat-oatmeal", label: "Oatmeal", file: "eatoatmeal.mp3" },
      { id: "eat-carrot", label: "Carrot", file: "eatcarrot.mp3" },
      { id: "eat-chips-whisper", label: "Chips and whispering", file: "eatchipsandwhisper.mp3" },
    ],
  },
  {
    id: "voice",
    label: "Voice",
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
