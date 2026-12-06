import { answer, answerFraction, answerValue, createGame, slide, step } from '../game/session';
import { buildLevelMaze, Dir, DIRS, dirBetween, generateMaze, neighbor, solvePath } from '../maze/maze';
import { Level } from '../ops/types';
import { levelForWorld, MAZE_BY_LEVEL, starsFor, visibleWorlds, worldById, worldOps } from '../progress/levels';
import { mulberry32 } from '../rng';

const LEVELS: Level[] = [1, 2, 3, 4, 5];

describe('laberinto', () => {
  test('es perfecto: todas las celdas conectadas y sin ciclos', () => {
    for (const size of [5, 7, 9, 11, 13]) {
      const m = generateMaze(size, mulberry32(size));
      let edges = 0;
      m.cells.forEach((_, c) => DIRS.forEach((d) => neighbor(m, c, d) >= 0 && edges++));
      expect(edges / 2).toBe(size * size - 1);
      const p = solvePath(m, m.start, m.exit);
      expect(p[0]).toBe(m.start);
      expect(p[p.length - 1]).toBe(m.exit);
    }
  });

  test('misma semilla, mismo laberinto', () => {
    expect(buildLevelMaze(9, 5, 42)).toEqual(buildLevelMaze(9, 5, 42));
  });

  test.each(LEVELS)('nivel %i: puertas obligatorias sobre el camino, separadas y sin tocar entrada ni salida', (level) => {
    const { size, doors } = MAZE_BY_LEVEL[level];
    for (let seed = 1; seed <= 30; seed++) {
      const { maze, path, doorCells } = buildLevelMaze(size, doors, seed);
      expect(doorCells).toHaveLength(doors);
      const idx = doorCells.map((c) => path.indexOf(c));
      idx.forEach((i) => expect(i).toBeGreaterThan(0));
      idx.forEach((i) => expect(i).toBeLessThan(path.length - 1));
      for (let k = 1; k < idx.length; k++) expect(idx[k] - idx[k - 1]).toBeGreaterThanOrEqual(3);
      expect(doorCells).not.toContain(maze.exit);
    }
  });
});

/** Recorre el camino resolviendo cada puerta con la respuesta correcta. */
function playThrough(level: Level, seed: number) {
  let s = createGame({ seed, level, ops: ['+', '-', '×', '÷'] });
  for (let i = 1; i < s.path.length; i++) {
    const dir = dirBetween(s.maze, s.player, s.path[i]) as Dir;
    let r = step(s, dir);
    if (r.bumped) {
      s = answerValue(s, r.bumped.id, r.bumped.op.result).state;
      r = step(s, dir);
    }
    s = r.state;
  }
  return s;
}

describe('partida', () => {
  test.each(LEVELS)('nivel %i: no se llega a la salida sin abrir todas las puertas', (level) => {
    const s = playThrough(level, 123);
    expect(s.finished).toBe(true);
    expect(s.doors.every((d) => d.open)).toBe(true);
    expect(s.errors).toBe(0);
  });

  test('modo ágil (cuaderno: false): solo la puerta final es cuaderno, nunca de multiplicación', () => {
    expect(createGame({ seed: 1, level: 1, ops: ['+'], cuaderno: false }).doors.every((d) => d.kind === 'rapida')).toBe(true);
    for (let seed = 1; seed < 40; seed++) {
      const g = createGame({ seed, level: 5, ops: ['+', '-', '×', '÷'], cuaderno: false });
      const last = g.doors[g.doors.length - 1];
      expect(last.kind).toBe('cuaderno');
      expect(last.op.op).not.toBe('×');
      expect(g.doors.slice(0, -1).every((d) => d.kind === 'rapida')).toBe(true);
    }
    expect(createGame({ seed: 1, level: 3, ops: ['×'] }).doors.every((d) => d.kind === 'rapida')).toBe(true);
  });

  test('por defecto todas las puertas de + − ÷ desde el nivel 2 son cuaderno, × rápida', () => {
    expect(createGame({ seed: 1, level: 1, ops: ['+'] }).doors.every((d) => d.kind === 'rapida')).toBe(true);
    for (let seed = 1; seed < 30; seed++) {
      const g = createGame({ seed, level: 5, ops: ['+', '-', '×', '÷'] });
      for (const d of g.doors) {
        if (d.op.op === '×') expect(d.kind).toBe('rapida');
        else {
          expect(d.kind).toBe('cuaderno');
          expect(d.op.ref).toBeDefined();
        }
      }
    }
  });

  test('fracciones: mundo 6 desde 3.º, puertas de fracción y se acepta una equivalente', () => {
    expect(visibleWorlds(2).some((w) => w.id === 6)).toBe(false);
    expect(visibleWorlds(3).some((w) => w.id === 6)).toBe(true);
    const w6 = worldById(6);
    expect(worldOps(w6, 3)).toEqual(['fh']);
    expect(worldOps(w6, 5)).toEqual(['fh', 'fe']);
    const g = createGame({ seed: 5, level: levelForWorld(w6, 4), ops: worldOps(w6, 4) });
    expect(g.doors.every((d) => d.kind === 'fraccion' && !!d.op.frac)).toBe(true);
    const door = g.doors[0];
    const r = door.op.frac!.r;
    const eq = answerFraction(g, door.id, { n: r.n * 3, d: r.d * 3 });
    expect(eq.outcome.kind).toBe('correcto');
    const bad = answerFraction(g, door.id, { n: r.n + 1, d: r.d });
    expect(bad.outcome.kind).toBe('pista');
    expect(bad.state.failures[0].answer).toBe(`${r.n + 1}/${r.d}`);
  });

  test('ninguna operación se repite dentro del laberinto', () => {
    const g = createGame({ seed: 9, level: 5, ops: ['+', '-', '×', '÷'] });
    expect(new Set(g.used).size).toBe(g.used.length);
  });

  test('costo leve: pista al 1.er error, solución y operación nueva al 2.º', () => {
    let s = createGame({ seed: 5, level: 2, ops: ['+'] });
    const door = s.doors[0];
    const r1 = answerValue(s, door.id, door.op.result + 1);
    expect(r1.outcome.kind).toBe('pista');
    s = r1.state;
    expect(s.doors[0].op).toEqual(door.op);
    const r2 = answerValue(s, door.id, door.op.result + 2);
    expect(r2.outcome.kind).toBe('solucion');
    s = r2.state;
    expect(s.doors[0].op).not.toEqual(door.op);
    expect(s.doors[0].open).toBe(false);
    expect(s.errors).toBe(2);
    expect(s.failures).toHaveLength(2);
    s = answer(s, door.id, true).state;
    expect(s.doors[0].open).toBe(true);
    expect(s.doors[0].firstTry).toBe(false);
  });

  test('deslizar se detiene en cruces y antes de las puertas', () => {
    const s = createGame({ seed: 77, level: 3, ops: ['+'] });
    for (const d of DIRS) {
      const r = slide(s, d);
      if (r.bumped) expect(r.state.player).not.toBe(r.bumped.cell);
      r.trail.forEach((c) => expect(s.doors.find((x) => x.cell === c && !x.open)).toBeUndefined());
    }
  });

  test('estrellas', () => {
    expect(starsFor(0)).toBe(3);
    expect(starsFor(2)).toBe(2);
    expect(starsFor(3)).toBe(1);
  });
});
