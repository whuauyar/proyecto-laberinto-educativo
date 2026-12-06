import { Operation } from '@/core/ops/types';

/** Mensajes que manda la plantilla cuaderno a la app. */
export type CuadernoMsg = { type: 'listo' } | { type: 'resultado'; kind: 'ok' | 'bad' | 'sol'; text?: string };

/** Órdenes que la app manda a la plantilla. */
export type CuadernoCmd = { lab: true; type: 'cargar'; op: '+' | '-' | '÷'; a: number; b: number } | { lab: true; type: 'solucion' };

export interface CuadernoViewProps {
  op: Operation;
  /** Cambia para pedir que se muestre la solución en morado. */
  solveToken: number;
  onResult: (kind: 'ok' | 'bad' | 'sol') => void;
}

export const loadCmd = (op: Operation): CuadernoCmd => ({ lab: true, type: 'cargar', op: op.op as '+' | '-' | '÷', a: op.a, b: op.b });

export function parseMsg(data: unknown): CuadernoMsg | null {
  try {
    const m = typeof data === 'string' ? JSON.parse(data) : data;
    if (m && (m.type === 'listo' || m.type === 'resultado')) return m as CuadernoMsg;
  } catch {
    /* mensaje ajeno */
  }
  return null;
}
