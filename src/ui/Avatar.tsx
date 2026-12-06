/**
 * Compañeros del niño: animales de la Amazonía peruana, con los nombres de PROYECTO_CALCULOS.
 * Dibujos vectoriales propios y simples (provisionales hasta tener el arte final).
 */
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

export type AvatarId = 'tortu' | 'oto' | 'guaca' | 'tapi' | 'pere' | 'tuqui' | 'coto' | 'hormi';

export const AVATARS: { id: AvatarId; name: string; animal: string }[] = [
  { id: 'tortu', name: 'Tortu', animal: 'tortuga' },
  { id: 'oto', name: 'Oto', animal: 'otorongo' },
  { id: 'guaca', name: 'Guaca', animal: 'guacamayo' },
  { id: 'tapi', name: 'Tapi', animal: 'tapir' },
  { id: 'pere', name: 'Pere', animal: 'perezoso' },
  { id: 'tuqui', name: 'Tuqui', animal: 'tucán' },
  { id: 'coto', name: 'Coto', animal: 'mono coto' },
  { id: 'hormi', name: 'Hormi', animal: 'oso hormiguero' },
];

export const avatarName = (id: AvatarId) => AVATARS.find((a) => a.id === id)?.name ?? 'Tortu';

const INK = '#1f2433';
const Eye = ({ x, y, r = 4 }: { x: number; y: number; r?: number }) => (
  <G>
    <Circle cx={x} cy={y} r={r} fill="#fff" />
    <Circle cx={x + r * 0.25} cy={y + r * 0.1} r={r * 0.6} fill={INK} />
    <Circle cx={x + r * 0.45} cy={y - r * 0.3} r={r * 0.2} fill="#fff" />
  </G>
);
const Smile = ({ x, y, w = 10 }: { x: number; y: number; w?: number }) => (
  <Path d={`M${x - w / 2} ${y} Q${x} ${y + w * 0.6} ${x + w / 2} ${y}`} stroke={INK} strokeWidth={2.2} fill="none" strokeLinecap="round" />
);

