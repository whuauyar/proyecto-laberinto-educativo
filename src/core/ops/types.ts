export type OpKind = '+' | '-' | '×' | '÷';
export type DoorKind = 'rapida' | 'cuaderno';
export type Level = 1 | 2 | 3 | 4 | 5;

/** Una operación. En la división, a es el dividendo y b el divisor. */
export interface Operation {
  op: OpKind;
  a: number;
  b: number;
  result: number;
}

export const MINUS = '−';
export const symbol = (op: OpKind): string => (op === '-' ? MINUS : op);
export const opKey = (o: Operation): string => `${o.a}${o.op}${o.b}`;
export const opText = (o: Operation): string => `${o.a} ${symbol(o.op)} ${o.b}`;
