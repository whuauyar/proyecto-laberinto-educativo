import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { answer, createGame, GameState, openedCount, slide, stars, step } from '@/core/game/session';
import { Dir } from '@/core/maze/maze';
import { levelForWorld, worldById, worldOps } from '@/core/progress/levels';
import { T } from '@/i18n/es-PE';
import { useProfile } from '@/state/profile';
import { DoorPanel } from '@/ui/DoorPanel';
import { DPad } from '@/ui/DPad';
import { MazeView } from '@/ui/MazeView';
import { Companion, useCompanion } from '@/ui/companion/Companion';
import { C } from '@/ui/theme';

const newSeed = () => Math.floor(Math.random() * 2 ** 31);

export default function Juego() {
  const params = useLocalSearchParams<{ mundo?: string; semilla?: string; puerta?: string }>();
  const world = worldById(Number(params.mundo ?? 1));
  const grade = useProfile((s) => s.grade);
  const recordResult = useProfile((s) => s.recordResult);
  const level = levelForWorld(world, grade);
  const ops = useMemo(() => worldOps(world, grade), [world, grade]);
  const cuaderno = useProfile((s) => s.cuaderno);
  const avatar = useProfile((s) => s.avatar);
  const name = useProfile((s) => s.name);
  const sound = useProfile((s) => s.sound);
  const buddy = useCompanion({ name, sound });

  const make = useCallback(
    (seed: number) => createGame({ seed, level, ops, cuaderno }),
    [level, ops, cuaderno],
  );
  useEffect(() => {
    buddy.react('inicio');
  }, []);
  const [game, setGame] = useState<GameState>(() => make(params.semilla ? Number(params.semilla) : newSeed()));
  const gameRef = useRef(game);
  gameRef.current = game;
  /* Solo en desarrollo: ?puerta=N abre directamente esa puerta (para probar el cuaderno). */
  const [activeDoor, setActiveDoor] = useState<number | null>(() => (__DEV__ && params.puerta != null ? Number(params.puerta) : null));
  const lastDir = useRef<Dir>('E');

  const apply = (r: { state: GameState; bumped?: { id: number } }, d: Dir) => {
    lastDir.current = d;
    setGame(r.state);
    if (r.bumped) {
      setActiveDoor(r.bumped.id);
      buddy.react('puerta');
    }
  };
  const onStep = (d: Dir) => activeDoor === null && apply(step(gameRef.current, d), d);
  const onSlide = (d: Dir) => activeDoor === null && apply(slide(gameRef.current, d), d);

  /* Teclado en la versión web (para probar en el navegador). */
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const map: Record<string, Dir> = { ArrowUp: 'N', ArrowDown: 'S', ArrowLeft: 'W', ArrowRight: 'E' };
    const onKey = (e: KeyboardEvent) => {
      const d = map[e.key];
      if (d && activeDoor === null) {
        e.preventDefault();
        apply(slide(gameRef.current, d), d);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeDoor]);

  const recorded = useRef(false);
  useEffect(() => {
    if (game.finished && !recorded.current) {
      recorded.current = true;
      recordResult(world.id, stars(game));
      buddy.react('final');
    }
  }, [game.finished]);

  const { width, height } = useWindowDimensions();
  const mazeSize = Math.max(220, Math.min(width - 24, height - 380, 620));
  const door = activeDoor === null ? null : game.doors.find((d) => d.id === activeDoor) ?? null;

  const restart = () => {
    recorded.current = false;
    buddy.stop();
    setActiveDoor(null);
    setGame(make(newSeed()));
    buddy.react('inicio');
  };

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.top}>
        <Pressable
          onPress={() => {
            buddy.stop();
            router.back();
          }}
          style={styles.back} accessibilityLabel={T.juego.salir}>
          <Text style={styles.backText}>←</Text>
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>{T.mundos[world.id]}</Text>
          <Text style={styles.info}>
            {T.inicio.nivel(level)} · {T.juego.puertas(openedCount(game), game.doors.length)} · {T.juego.errores(game.errors)}
          </Text>
        </View>
      </View>

      <View style={styles.center}>
        <View style={styles.mazeCard}>
          <MazeView game={game} size={mazeSize} onStep={onStep} onSlide={onSlide} avatar={avatar} />
        </View>
        <View style={styles.buddy}>
          <Companion avatar={avatar} text={buddy.text || T.juego.ayudaMover} dance={buddy.dance} size={60} />
        </View>
        <DPad onMove={onSlide} />
      </View>

      {door && (
        <DoorPanel
          key={`${door.id}`}
          door={door}
          onClose={() => setActiveDoor(null)}
          buddy={buddy.text ? <Companion avatar={avatar} text={buddy.text} dance={buddy.dance} size={44} /> : null}
          onAnswer={(correct, value) => {
            const r = answer(gameRef.current, door.id, correct, value);
            gameRef.current = r.state;
            setGame(r.state);
            buddy.react(r.outcome.kind);
            return r.outcome;
          }}
          onOpened={() => {
            setActiveDoor(null);
            /* Al abrirse, el personaje cruza la puerta. */
            const r = step(gameRef.current, lastDir.current);
            gameRef.current = r.state;
            setGame(r.state);
          }}
        />
      )}

      {game.finished && (
        <View style={styles.overlay}>
          <View style={styles.result}>
            <Companion avatar={avatar} text={buddy.text} dance={buddy.dance} size={96} bubbleSide='top' />
            <Text style={styles.resultTitle}>{T.resultado.titulo}</Text>
            <Text style={styles.stars}>
              {'★'.repeat(stars(game))}
              <Text style={{ color: C.line }}>{'★'.repeat(3 - stars(game))}</Text>
            </Text>
            <Text style={styles.resultInfo}>{T.resultado.alPrimer(game.doors.filter((d) => d.firstTry).length, game.doors.length)}</Text>
            <Text style={styles.resultInfo}>{T.juego.errores(game.errors)}</Text>
            <Pressable style={[styles.btn, { backgroundColor: C.ok }]} onPress={restart}>
              <Text style={styles.btnText}>{T.resultado.otro}</Text>
            </Pressable>
            <Pressable
              style={[styles.btn, { backgroundColor: C.accent }]}
              onPress={() => {
                buddy.stop();
                router.back();
              }}
            >
              <Text style={styles.btnText}>{T.resultado.inicio}</Text>
            </Pressable>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.bg },
  top: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 12, paddingVertical: 8 },
  back: { width: 48, height: 48, borderRadius: 24, backgroundColor: C.card, borderWidth: 2, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
  backText: { fontSize: 24, fontWeight: '800', color: C.ink },
  title: { fontSize: 20, fontWeight: '900', color: C.ink },
  info: { fontSize: 15, color: C.muted },
  center: { flex: 1, alignItems: 'center', gap: 10, paddingTop: 4 },
  mazeCard: { padding: 6, backgroundColor: C.card, borderRadius: 14, borderWidth: 1, borderColor: C.line },
  buddy: { alignSelf: 'stretch', paddingHorizontal: 14, minHeight: 70, justifyContent: 'center' },
  overlay: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(20,24,40,0.55)', alignItems: 'center', justifyContent: 'center', padding: 20 },
  result: { backgroundColor: C.card, borderRadius: 20, padding: 22, width: '100%', maxWidth: 380, alignItems: 'center', gap: 10 },
  resultTitle: { fontSize: 24, fontWeight: '900', color: C.ink, textAlign: 'center' },
  stars: { fontSize: 54, color: '#f4b400' },
  resultInfo: { fontSize: 16, color: C.muted },
  btn: { alignSelf: 'stretch', borderRadius: 14, paddingVertical: 14, alignItems: 'center' },
  btnText: { color: '#fff', fontSize: 18, fontWeight: '800' },
});
