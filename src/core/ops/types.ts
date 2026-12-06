import type { FracData } from './fractions';

/** fh: fracciones homogéneas, fe: fracciones heterogéneas. */
export type OpKind = '+' | '-' | '×' | '÷' | 'fh' | 'fe';
/** rapida: teclado numérico · cuaderno: plantilla vertical de PROYECTO_CALCULOS · fraccion: numerador y denominador. */
export type DoorKind = 'rapida' | 'cuaderno' | 'fraccion';
export type Level = 1 | 2 | 3 | 4 | 5;

/** Una operación. En la división, a es el dividendo y b el divisor. En fracciones, los datos van en `frac`. */
export interface Operation {
  op: OpKind;
  a: number;
  b: number;
  result: number;
  frac?: FracData;
  /** Nivel de la referencia en puertas cuaderno y de fracción: b Básico, i Intermedio, a Avanzado. */
  ref?: 'b' | 'i' | 'a';
}

export const isFraction = (op: OpKind) => op === 'fh' || op === 'fe';
export const MINUS = '−';
export const symbol = (op: OpKind): string => (op === '-' ? MINUS : op === 'fh' ? '½' : op === 'fe' ? '¾' : op);
export const opKey = (o: Operation): string =>
  o.frac ? `${o.frac.x.n}/${o.frac.x.d}${o.frac.sign}${o.frac.y.n}/${o.frac.y.d}` : `${o.a}${o.op}${o.b}`;
export const opText = (o: Operation): string =>
  o.frac
    ? `${o.frac.x.n}/${o.frac.x.d} ${o.frac.sign === '+' ? '+' : MINUS} ${o.frac.y.n}/${o.frac.y.d}`
    : `${o.a} ${symbol(o.op)} ${o.b}`;
