// Tiny synthesizer: builds WAV files in memory so the app needs no bundled sound assets.

export const SAMPLE_RATE = 22050;

/** Wraps mono float samples (-1..1) in a 16-bit PCM WAV container. */
export function encodeWav(samples: Float32Array, sampleRate = SAMPLE_RATE): Uint8Array {
  const dataLen = samples.length * 2;
  const buf = new ArrayBuffer(44 + dataLen);
  const v = new DataView(buf);
  const str = (off: number, s: string) => {
    for (let i = 0; i < s.length; i++) v.setUint8(off + i, s.charCodeAt(i));
  };
  str(0, 'RIFF');
  v.setUint32(4, 36 + dataLen, true);
  str(8, 'WAVE');
  str(12, 'fmt ');
  v.setUint32(16, 16, true); // PCM chunk size
  v.setUint16(20, 1, true); // PCM
  v.setUint16(22, 1, true); // mono
  v.setUint32(24, sampleRate, true);
  v.setUint32(28, sampleRate * 2, true); // byte rate
  v.setUint16(32, 2, true); // block align
  v.setUint16(34, 16, true); // bits per sample
  str(36, 'data');
  v.setUint32(40, dataLen, true);
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    v.setInt16(44 + i * 2, Math.round(s * 32767), true);
  }
  return new Uint8Array(buf);
}

/** A soft bell-like note: fundamental plus two quiet overtones, quick attack, exponential decay. */
export function bell(freq: number, seconds: number, decay = 5): Float32Array {
  const n = Math.floor(seconds * SAMPLE_RATE);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const attack = Math.min(1, t / 0.005);
    const env = attack * Math.exp(-decay * t);
    const w = 2 * Math.PI * freq * t;
    out[i] = 0.6 * env * (Math.sin(w) + 0.4 * Math.sin(2 * w) + 0.15 * Math.sin(3 * w));
  }
  return out;
}

/** A bubble "pop": a quick falling sine with a tiny noise click. */
export function pop(): Float32Array {
  const seconds = 0.14;
  const n = Math.floor(seconds * SAMPLE_RATE);
  const out = new Float32Array(n);
  let phase = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const f = 900 * Math.exp(-t * 14) + 150;
    phase += (2 * Math.PI * f) / SAMPLE_RATE;
    const env = Math.exp(-t * 28);
    const click = i < 60 ? (Math.random() * 2 - 1) * 0.25 * (1 - i / 60) : 0;
    out[i] = 0.8 * env * Math.sin(phase) + click;
  }
  return out;
}

/** Layers clips so each one starts `stepSeconds` after the previous (an arpeggio when the clips are notes). */
export function sequence(clips: Float32Array[], stepSeconds: number): Float32Array {
  const step = Math.floor(stepSeconds * SAMPLE_RATE);
  const total = clips.reduce((max, c, i) => Math.max(max, i * step + c.length), 0);
  const out = new Float32Array(total);
  clips.forEach((c, i) => {
    for (let j = 0; j < c.length; j++) out[i * step + j] += c[j];
  });
  return out;
}

/** Frequencies for the C major scale from middle C, used by the music pads. */
export const SCALE_HZ = [261.63, 293.66, 329.63, 349.23, 392.0, 440.0, 493.88, 523.25];

export const SOUND_NAMES = [
  'pop',
  'chime',
  'tap',
  'note0',
  'note1',
  'note2',
  'note3',
  'note4',
  'note5',
  'note6',
  'note7',
] as const;
export type SoundName = (typeof SOUND_NAMES)[number];

export function buildSound(name: SoundName): Float32Array {
  if (name === 'pop') return pop();
  if (name === 'tap') return bell(660, 0.12, 20);
  if (name === 'chime') {
    // C5 E5 G5 C6, a cheerful "you did it" arpeggio
    return sequence([523.25, 659.25, 783.99, 1046.5].map((f) => bell(f, 0.6, 4)), 0.11);
  }
  const idx = Number(name.slice(4));
  return bell(SCALE_HZ[idx], 0.9, 3.5);
}