function Art({ id }: { id: AvatarId }) {
  switch (id) {
    case 'tortu':
      return (
        <G>
          <Ellipse cx={22} cy={78} rx={8} ry={6} fill="#7cb342" />
          <Ellipse cx={58} cy={80} rx={8} ry={6} fill="#7cb342" />
          <Path d="M8 70 Q12 34 42 32 Q70 34 72 70 Z" fill="#558b2f" stroke="#33691e" strokeWidth={2.5} />
          <Path d="M24 50 L40 42 L56 50 L52 64 L28 64 Z" fill="#8bc34a" stroke="#33691e" strokeWidth={2} />
          <Rect x={6} y={66} width={68} height={8} rx={4} fill="#c5a254" />
          <Circle cx={80} cy={54} r={15} fill="#8bc34a" stroke="#33691e" strokeWidth={2} />
          <Eye x={84} y={50} />
          <Smile x={82} y={60} w={9} />
          <Circle cx={89} cy={57} r={2.5} fill="#e57373" opacity={0.6} />
        </G>
      );
    case 'oto':
      return (
        <G>
          <Circle cx={30} cy={24} r={9} fill="#f2a93b" stroke="#8d5a12" strokeWidth={2} />
          <Circle cx={70} cy={24} r={9} fill="#f2a93b" stroke="#8d5a12" strokeWidth={2} />
          <Circle cx={50} cy={52} r={34} fill="#f6b74a" stroke="#8d5a12" strokeWidth={2.5} />
          {[
            [30, 40], [70, 40], [24, 58], [76, 58], [50, 26], [38, 30], [62, 30],
          ].map(([x, y], i) => (
            <Circle key={i} cx={x} cy={y} r={3.5} fill="none" stroke="#5d3a08" strokeWidth={2} />
          ))}
          <Ellipse cx={50} cy={66} rx={16} ry={12} fill="#fff3dc" />
          <Eye x={38} y={48} r={5} />
          <Eye x={62} y={48} r={5} />
          <Path d="M45 60 L55 60 L50 66 Z" fill="#6d3b1f" />
          <Smile x={50} y={68} w={12} />
        </G>
      );
    case 'guaca':
      return (
        <G>
          <Rect x={10} y={84} width={80} height={6} rx={3} fill="#8d6e63" />
          <Path d="M40 58 Q28 80 34 96 L46 84 Z" fill="#1e88e5" />
          <Path d="M60 58 Q72 80 66 96 L54 84 Z" fill="#fdd835" />
          <Ellipse cx={50} cy={62} rx={18} ry={24} fill="#e53935" stroke="#b71c1c" strokeWidth={2} />
          <Circle cx={50} cy={32} r={18} fill="#e53935" stroke="#b71c1c" strokeWidth={2} />
          <Ellipse cx={44} cy={32} rx={8} ry={7} fill="#fff" />
          <Circle cx={45} cy={32} r={3} fill={INK} />
          <Path d="M58 26 Q74 28 70 44 Q64 38 58 38 Z" fill="#37474f" />
          <Path d="M58 38 Q64 40 66 44 Q60 46 56 42 Z" fill="#cfd8dc" />
        </G>
      );
    case 'tapi':
      return (
        <G>
          <Ellipse cx={46} cy={62} rx={34} ry={22} fill="#455a64" stroke="#263238" strokeWidth={2} />
          <Rect x={20} y={74} width={9} height={18} rx={4} fill="#37474f" />
          <Rect x={58} y={74} width={9} height={18} rx={4} fill="#37474f" />
          <Path d="M40 52 Q46 40 56 44 L56 74 Q46 76 40 70 Z" fill="#eceff1" opacity={0.9} />
          <Circle cx={74} cy={44} r={15} fill="#546e7a" stroke="#263238" strokeWidth={2} />
          <Path d="M84 46 Q98 50 94 62 Q88 58 82 56 Z" fill="#546e7a" stroke="#263238" strokeWidth={2} />
          <Ellipse cx={70} cy={30} rx={4} ry={6} fill="#455a64" stroke="#263238" strokeWidth={1.5} />
          <Eye x={76} y={41} r={4} />
          <Path d="M72 52 Q76 55 80 52" stroke={INK} strokeWidth={2} fill="none" strokeLinecap="round" />
        </G>
      );
    case 'pere':
      return (
        <G>
          <Rect x={4} y={12} width={92} height={6} rx={3} fill="#6d4c41" />
          <Path d="M26 18 Q22 40 34 52" stroke="#8d6e63" strokeWidth={8} fill="none" strokeLinecap="round" />
          <Path d="M74 18 Q78 40 66 52" stroke="#8d6e63" strokeWidth={8} fill="none" strokeLinecap="round" />
          <Ellipse cx={50} cy={68} rx={22} ry={26} fill="#a1887f" stroke="#5d4037" strokeWidth={2} />
          <Circle cx={50} cy={50} r={17} fill="#d7ccc8" stroke="#5d4037" strokeWidth={2} />
          <Path d="M36 48 Q42 42 47 50 Q42 54 36 48 Z" fill="#5d4037" />
          <Path d="M64 48 Q58 42 53 50 Q58 54 64 48 Z" fill="#5d4037" />
          <Circle cx={43} cy={48} r={2.6} fill="#fff" />
          <Circle cx={57} cy={48} r={2.6} fill="#fff" />
          <Ellipse cx={50} cy={56} rx={3.5} ry={2.5} fill="#3e2723" />
          <Smile x={50} y={60} w={10} />
        </G>
      );
    case 'tuqui':
      return (
        <G>
          <Rect x={8} y={86} width={84} height={6} rx={3} fill="#8d6e63" />
          <Ellipse cx={40} cy={60} rx={20} ry={28} fill="#212121" />
          <Ellipse cx={42} cy={52} rx={11} ry={13} fill="#fff8e1" />
          <Circle cx={40} cy={30} r={15} fill="#212121" />
          <Circle cx={44} cy={28} r={6} fill="#4fc3f7" />
          <Circle cx={45} cy={28} r={3} fill={INK} />
          <Circle cx={46} cy={27} r={1} fill="#fff" />
          <Path d="M52 24 Q90 22 94 38 Q80 44 52 38 Z" fill="#fb8c00" stroke="#e65100" strokeWidth={1.5} />
          <Path d="M88 30 Q94 34 94 38 Q90 38 86 36 Z" fill="#212121" />
          <Path d="M30 86 L34 92 M48 86 L46 92" stroke="#455a64" strokeWidth={3} />
        </G>
      );
    case 'coto':
      return (
        <G>
          <Path d="M72 78 Q96 74 90 50" stroke="#bf5b1d" strokeWidth={6} fill="none" strokeLinecap="round" />
          <Ellipse cx={50} cy={70} rx={22} ry={22} fill="#c2611f" stroke="#7a3410" strokeWidth={2} />
          <Circle cx={50} cy={38} r={22} fill="#d2691e" stroke="#7a3410" strokeWidth={2} />
          <Circle cx={27} cy={38} r={7} fill="#e8a070" stroke="#7a3410" strokeWidth={1.5} />
          <Circle cx={73} cy={38} r={7} fill="#e8a070" stroke="#7a3410" strokeWidth={1.5} />
          <Ellipse cx={50} cy={44} rx={14} ry={13} fill="#3e2723" />
          <Eye x={44} y={40} r={4} />
          <Eye x={56} y={40} r={4} />
          <Path d="M44 50 Q50 55 56 50" stroke="#f5d0b5" strokeWidth={2} fill="none" strokeLinecap="round" />
        </G>
      );
    case 'hormi':
      return (
        <G>
          <Path d="M14 60 Q-2 40 12 30 Q20 46 28 56 Z" fill="#8d6e63" stroke="#4e342e" strokeWidth={2} />
          <Ellipse cx={44} cy={60} rx={28} ry={18} fill="#e6cfa3" stroke="#6d4c41" strokeWidth={2} />
          <Path d="M28 50 Q46 62 64 50 L66 58 Q46 70 26 58 Z" fill="#212121" />
          <Path d="M28 50 Q46 56 64 50" stroke="#fff" strokeWidth={2.5} fill="none" />
          <Rect x={26} y={72} width={8} height={16} rx={3} fill="#5d4037" />
          <Rect x={52} y={72} width={8} height={16} rx={3} fill="#5d4037" />
          <Path d="M64 50 Q76 44 96 56 Q94 60 72 62 Z" fill="#e6cfa3" stroke="#6d4c41" strokeWidth={2} />
          <Circle cx={70} cy={50} r={4} fill="#e6cfa3" stroke="#6d4c41" strokeWidth={1.5} />
          <Circle cx={76} cy={52} r={2.4} fill={INK} />
        </G>
      );
  }
}

export function AvatarArt({ id, size = 64 }: { id: AvatarId; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Art id={id} />
    </Svg>
  );
}

/** Para dibujar dentro de otro <Svg> (por ejemplo el personaje en el laberinto). */
export function AvatarInSvg({ id, x, y, size }: { id: AvatarId; x: number; y: number; size: number }) {
  return (
    <G transform={`translate(${x} ${y}) scale(${size / 100})`}>
      <Art id={id} />
    </G>
  );
}
