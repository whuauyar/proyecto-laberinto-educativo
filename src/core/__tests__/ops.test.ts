import { genFracHeterogenea, genFracHomogenea, sameValue } from '../ops/fractions';
import { countBorrows, countCarries, genAddSubLevel } from '../ops/addSub';
import { generateOp } from '../ops/generate';
import { checkFor, hintFor } from '../ops/hints';
import { divSteps, genDivCuaderno, DIV_CUADERNO } from '../ops/mulDiv';
import { Level, OpKind, opKey } from '../ops/types';
import { mulberry32 } from '../rng';

const LEVELS: Level[] = [1, 2, 3, 4, 5];
const OPS: OpKind[] = ['+', '-', '×', '÷'];
const N = 400;

describe('criterios heredados de PROYECTO_CALCULOS', () => {
  test.each(LEVELS)('nivel %i: ninguna resta da negativo y ninguna suma desborda de columna', (level) => {
    const rng = mulberry32(level);
    for (const kind of ['rapida', 'cuaderno'] as const) {
      for (let i = 0; i < N; i++) {
        const r = generateOp(rng, '-', level, kind, new Set());
        expect(r.result).toBeGreaterThanOrEqual(0);
        expect(r.a - r.b).toBe(r.result);
        const s = generateOp(rng, '+', level, kind, new Set());
        expect(s.a + s.b).toBe(s.result);
        if (level > 1) expect(String(s.result).length).toBe(String(s.a).length);
      }
    }
  });

  test.each(LEVELS)('nivel %i: toda división es exacta, sin divisor 1 ni cociente 1 desde el nivel 2', (level) => {
    const rng = mulberry32(100 + level);
    for (const kind of ['rapida', 'cuaderno'] as const) {
      for (let i = 0; i < N; i++) {
        const d = generateOp(rng, '÷', level, kind, new Set());
        expect(d.a % d.b).toBe(0);
        expect(d.a / d.b).toBe(d.result);
        if (level >= 2) {
          expect(d.b).toBeGreaterThan(1);
          expect(d.result).toBeGreaterThan(1);
        }
      }
    }
  });

  test('niveles de la referencia: llevadas y préstamos', () => {
    const rng = mulberry32(7);
    for (let i = 0; i < N; i++) {
      const b = genAddSubLevel(rng, '+', 'b');
      expect(countCarries(b.a, b.b)).toBe(0);
      const im = genAddSubLevel(rng, '-', 'i');
      expect(countBorrows(im.a, im.b)).toBe(1);
      const av = genAddSubLevel(rng, '+', 'a');
      expect(countCarries(av.a, av.b)).toBeGreaterThanOrEqual(2);
    }
  });
});

describe('división en puertas cuaderno (rangos de la referencia, decididos por William)', () => {
  test.each(['b', 'i', 'a'] as const)('nivel %s: cifras del dividendo, divisor y residuo 0', (lv) => {
    const cfg = DIV_CUADERNO[lv];
    const rng = mulberry32(lv.charCodeAt(0));
    let conCeros = 0;
    for (let i = 0; i < N; i++) {
      const o = genDivCuaderno(rng, lv);
      expect(String(o.a)).toHaveLength(cfg.digits);
      expect(o.b).toBeGreaterThanOrEqual(cfg.dMin);
      expect(o.b).toBeLessThanOrEqual(cfg.dMax);
      const R = divSteps(o.a, o.b);
      expect(+R.residuo).toBe(0);
      expect(+R.quotient).toBe(o.result);
      expect(R.quotient.length).toBeGreaterThanOrEqual(2);
      if (lv === 'b') expect(R.k).toBe(1);
      if (lv === 'i') expect(R.quotient.slice(1)).not.toContain('0');
      if (R.quotient.slice(1).includes('0')) conCeros++;
    }
    if (lv === 'a') expect(conCeros).toBeGreaterThan(N * 0.3);
  });
});

describe('rangos por nivel', () => {
  test('multiplicación usa las tablas del nivel', () => {
    const rng = mulberry32(3);
    for (let i = 0; i < N; i++) {
      const o = generateOp(rng, '×', 4, 'rapida', new Set());
      expect([o.a, o.b].some((x) => [7, 8, 9].includes(x))).toBe(true);
      const m5 = generateOp(rng, '×', 5, 'rapida', new Set());
      expect(m5.a).toBeGreaterThanOrEqual(12);
      expect(m5.a).toBeLessThanOrEqual(49);
    }
  });

  test('nivel 1: sumas de una cifra con resultado ≤ 18', () => {
    const rng = mulberry32(9);
    for (let i = 0; i < N; i++) {
      const o = generateOp(rng, '+', 1, 'rapida', new Set());
      expect(o.a).toBeLessThan(10);
      expect(o.b).toBeLessThan(10);
      expect(o.result).toBeLessThanOrEqual(18);
    }
  });

  test('no repite operaciones ya usadas', () => {
    const rng = mulberry32(11);
    const used = new Set<string>();
    for (let i = 0; i < 15; i++) {
      const o = generateOp(rng, '×', 2, 'rapida', used);
      expect(used.has(opKey(o))).toBe(false);
      used.add(opKey(o));
    }
  });

  test('pistas no revelan el resultado y la comprobación es correcta', () => {
    const rng = mulberry32(5);
    for (const op of OPS) {
      for (let i = 0; i < 50; i++) {
        const o = generateOp(rng, op, 3, 'rapida', new Set());
        expect(hintFor(o)).not.toMatch(new RegExp(`= ${o.result}\\b`));
        expect(checkFor(o)).toContain(String(o.a));
      }
    }
  });
});


describe('fracciones', () => {
  const rng = mulberry32(77);
  test.each(['b', 'i', 'a'] as const)('homogéneas %s: mismo denominador, resultado positivo y correcto', (lv) => {
    for (let i = 0; i < 300; i++) {
      const f = genFracHomogenea(rng, lv);
      expect(f.x.d).toBe(f.y.d);
      expect(f.r.n).toBeGreaterThan(0);
      expect(sameValue(f.r, { n: f.sign === '+' ? f.x.n + f.y.n : f.x.n - f.y.n, d: f.x.d })).toBe(true);
      if (lv === 'b') expect(f.r.n).toBeLessThan(f.r.d);
    }
  });
  test.each(['b', 'i', 'a'] as const)('heterogéneas %s: distinto denominador, resultado positivo y correcto', (lv) => {
    for (let i = 0; i < 300; i++) {
      const f = genFracHeterogenea(rng, lv);
      expect(f.x.d).not.toBe(f.y.d);
      expect(f.r.n).toBeGreaterThan(0);
      const v = f.x.n / f.x.d + (f.sign === '+' ? 1 : -1) * (f.y.n / f.y.d);
      expect(Math.abs(v - f.r.n / f.r.d)).toBeLessThan(1e-9);
      if (lv === 'b') expect(f.r.n).toBeLessThan(f.r.d);
    }
  });
  test('la pista de fracciones no dice el resultado', () => {
    for (let i = 0; i < 100; i++) {
      const f = genFracHeterogenea(rng, 'i');
      const h = hintFor({ op: 'fe', a: f.x.n, b: f.y.n, result: f.r.n / f.r.d, frac: f });
      expect(h).not.toContain(`${f.r.n}/${f.r.d}`);
    }
  });
});
