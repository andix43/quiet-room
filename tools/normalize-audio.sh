#!/usr/bin/env bash
#
# Match the loudness of every audio file in a folder, then encode small mono loops.
#
#   ./tools/normalize-audio.sh ~/Downloads/freesound
#
# Output lands in <folder>/normalized/. Originals are never touched.
#
# Two-pass EBU R128 (loudnorm): the first pass measures the file, the second applies a
# correction using those measurements. One-pass loudnorm guesses as it goes and drifts
# on material with quiet openings — which is most field recordings.

set -euo pipefail

SRC="${1:-.}"
OUT="$SRC/normalized"

# -20 LUFS: quieter than the -14 to -16 streaming platforms use, because this is a bed
# to work under, not music to listen to. -1.5 dBTP leaves headroom so nothing clips.
TARGET_I=-20
TARGET_TP=-1.5
TARGET_LRA=11
BITRATE=96k

command -v ffmpeg >/dev/null || { echo "ffmpeg not found — brew install ffmpeg"; exit 1; }
mkdir -p "$OUT"

shopt -s nullglob nocaseglob
files=("$SRC"/*.mp3 "$SRC"/*.wav "$SRC"/*.m4a "$SRC"/*.flac "$SRC"/*.ogg)
[ ${#files[@]} -gt 0 ] || { echo "No audio files in $SRC"; exit 1; }

echo "Normalising ${#files[@]} files to ${TARGET_I} LUFS…"

for f in "${files[@]}"; do
  base=$(basename "$f")
  name="${base%.*}"
  # lowercase, spaces and underscores to hyphens — file names end up in library.ts
  safe=$(echo "$name" | tr '[:upper:]' '[:lower:]' | tr ' _' '--' | tr -cd 'a-z0-9-')

  echo "  $base → $safe.mp3"

  # Pass 1: measure.
  measured=$(ffmpeg -hide_banner -i "$f" \
    -af "loudnorm=I=$TARGET_I:TP=$TARGET_TP:LRA=$TARGET_LRA:print_format=json" \
    -f null - 2>&1 | python3 -c "
import json, re, sys
text = sys.stdin.read()
found = re.findall(r'\{[^{}]*input_i[^{}]*\}', text, re.S)
if not found:
    print('')
    sys.exit(0)
d = json.loads(found[-1])
pairs = [
    ('measured_I', 'input_i'),
    ('measured_TP', 'input_tp'),
    ('measured_LRA', 'input_lra'),
    ('measured_thresh', 'input_thresh'),
    ('offset', 'target_offset'),
]
print(':'.join(a + '=' + str(d[b]) for a, b in pairs))
")

  if [ -z "$measured" ]; then
    echo "    could not measure — falling back to single pass"
    filter="loudnorm=I=$TARGET_I:TP=$TARGET_TP:LRA=$TARGET_LRA"
  else
    filter="loudnorm=I=$TARGET_I:TP=$TARGET_TP:LRA=$TARGET_LRA:$measured:linear=true"
  fi

  # Pass 2: apply, downmix to mono, strip metadata, encode.
  ffmpeg -hide_banner -loglevel error -y -i "$f" \
    -af "$filter" -ac 1 -b:a "$BITRATE" -map_metadata -1 \
    "$OUT/$safe.mp3"
done

echo
echo "Done. Files in: $OUT"
echo "Check the result:"
echo "  for f in \"$OUT\"/*.mp3; do ffmpeg -hide_banner -i \"\$f\" -af ebur128 -f null - 2>&1 | tail -6; done"
