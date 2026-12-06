/**
 * Fracciones homogéneas (mismo denominador) y heterogéneas (distinto denominador).
 * El niño escribe numerador y denominador; se acepta cualquier fracción equivalente al resultado.
 * [Suponiendo] Los rangos por nivel son propuesta y conviene validarlos con un docente.
 */
import { Rng, pick, randInt } from '../rng';
import { RefLevel } from './addSub';

export interface Fraction {
  n: number;
  d: number;
}
export interface FracData {
  sign: '+' | '-';
  x: Fraction;
  y: Fraction;
  r: Fraction;
}

export const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));
export const lcm = (a: number, b: number) => (a / gcd(a, b)) * b;
export const simplify = (f: Fraction): Fraction => {
  const g = gcd(f.n, f.d) || 1;
  return { n: f.n / g, d: f.d / g };
};
export const sameValue = (a: Fraction, b: Fraction) => a.d > 0 && b.d > 0 && a.n * b.d === b.n * a.d;

function combine(sign: '+' | '-', x: Fraction, y: Fraction): Fraction {
  const d = lcm(x.d, y.d);
  const n = (x.n * d) / x.d + (sign === '+' ? 1 : -1) * ((y.n * d) / y.d);
  return { n, d };
}

const frac = (sign: '+' | '-', x: Fraction, y: Fraction): FracData => ({ sign, x, y, r: combine(sign, x, y) });

/** Fracciones homogéneas. Básico: resultado menor que 1. Intermedio: puede pasar de 1. Avanzado: fracciones impropias. */
export function genFracHomogenea(rng: Rng, lv: RefLevel, sign?: '+' | '-'): FracData {
  const s = sign ?? (rng() < 0.5 ? '+' : '-');
  for (let t = 0; t < 500; t++) {
    const d = randInt(rng, 2, lv === 'b' ? 9 : 12);
    const max = lv === 'a' ? 2 * d : d - 1;
    const n1 = randInt(rng, 1, max);
    const n2 = randInt(rng, 1, max);
    if (s === '-' && n1 <= n2) continue;
    if (s === '+' && lv === 'b' && n1 + n2 >= d) continue;
    if (n1 === n2 && s === '+' && lv !== 'a') continue;
    return frac(s, { n: n1, d }, { n: n2, d });
  }
  return frac('+', { n: 1, d: 5 }, { n: 2, d: 5 });
}

/**
 * Fracciones heterogéneas. Básico: un denominador es múltiplo del otro (1/2 + 1/4).
 * Intermedio: denominadores 2 a 6. Avanzado: denominadores 2 a 10 con m.c.m. hasta 60.
 */
export function genFracHeterogenea(rng: Rng, lv: RefLevel, sign?: '+' | '-'): FracData {
  const s = sign ?? (rng() < 0.5 ? '+' : '-');
  for (let t = 0; t < 500; t++) {
    let d1: number;
    let d2: number;
    if (lv === 'b') {
      d1 = randInt(rng, 2, 5);
      d2 = d1 * pick(rng, [2, 3]);
      if (rng() < 0.5) [d1, d2] = [d2, d1];
    } else {
      const top = lv === 'i' ? 6 : 10;
      d1 = randInt(rng, 2, top);
      d2 = randInt(rng, 2, top);
      if (lcm(d1, d2) > 60) continue;
    }
    if (d1 === d2) continue;
    const x = { n: randInt(rng, 1, d1 - 1), d: d1 };
    const y = { n: randInt(rng, 1, d2 - 1), d: d2 };
    const r = combine(s, x, y);
    if (r.n <= 0) continue;
    if (lv === 'b' && r.n >= r.d) continue;
    return { sign: s, x, y, r };
  }
  return frac('+', { n: 1, d: 2 }, { n: 1, d: 4 });
}

export const fracText = (f: FracData) => `${f.x.n}/${f.x.d} ${f.sign === '+' ? '+' : '−'} ${f.y.n}/${f.y.d}`;
