// Compone la música original del juego y la guarda como WAV (sin muestras ni pistas de terceros).
// Uso: node scripts/compose-music.mjs  →  assets/audio/baile.wav y assets/audio/acierto.wav
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const RATE = 22050;
const root = fileURLToPath(new URL('..', import.meta.url));
mkdirSync(root + 'assets/audio', { recursive: true });

const NOTE = { C: -9, D: -7, E: -5, F: -4, G: -2, A: 0, B: 2 };
/** 'C5' → frecuencia en Hz (La4 = 440). */
function freq(n) {
  const m = /^([A-G])(#?)(\d)$/.exec(n);
  const semis = NOTE[m[1]] + (m[2] ? 1 : 0) + (Number(m[3]) - 4) * 12;
  return 440 * 2 ** (semis / 12);
}

const voices = {
  /* Melodía: onda cuadrada suave (sonido de juego retro). */
  lead: (t, f) => (Math.sin(2 * Math.PI * f * t) > 0 ? 1 : -1) * 0.18 + Math.sin(2 * Math.PI * f * 2 * t) * 0.05,
  /* Bajo: triangular. */
  bass: (t, f) => ((2 / Math.PI) * Math.asin(Math.sin(2 * Math.PI * f * t))) * 0.32,
};

function render(seconds, tracks, drums) {
  const n = Math.floor(seconds * RATE);
  const out = new Float32Array(n);
  for (const { voice, notes, beat } of tracks) {
    let time = 0;
    for (const [name, beats] of notes) {
      const dur = beats * beat;
      if (name !== '-') {
        const f = freq(name);
        const start = Math.floor(time * RATE);
        const len = Math.floor(dur * RATE);
        for (let i = 0; i < len && start + i < n; i++) {
          const t = i / RATE;
          const env = Math.min(1, t / 0.01) * Math.max(0, 1 - t / (dur * 1.05)) ** 0.6;
          out[start + i] += voices[voice](t, f) * env;
        }
      }
      time += dur;
    }
  }
  if (drums) {
    let seed = 7;
    const noise = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff) * 2 - 1;
    for (let k = 0; k * drums.beat < seconds; k++) {
      const start = Math.floor(k * drums.beat * RATE);
      const kick = k % 2 === 0;
      for (let i = 0; i < RATE * 0.12 && start + i < n; i++) {
        const t = i / RATE;
        out[start + i] += kick
          ? Math.sin(2 * Math.PI * (120 - 400 * t) * t) * Math.exp(-t * 25) * 0.5
          : noise() * Math.exp(-t * 40) * 0.18;
      }
    }
  }
  return out;
}

function writeWav(file, samples) {
  const buf = Buffer.alloc(44 + samples.length * 2);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + samples.length * 2, 4);
  buf.write('WAVEfmt ', 8);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(RATE, 24);
  buf.writeUInt32LE(RATE * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(samples.length * 2, 40);
  let peak = 0;
  for (const s of samples) peak = Math.max(peak, Math.abs(s));
  const g = peak > 0 ? 0.85 / peak : 1;
  samples.forEach((s, i) => buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, s * g)) * 32767), 44 + i * 2));
  writeFileSync(file, buf);
  console.log(file, (buf.length / 1024).toFixed(0) + ' KB');
}

/* «Baile del laberinto»: 8 compases en Do mayor, 150 pulsos por minuto. */
const beat = 60 / 150 / 2; // corcheas
const lead = [
  ['C5', 1], ['E5', 1], ['G5', 1], ['E5', 1], ['A5', 2], ['G5', 2],
  ['F5', 1], ['A5', 1], ['G5', 1], ['F5', 1], ['E5', 2], ['C5', 2],
  ['D5', 1], ['F5', 1], ['A5', 1], ['F5', 1], ['G5', 2], ['E5', 2],
  ['D5', 1], ['E5', 1], ['F5', 1], ['D5', 1], ['C5', 2], ['G4', 2],
  ['C5', 1], ['E5', 1], ['G5', 1], ['C6', 1], ['B5', 2], ['A5', 2],
  ['G5', 1], ['A5', 1], ['G5', 1], ['E5', 1], ['F5', 2], ['D5', 2],
  ['E5', 1], ['G5', 1], ['F5', 1], ['D5', 1], ['C5', 1], ['E5', 1], ['D5', 2],
  ['C5', 2], ['G5', 2], ['C6', 4],
];
const bassLine = ['C3', 'C3', 'F3', 'C3', 'D3', 'G3', 'C3', 'G3', 'C3', 'A3', 'F3', 'G3', 'C3', 'G3', 'C3', 'C3'];
const bass = bassLine.flatMap((n) => [[n, 2], [n, 2]]);
const total = lead.reduce((s, [, b]) => s + b, 0) * beat;
writeWav(root + 'assets/audio/baile.wav', render(total, [{ voice: 'lead', notes: lead, beat }, { voice: 'bass', notes: bass, beat }], { beat: beat * 2 }));

/* «¡Acierto!»: arpegio corto ascendente. */
const b2 = 0.09;
writeWav(
  root + 'assets/audio/acierto.wav',
  render(0.9, [{ voice: 'lead', notes: [['C5', 1], ['E5', 1], ['G5', 1], ['C6', 4]], beat: b2 }, { voice: 'bass', notes: [['C3', 7]], beat: b2 }]),
);
