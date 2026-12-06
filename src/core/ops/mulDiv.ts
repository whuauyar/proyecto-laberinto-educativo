import { Rng, pick, randInt } from '../rng';
import { Level, Operation } from './types';
import { RefLevel } from './addSub';

/* ---------- Multiplicación (tablas de la referencia: b 2,3,5 · i 4,6 · a 7,8,9) ---------- */
export const TABLAS_POR_NIVEL: Record<1 | 2 | 3 | 4, number[]> = {
  1: [2, 5],
  2: [2, 3, 5],
  3: [2, 3, 4, 5, 6],
  4: [7, 8, 9],
};

export function genMul(rng: Rng, level: Level): Operation {
  if (level === 5) {
    const a = randInt(rng, 12, 49);
    const b = randInt(rng, 2, 9);
    return { op: '×', a, b, result: a * b };
  }
  const tabla = pick(rng, TABLAS_POR_NIVEL[level]);
  const factor = randInt(rng, level === 1 ? 1 : 2, 10);
  const [a, b] = rng() < 0.5 ? [factor, tabla] : [tabla, factor];
  return { op: '×', a, b, result: a * b };
}

/* ---------- División exacta ---------- */

/** Método de la casita, portado tal cual de la referencia. Supone divisor de 1 cifra. */
export function divSteps(D: number, d: number) {
  const s = String(D);
  const n = s.length;
  const k = +s[0] >= d ? 1 : 2;
  let partial = s.slice(0, k);
  let pos = k;
  let quotient = '';
  const steps: { partial: string; end: number; q: number; prod: string; rest: string }[] = [];
  for (;;) {
    const p = +partial;
    const q = Math.floor(p / d);
    const prod = String(q * d);
    const rest = String(p - q * d).padStart(prod.length, '0');
    steps.push({ partial, end: pos - 1, q, prod, rest });
    quotient += q;
    if (pos < n) {
      partial = rest + s[pos];
      pos++;
    } else return { k, steps, quotient, residuo: rest, n };
  }
}

/** Puertas rápidas: divisor de las tablas del nivel, cociente 2–10 (1–10 en nivel 1). */
export const DIVISORES_RAPIDOS: Record<Level, number[]> = {
  1: [2, 5],
  2: [2, 3, 5],
  3: [4, 6],
  4: [7, 8, 9],
  5: [2, 3, 4, 5, 6, 7, 8, 9],
};

export function genDivRapida(rng: Rng, level: Level): Operation {
  const d = pick(rng, DIVISORES_RAPIDOS[level]);
  const q = randInt(rng, level === 1 ? 1 : 2, 10);
  return { op: '÷', a: d * q, b: d, result: q };
}

/**
 * Puertas cuaderno: mismos rangos que PROYECTO_CALCULOS (decidido por William), pero exacta.
 *  Básico: dividendo de 2 cifras ÷ 2 a 5, la primera cifra alcanza.
 *  Intermedio: 3 cifras ÷ 2 a 9, cociente de 2 cifras o más, sin ceros.
 *  Avanzado: 4 cifras ÷ 3 a 9, a veces con ceros en el cociente.
 * Para ampliar a divisor de 2 cifras: subir dMax y adaptar divSteps (hoy toma 1 o 2 cifras
 * iniciales según la primera cifra, lo que solo vale para divisor de 1 cifra).
 */
export const DIV_CUADERNO: Record<RefLevel, { digits: number; dMin: number; dMax: number }> = {
  b: { digits: 2, dMin: 2, dMax: 5 },
  i: { digits: 3, dMin: 2, dMax: 9 },
  a: { digits: 4, dMin: 3, dMax: 9 },
};

export function genDivCuaderno(rng: Rng, lv: RefLevel): Operation {
  const cfg = DIV_CUADERNO[lv];
  const conCero = lv === 'a' && rng() < 0.6;
  let fallback: Operation | null = null;
  for (let t = 0; t < 4000; t++) {
    /* Al revés: se eligen divisor y cociente y el dividendo es su producto → residuo 0. */
    const d = randInt(rng, cfg.dMin, cfg.dMax);
    const qMin = Math.ceil(10 ** (cfg.digits - 1) / d);
    const qMax = Math.floor((10 ** cfg.digits - 1) / d);
    const qLow = Math.max(qMin, 10);
    if (qLow > qMax) continue;
    const q = randInt(rng, qLow, qMax);
    const D = d * q;
    if (String(D).length !== cfg.digits) continue;
    const R = divSteps(D, d);
    const ceros = R.quotient.slice(1).includes('0');
    if (R.quotient.length < 2) continue;
    const op: Operation = { op: '÷', a: D, b: d, result: q };
    if (!fallback) fallback = op;
    if (lv === 'b' && (R.k !== 1 || ceros)) continue;
    if (lv === 'i' && ceros) continue;
    if (lv === 'a' && conCero && !ceros) continue;
    return op;
  }
  return fallback ?? { op: '÷', a: 84, b: 4, result: 21 };
}
