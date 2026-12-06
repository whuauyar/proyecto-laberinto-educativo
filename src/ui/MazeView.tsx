import { memo, ReactElement, useMemo, useRef } from 'react';
import { PanResponder, View } from 'react-native';
import Svg, { Circle, G, Line, Rect, Text as SvgText } from 'react-native-svg';
import { GameState } from '@/core/game/session';
import { cellX, cellY, Dir, dirBetween, isOpen } from '@/core/maze/maze';
import { C, OP_COLOR, OP_SYMBOL } from './theme';

interface Props {
  game: GameState;
  size: number;
  onStep: (d: Dir) => void;
  onSlide: (d: Dir) => void;
}

const Walls = memo(function Walls({ game, cs }: { game: GameState; cs: number }) {
  const m = game.maze;
  const lines: ReactElement[] = [];
  const sw = Math.max(2, cs * 0.12);
  m.cells.forEach((_, c) => {
    const x = cellX(m, c) * cs;
    const y = cellY(m, c) * cs;
    if (!isOpen(m, c, 'E')) lines.push(<Line key={`e${c}`} x1={x + cs} y1={y} x2={x + cs} y2={y + cs} />);
    if (!isOpen(m, c, 'S')) lines.push(<Line key={`s${c}`} x1={x} y1={y + cs} x2={x + cs} y2={y + cs} />);
  });
  const L = m.size * cs;
  return (
    <G stroke={C.wall} strokeWidth={sw} strokeLinecap="round">
      <Line x1={0} y1={0} x2={L} y2={0} />
      <Line x1={0} y1={0} x2={0} y2={L} />
      {lines}
    </G>
  );
});

export function MazeView({ game, size, onStep, onSlide }: Props) {
  const m = game.maze;
  const cs = size / m.size;
  const latest = useRef({ game, cs, onStep, onSlide });
  latest.current = { game, cs, onStep, onSlide };
  const start = useRef({ x: 0, y: 0 });

  const responder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: (e) => {
          start.current = { x: e.nativeEvent.locationX, y: e.nativeEvent.locationY };
        },
        onPanResponderRelease: (_e, g) => {
          const { game: gm, cs: s, onStep: st, onSlide: sl } = latest.current;
          const ax = Math.abs(g.dx);
          const ay = Math.abs(g.dy);
          if (Math.max(ax, ay) < 12) {
            /* Toque: si es una celda vecina, un paso. */
            const cx = Math.floor(start.current.x / s);
            const cy = Math.floor(start.current.y / s);
            if (cx < 0 || cy < 0 || cx >= gm.maze.size || cy >= gm.maze.size) return;
            const d = dirBetween(gm.maze, gm.player, cx + cy * gm.maze.size);
            if (d) st(d);
            return;
          }
          /* Deslizar: hasta el siguiente cruce o puerta. */
          sl(ax > ay ? (g.dx > 0 ? 'E' : 'W') : g.dy > 0 ? 'S' : 'N');
        },
      }),
    [],
  );

  const pad = cs * 0.12;
  const px = (cellX(m, game.player) + 0.5) * cs;
  const py = (cellY(m, game.player) + 0.5) * cs;
  const ex = cellX(m, m.exit) * cs;
  const ey = cellY(m, m.exit) * cs;

  return (
    <View style={{ width: size, height: size }} {...responder.panHandlers}>
      <Svg width={size} height={size} pointerEvents="none">
        <Rect x={0} y={0} width={size} height={size} fill={C.floor} />
        <Rect x={ex + pad / 2} y={ey + pad / 2} width={cs - pad} height={cs - pad} rx={cs * 0.15} fill={C.okBg} />
        <SvgText x={ex + cs / 2} y={ey + cs * 0.68} fontSize={cs * 0.5} textAnchor="middle">
          🏁
        </SvgText>
        {game.doors.map((d) => {
          const x = cellX(m, d.cell) * cs;
          const y = cellY(m, d.cell) * cs;
          const color = OP_COLOR[d.op.op];
          if (d.open) {
            return <Rect key={d.id} x={x + pad} y={y + pad} width={cs - 2 * pad} height={cs - 2 * pad} rx={cs * 0.12} fill="none" stroke={C.ok} strokeWidth={2} strokeDasharray="4 3" />;
          }
          return (
            <G key={d.id}>
              <Rect x={x + pad / 2} y={y + pad / 2} width={cs - pad} height={cs - pad} rx={cs * 0.15} fill={color} stroke={d.kind === 'cuaderno' ? '#f4b400' : 'none'} strokeWidth={d.kind === 'cuaderno' ? Math.max(2, cs * 0.1) : 0} />
              <SvgText x={x + cs / 2} y={y + cs * 0.7} fontSize={cs * 0.58} fontWeight="bold" fill="#fff" textAnchor="middle">
                {OP_SYMBOL[d.op.op]}
              </SvgText>
            </G>
          );
        })}
        <Walls game={game} cs={cs} />
        <G>
          <Circle cx={px} cy={py} r={cs * 0.32} fill="#ff8a3d" stroke="#c55a12" strokeWidth={2} />
          <Circle cx={px - cs * 0.1} cy={py - cs * 0.06} r={cs * 0.045} fill={C.ink} />
          <Circle cx={px + cs * 0.1} cy={py - cs * 0.06} r={cs * 0.045} fill={C.ink} />
        </G>
      </Svg>
    </View>
  );
}
