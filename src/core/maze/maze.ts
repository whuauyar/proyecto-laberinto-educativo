/**
 * Laberinto "perfecto" por backtracking recursivo (DFS) con semilla:
 * hay un solo camino entre dos celdas, así que siempre se puede resolver.
 */
import { Rng, mulberry32, shuffle } from '../rng';

export type Dir = 'N' | 'E' | 'S' | 'W';
export const DIRS: Dir[] = ['N', 'E', 'S', 'W'];
const BIT: Record<Dir, number> = { N: 1, E: 2, S: 4, W: 8 };
const DX: Record<Dir, number> = { N: 0, E: 1, S: 0, W: -1 };
const DY: Record<Dir, number> = { N: -1, E: 0, S: 1, W: 0 };
const OPP: Record<Dir, Dir> = { N: 'S', E: 'W', S: 'N', W: 'E' };

export interface Maze {
  size: number;
  /** Por celda, bits de los pasos abiertos (N=1, E=2, S=4, W=8). */
  cells: number[];
  start: number;
  exit: number;
}

export const cellX = (m: Maze, c: number) => c % m.size;
export const cellY = (m: Maze, c: number) => Math.floor(c / m.size);
export const isOpen = (m: Maze, c: number, d: Dir) => (m.cells[c] & BIT[d]) !== 0;

/** Celda vecina en la dirección d, o -1 si hay pared o borde. */
export function neighbor(m: Maze, c: number, d: Dir): number {
  if (!isOpen(m, c, d)) return -1;
  return c + DX[d] + DY[d] * m.size;
}

export const openCount = (m: Maze, c: number) => DIRS.filter((d) => isOpen(m, c, d)).length;

/** Dirección para ir de a a b si son adyacentes (sin mirar paredes). */
export function dirBetween(m: Maze, a: number, b: number): Dir | null {
  const dx = cellX(m, b) - cellX(m, a);
  const dy = cellY(m, b) - cellY(m, a);
  if (Math.abs(dx) + Math.abs(dy) !== 1) return null;
  return dx === 1 ? 'E' : dx === -1 ? 'W' : dy === 1 ? 'S' : 'N';
}

export function generateMaze(size: number, rng: Rng): Maze {
  const cells = new Array(size * size).fill(0);
  const seen = new Array(size * size).fill(false);
  const stack = [0];
  seen[0] = true;
  while (stack.length) {
    const c = stack[stack.length - 1];
    const x = c % size;
    const y = Math.floor(c / size);
    const options = shuffle(rng, DIRS.slice()).filter((d) => {
      const nx = x + DX[d];
      const ny = y + DY[d];
      return nx >= 0 && ny >= 0 && nx < size && ny < size && !seen[nx + ny * size];
    });
    if (!options.length) {
      stack.pop();
      continue;
    }
    const d = options[0];
    const n = c + DX[d] + DY[d] * size;
    cells[c] |= BIT[d];
    cells[n] |= BIT[OPP[d]];
    seen[n] = true;
    stack.push(n);
  }
  return { size, cells, start: 0, exit: size * size - 1 };
}

/** Camino único entre dos celdas (BFS), incluidas ambas. */
export function solvePath(m: Maze, from: number, to: number): number[] {
  const prev = new Array(m.cells.length).fill(-2);
  prev[from] = -1;
  const queue = [from];
  while (queue.length) {
    const c = queue.shift()!;
    if (c === to) break;
    for (const d of DIRS) {
      const n = neighbor(m, c, d);
      if (n >= 0 && prev[n] === -2) {
        prev[n] = c;
        queue.push(n);
      }
    }
  }
  const path: number[] = [];
  for (let c = to; c !== -1; c = prev[c]) path.push(c);
  return path.reverse();
}

/**
 * Reparte `count` puertas a lo largo del camino entrada→salida, sin tocar la entrada ni la salida.
 * Devuelve las celdas en orden de recorrido.
 */
export function placeDoors(path: number[], count: number): number[] {
  const L = path.length;
  const cells: number[] = [];
  for (let k = 1; k <= count; k++) {
    const idx = Math.min(L - 2, Math.max(1, Math.round((k * (L - 1)) / (count + 1))));
    if (!cells.includes(path[idx])) cells.push(path[idx]);
  }
  return cells;
}

/** Separación mínima: al menos 2 celdas libres entre puertas consecutivas. */
export const MIN_GAP = 3;

/**
 * Laberinto con su camino y puertas. Si el camino es corto para separar las puertas,
 * prueba con otra semilla derivada (determinista).
 */
export function buildLevelMaze(size: number, doorCount: number, seed: number) {
  let best: { maze: Maze; path: number[] } | null = null;
  for (let attempt = 0; attempt < 40; attempt++) {
    const maze = generateMaze(size, mulberry32(seed + attempt * 7919));
    const path = solvePath(maze, maze.start, maze.exit);
    if (!best || path.length > best.path.length) best = { maze, path };
    if (path.length - 1 >= MIN_GAP * (doorCount + 1)) break;
  }
  const { maze, path } = best!;
  return { maze, path, doorCells: placeDoors(path, doorCount) };
}
