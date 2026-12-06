/**
 * Sumas y restas, portadas de PROYECTO_CALCULOS (index.html: countCarries, countBorrows,
 * ayudas, genAddSubLevel). Cambio: reciben un generador con semilla en vez de Math.random.
 */
import { Rng, randInt } from '../rng';
import { Operation } from './types';

export type RefLevel = 'b' | 'i' | 'a';

export function countCarries(a: number, b: number): number {
  let c = 0;
  let k = 0;
  while (a > 0 || b > 0) {
    const s = (a % 10) + (b % 10) + c;
    c = s >= 10 ? 1 : 0;
    k += c;
    a = Math.floor(a / 10);
    b = Math.floor(b / 10);
  }
  return k;
}

export function countBorrows(a: number, b: number): number {
  let br = 0;
  let k = 0;
  while (a > 0 || b > 0) {
    const x = (a % 10) - br;
    const y = b % 10;
    br = x < y ? 1 : 0;
    k += br;
    a = Math.floor(a / 10);
    b = Math.floor(b / 10);
  }
  return k;
}

/** Valor de cada casilla de ayuda: llevada (suma) o cifra tras el préstamo (resta). */
export function ayudas(a: number, b: number, n: number, isSum: boolean): string[] {
  const out: string[] = new Array(n).fill('');
  const da = String(a).padStart(n, '0').split('').map(Number);
  const db = String(b).padStart(n, '0').split('').map(Number);
  if (isSum) {
    let c = 0;
    for (let i = n - 1; i >= 1; i--) {
      const s = da[i] + db[i] + c;
      c = s >= 10 ? 1 : 0;
      if (c) out[i - 1] = '1';
    }
  } else {
    let br = 0;
    for (let i = n - 1; i >= 0; i--) {
      let top = da[i] - br;
      if (top < db[i]) {
        top += 10;
        br = 1;
      } else br = 0;
      if (top !== da[i]) out[i] = String(top);
    }
  }
  return out;
}

const LV_AS: Record<RefLevel, { n: (rng: Rng) => number; ok: (k: number) => boolean }> = {
  b: { n: () => 2, ok: (k) => k === 0 },
  i: { n: (rng) => randInt(rng, 2, 3), ok: (k) => k === 1 },
  a: { n: (rng) => (rng() < 0.7 ? 4 : 3), ok: (k) => k >= 2 },
};

/**
 * Genera una suma o resta según el nivel de la referencia (Básico, Intermedio, Avanzado).
 * `digits` fuerza la cantidad de cifras (las puertas rápidas usan 2 cifras para el cálculo mental).
 */
export function genAddSubLevel(rng: Rng, op: '+' | '-', lv: RefLevel, digits?: number): Operation {
  const L = LV_AS[lv];
  const isSum = op === '+';
  const n = digits ?? L.n(rng);
  const nb = rng() < 0.3 ? n - 1 : n;
  const conCero = !isSum && lv === 'a' && rng() < 0.5; /* p. ej. 3004 − 1257 */
  let last: { a: number; b: number } | null = null;
  for (let t = 0; t < 4000; t++) {
    const a = randInt(rng, 10 ** (n - 1), 10 ** n - 1);
    const b = nb === 1 ? randInt(rng, 2, 9) : randInt(rng, 10 ** (nb - 1), 10 ** nb - 1);
    if (isSum ? a + b >= 10 ** n : b >= a) continue;
    if (conCero && !/\d0\d/.test(String(a))) continue;
    last = { a, b };
    if (L.ok(isSum ? countCarries(a, b) : countBorrows(a, b))) break;
  }
  if (!last) last = { a: 10 ** (n - 1) + 1, b: 1 };
  return { op, a: last.a, b: last.b, result: isSum ? last.a + last.b : last.a - last.b };
}

/** Nivel 1 (iniciación): 1 cifra + 1 cifra, o resta con minuendo hasta 18 y resultado ≥ 0. */
export function genAddSubInicio(rng: Rng, op: '+' | '-'): Operation {
  if (op === '+') {
    const a = randInt(rng, 1, 9);
    const b = randInt(rng, 1, 9);
    return { op, a, b, result: a + b };
  }
  const a = randInt(rng, 2, 18);
  const b = randInt(rng, 1, Math.min(9, a));
  return { op, a, b, result: a - b };
}
