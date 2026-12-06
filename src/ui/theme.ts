import { OpKind } from '@/core/ops/types';

/** Colores de feedback de la referencia: verde correcto, rojo incorrecto, morado solución. */
export const C = {
  bg: '#f4f6fb',
  card: '#ffffff',
  ink: '#1f2433',
  muted: '#5b6275',
  line: '#c9d0de',
  accent: '#2f6fde',
  ok: '#1e8e3e',
  okBg: '#e3f5e8',
  bad: '#d93025',
  badBg: '#fde7e5',
  sol: '#7b3fbf',
  solBg: '#f0e6fb',
  wall: '#3a3f55',
  floor: '#fffdf6',
  path: '#fff1c9',
};

/** El símbolo siempre va visible: el color solo no basta para niños con daltonismo. */
export const OP_COLOR: Record<OpKind, string> = {
  '+': '#1a73e8',
  '-': '#e8710a',
  '×': '#8e44ad',
  '÷': '#0f8a7a',
  fh: '#c2185b',
  fe: '#6a1b9a',
};

export const OP_SYMBOL: Record<OpKind, string> = { '+': '+', '-': '−', '×': '×', '÷': '÷', fh: '½', fe: '¾' };
