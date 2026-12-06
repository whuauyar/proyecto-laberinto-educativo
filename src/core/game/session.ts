/**
 * Estado de una partida, sin React: funciones puras que devuelven un estado nuevo.
 */
import { buildLevelMaze, Dir, Maze, neighbor, openCount } from '../maze/maze';
import { generateOp, tieneCuaderno } from '../ops/generate';
import { Fraction, sameValue } from '../ops/fractions';
import { DoorKind, isFraction, Level, OpKind, Operation, opKey } from '../ops/types';
import { MAZE_BY_LEVEL, starsFor } from '../progress/levels';
import { mixSeed, mulberry32, pick } from '../rng';

export interface Door {
  id: number;
  cell: number;
  kind: DoorKind;
  op: Operation;
  open: boolean;
  /** Errores con la operación actual (0 o 1; al segundo se cambia la operación). */
  attempts: number;
  /** true si se abrió sin ningún error. */
  firstTry: boolean;
}

export interface Failure {
  op: Operation;
  answer: number | string | null;
}

export interface GameState {
  seed: number;
  level: Level;
  ops: OpKind[];
  maze: Maze;
  path: number[];
  player: number;
  doors: Door[];
  used: string[];
  errors: number;
  failures: Failure[];
  finished: boolean;
  /** Contador para derivar operaciones de reemplazo de forma determinista. */
  draws: number;
}

/**
 * cuaderno: true (por defecto) → todas las puertas de + − ÷ desde el nivel 2 usan la plantilla del cuaderno.
 * false → solo la última puerta es cuaderno y el resto son rápidas (ritmo más ágil).
 */
export function createGame(opts: { seed: number; level: Level; ops: OpKind[]; cuaderno?: boolean }): GameState {
  const { seed, level, ops } = opts;
  const todasCuaderno = opts.cuaderno ?? true;
  const { size, doors: doorCount } = MAZE_BY_LEVEL[level];
  const { maze, path, doorCells } = buildLevelMaze(size, doorCount, seed);
  const rng = mulberry32(mixSeed(seed, 0));
  const used = new Set<string>();
  const doors: Door[] = doorCells.map((cell, i) => {
    const last = i === doorCells.length - 1;
    /* Mundos 1–4: una operación. Mundo 5: se mezclan; la puerta cuaderno solo puede ser + − ÷. */
    let op = ops.length === 1 ? ops[0] : ops[i % ops.length];
    const cuadernoOps = ops.filter((o) => tieneCuaderno(o, level));
    let kind: DoorKind;
    if (isFraction(op)) kind = 'fraccion';
    else if (todasCuaderno && tieneCuaderno(op, level)) kind = 'cuaderno';
    else kind = last && cuadernoOps.length > 0 ? 'cuaderno' : 'rapida';
    if (kind === 'cuaderno' && !tieneCuaderno(op, level)) op = pick(rng, cuadernoOps);
    const operation = generateOp(rng, op, level, kind, used);
    used.add(opKey(operation));
    return { id: i, cell, kind, op: operation, open: false, attempts: 0, firstTry: true };
  });
  return {
    seed,
    level,
    ops,
    maze,
    path,
    player: maze.start,
    doors,
    used: [...used],
    errors: 0,
    failures: [],
    finished: false,
    draws: 1,
  };
}

export const doorAt = (s: GameState, cell: number): Door | undefined => s.doors.find((d) => d.cell === cell);
const closedDoorAt = (s: GameState, cell: number) => {
  const d = doorAt(s, cell);
  return d && !d.open ? d : undefined;
};

export interface MoveResult {
  state: GameState;
  /** Celdas recorridas (para animar). */
  trail: number[];
  /** Puerta cerrada contra la que chocó. */
  bumped?: Door;
}

/** Un paso. Si delante hay una puerta cerrada, no se mueve y la devuelve en `bumped`. */
export function step(s: GameState, dir: Dir): MoveResult {
  if (s.finished) return { state: s, trail: [] };
  const n = neighbor(s.maze, s.player, dir);
  if (n < 0) return { state: s, trail: [] };
  const door = closedDoorAt(s, n);
  if (door) return { state: s, trail: [], bumped: door };
  return { state: { ...s, player: n, finished: n === s.maze.exit }, trail: [n] };
}

/** Desliza hasta el siguiente cruce, pared, puerta o la salida. */
export function slide(s: GameState, dir: Dir): MoveResult {
  let cur = s;
  const trail: number[] = [];
  for (let i = 0; i < s.maze.cells.length; i++) {
    const r = step(cur, dir);
    if (r.bumped) return { state: cur, trail, bumped: r.bumped };
    if (!r.trail.length) break;
    cur = r.state;
    trail.push(...r.trail);
    if (cur.finished) break;
    const c = cur.player;
    if (openCount(cur.maze, c) !== 2 || doorAt(cur, c)) break;
    /* En un pasillo con curva se sigue solo si la dirección continúa recta. */
    if (neighbor(cur.maze, c, dir) < 0) break;
  }
  return { state: cur, trail };
}

export type AnswerOutcome =
  | { kind: 'correcto'; op: Operation }
  | { kind: 'pista'; op: Operation }
  | { kind: 'solucion'; solved: Operation; next: Operation };

/**
 * Registra una respuesta en una puerta.
 * 1.er error: pista, misma operación. 2.º error: se muestra la solución y la puerta cambia de operación.
 */
export function answer(s: GameState, doorId: number, correct: boolean, value: number | string | null = null): { state: GameState; outcome: AnswerOutcome } {
  const door = s.doors.find((d) => d.id === doorId);
  if (!door || door.open) throw new Error('Puerta no válida');
  const setDoor = (patch: Partial<Door>) => s.doors.map((d) => (d.id === doorId ? { ...d, ...patch } : d));

  if (correct) {
    return { state: { ...s, doors: setDoor({ open: true }) }, outcome: { kind: 'correcto', op: door.op } };
  }
  const failures = [...s.failures, { op: door.op, answer: value }];
  const errors = s.errors + 1;
  if (door.attempts === 0) {
    return {
      state: { ...s, errors, failures, doors: setDoor({ attempts: 1, firstTry: false }) },
      outcome: { kind: 'pista', op: door.op },
    };
  }
  const used = new Set(s.used);
  const rng = mulberry32(mixSeed(s.seed, s.draws));
  const next = generateOp(rng, door.op.op, s.level, door.kind, used);
  used.add(opKey(next));
  return {
    state: { ...s, errors, failures, used: [...used], draws: s.draws + 1, doors: setDoor({ op: next, attempts: 0, firstTry: false }) },
    outcome: { kind: 'solucion', solved: door.op, next },
  };
}

export const answerValue = (s: GameState, doorId: number, value: number) => {
  const door = s.doors.find((d) => d.id === doorId);
  return answer(s, doorId, !!door && door.op.result === value, value);
};

/** Fracciones: vale cualquier fracción equivalente al resultado (2/4 = 1/2). */
export const answerFraction = (s: GameState, doorId: number, f: Fraction) => {
  const door = s.doors.find((d) => d.id === doorId);
  const ok = !!door?.op.frac && sameValue(door.op.frac.r, f);
  return answer(s, doorId, ok, `${f.n}/${f.d}`);
};

export const openedCount = (s: GameState) => s.doors.filter((d) => d.open).length;
export const stars = (s: GameState) => starsFor(s.errors);
