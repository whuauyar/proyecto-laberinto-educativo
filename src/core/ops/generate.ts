import { Rng, pick } from '../rng';
import { genAddSubInicio, genAddSubLevel, RefLevel } from './addSub';
import { genDivCuaderno, genDivRapida, genMul } from './mulDiv';
import { genFracHeterogenea, genFracHomogenea } from './fractions';
import { DoorKind, isFraction, Level, OpKind, Operation, opKey } from './types';

/** La multiplicación no tiene plantilla vertical en la referencia: sus puertas son siempre rápidas. */
export const tieneCuaderno = (op: OpKind, level: Level): boolean => level >= 2 && (op === '+' || op === '-' || op === '÷');

/** Fracciones: hasta nivel 3 Básico, nivel 4 Intermedio, nivel 5 Avanzado. */
const refFraccion = (level: Level): RefLevel => (level <= 3 ? 'b' : level === 4 ? 'i' : 'a');

/** Nivel de la referencia (Básico, Intermedio, Avanzado) que usa cada nivel en las puertas cuaderno. */
function refCuaderno(rng: Rng, level: Level): RefLevel {
  if (level === 2) return 'b';
  if (level === 3) return 'i';
  if (level === 4) return 'a';
  return pick(rng, ['b', 'i', 'a'] as const); /* nivel 5: mezcla de los niveles 2 a 4 */
}

function genAddSubRapida(rng: Rng, op: '+' | '-', level: Level): Operation {
  const lv: Level = level === 5 ? pick(rng, [2, 3, 4] as const) : level;
  if (lv === 1) return genAddSubInicio(rng, op);
  if (lv === 2) return genAddSubLevel(rng, op, 'b');
  if (lv === 3) return genAddSubLevel(rng, op, 'i');
  /* Nivel 4 en puerta rápida: 2 cifras con llevada o préstamo, se puede hacer de cabeza. */
  return genAddSubLevel(rng, op, 'i', 2);
}

function genOnce(rng: Rng, op: OpKind, level: Level, kind: DoorKind): Operation {
  if (isFraction(op)) {
    const f = op === 'fh' ? genFracHomogenea(rng, refFraccion(level)) : genFracHeterogenea(rng, refFraccion(level));
    return { op, a: f.x.n, b: f.y.n, result: f.r.n / f.r.d, frac: f, ref: refFraccion(level) };
  }
  if (kind === 'cuaderno' && tieneCuaderno(op, level)) {
    const ref = refCuaderno(rng, level);
    const o = op === '÷' ? genDivCuaderno(rng, ref) : genAddSubLevel(rng, op as '+' | '-', ref);
    return { ...o, ref };
  }
  if (op === '+' || op === '-') return genAddSubRapida(rng, op, level);
  if (op === '×') return genMul(rng, level);
  return genDivRapida(rng, level);
}

/** Genera una operación que no esté en `used` (no se repite ninguna dentro del mismo laberinto). */
export function generateOp(rng: Rng, op: OpKind, level: Level, kind: DoorKind, used: ReadonlySet<string>): Operation {
  let o = genOnce(rng, op, level, kind);
  for (let t = 0; t < 60 && used.has(opKey(o)); t++) o = genOnce(rng, op, level, kind);
  return o;
}
