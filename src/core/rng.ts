/** Generador aleatorio con semilla (mulberry32): el mismo nivel se repite igual y se puede probar. */
export type Rng = () => number;

export function mulberry32(seed: number): Rng {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Entero entre a y b, ambos incluidos. */
export const randInt = (rng: Rng, a: number, b: number): number => a + Math.floor(rng() * (b - a + 1));

export const pick = <T>(rng: Rng, arr: readonly T[]): T => arr[Math.floor(rng() * arr.length)];

export function shuffle<T>(rng: Rng, arr: T[]): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/** Mezcla dos números en una semilla nueva (para derivar operaciones de reemplazo). */
export const mixSeed = (seed: number, n: number): number => (Math.imul(seed ^ 0x9e3779b9, 31) + Math.imul(n + 1, 0x85ebca6b)) >>> 0;
