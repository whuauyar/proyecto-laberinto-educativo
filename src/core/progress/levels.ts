import { Level, OpKind } from '../ops/types';

export type Grade = 1 | 2 | 3 | 4 | 5 | 6;
export const GRADES: Grade[] = [1, 2, 3, 4, 5, 6];

/** 1.º→1, 2.º→2, 3.º→3, 4.º→4, 5.º y 6.º→5 (decidido por William). */
export const gradeToLevel = (g: Grade): Level => (g >= 5 ? 5 : (g as Level));

/** Con 6 y 7 años (1.º y 2.º) la multiplicación y la división quedan ocultas. */
export const hidesMulDiv = (g: Grade): boolean => g <= 2;

export interface World {
  id: 1 | 2 | 3 | 4 | 5 | 6;
  ops: OpKind[];
}

export const WORLDS: World[] = [
  { id: 1, ops: ['+'] },
  { id: 2, ops: ['-'] },
  { id: 3, ops: ['×'] },
  { id: 4, ops: ['÷'] },
  { id: 5, ops: ['+', '-', '×', '÷'] },
  { id: 6, ops: ['fh', 'fe'] },
];

/** [Suponiendo] Fracciones desde 3.er grado: homogéneas en 3.º, homogéneas y heterogéneas desde 4.º. */
export const FRACCIONES_DESDE: Grade = 3;
export const worldOps = (w: World, g: Grade): OpKind[] => (w.id === 6 && g < 4 ? ['fh'] : w.ops);

export const worldById = (id: number): World => WORLDS.find((w) => w.id === id) ?? WORLDS[0];

export function visibleWorlds(g: Grade): World[] {
  return WORLDS.filter((w) => (w.id === 6 ? g >= FRACCIONES_DESDE : !hidesMulDiv(g) || w.id <= 2));
}

/** Los mundos 1 a 4 recorren los niveles 1 a 4; el mundo 5 es siempre nivel 5; el de fracciones sigue al grado (3.º Básico, 4.º Intermedio, 5.º–6.º Avanzado). */
export const levelForWorld = (w: World, g: Grade): Level =>
  w.id === 5 ? 5 : w.id === 6 ? gradeToLevel(g) : (Math.min(gradeToLevel(g), 4) as Level);

export const MAZE_BY_LEVEL: Record<Level, { size: number; doors: number }> = {
  1: { size: 5, doors: 3 },
  2: { size: 7, doors: 4 },
  3: { size: 9, doors: 5 },
  4: { size: 11, doors: 6 },
  5: { size: 13, doors: 7 },
};

/** 3 estrellas sin errores, 2 con 1 o 2 errores, 1 con más. El tiempo no cuenta. */
export const starsFor = (errors: number): 1 | 2 | 3 => (errors === 0 ? 3 : errors <= 2 ? 2 : 1);
