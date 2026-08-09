/**
 * Gapless looping.
 *
 * An <audio loop> tag restarts the file rather than looping the waveform, and MP3 adds
 * encoder padding at both ends, so a bed of rain audibly hiccups every pass. Web Audio
 * loops a decoded buffer sample-accurately, and trimming the padding out of loopStart /
 * loopEnd removes the silence the encoder introduced.
 */

const SILENCE = 0.003; // amplitude below this counts as padding
const FADE = 0.12; // seconds, so starting and stopping don't click

interface Trimmed {
  buffer: AudioBuffer;
  loopStart: number;
  loopEnd: number;
}

/** Find the first and last audible sample, so the loop skips encoder padding. */
function trim(buffer: AudioBuffer): Trimmed {
  const data = buffer.getChannelData(0);
  const rate = buffer.sampleRate;

  let start = 0;
  while (start < data.length && Math.abs(data[start]) < SILENCE) start++;

  let end = data.length - 1;
  while (end > start && Math.abs(data[end]) < SILENCE) end--;

  // If the scan found nothing useful, loop the whole thing.
  if (end - start < rate * 0.5) return { buffer, loopStart: 0, loopEnd: buffer.duration };
  return { buffer, loopStart: start / rate, loopEnd: end / rate };
}

export class LoopPlayer {
  private ctx: AudioContext | null = null;
  private gain: GainNode | null = null;
  private source: AudioBufferSourceNode | null = null;
  private cache = new Map<string, Trimmed>();
  private currentUrl: string | null = null;

  private context(): AudioContext {
    if (!this.ctx) {
      const Ctor =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new Ctor();
      this.gain = this.ctx.createGain();
      this.gain.connect(this.ctx.destination);
    }
    return this.ctx;
  }

  get playing() {
    return this.source !== null;
  }

  get url() {
    return this.currentUrl;
  }

  async load(url: string): Promise<void> {
    if (this.cache.has(url)) return;
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Couldn't fetch that track (${response.status})`);
    const decoded = await this.context().decodeAudioData(await response.arrayBuffer());
    this.cache.set(url, trim(decoded));
  }

  async play(url: string, volume: number): Promise<void> {
    const ctx = this.context();
    // Browsers start the context suspended until a user gesture.
    if (ctx.state === "suspended") await ctx.resume();

    await this.load(url);
    this.stop(true);

    const { buffer, loopStart, loopEnd } = this.cache.get(url)!;
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    source.loopStart = loopStart;
    source.loopEnd = loopEnd;
    source.connect(this.gain!);

    this.gain!.gain.cancelScheduledValues(ctx.currentTime);
    this.gain!.gain.setValueAtTime(0, ctx.currentTime);
    this.gain!.gain.linearRampToValueAtTime(volume, ctx.currentTime + FADE);

    source.start(0, loopStart);
    this.source = source;
    this.currentUrl = url;
  }

  stop(immediate = false): void {
    const source = this.source;
    if (!source || !this.ctx || !this.gain) return;
    this.source = null;
    this.currentUrl = null;

    if (immediate) {
      source.stop();
      return;
    }
    const end = this.ctx.currentTime + FADE;
    this.gain.gain.cancelScheduledValues(this.ctx.currentTime);
    this.gain.gain.setValueAtTime(this.gain.gain.value, this.ctx.currentTime);
    this.gain.gain.linearRampToValueAtTime(0, end);
    source.stop(end + 0.02);
  }

  setVolume(volume: number): void {
    if (!this.ctx || !this.gain) return;
    this.gain.gain.cancelScheduledValues(this.ctx.currentTime);
    this.gain.gain.setTargetAtTime(volume, this.ctx.currentTime, 0.05);
  }
}
