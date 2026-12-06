/**
 * Compañero del niño: habla con globo de texto y voz, y baila con la música propia del juego.
 */
import { setAudioModeAsync, useAudioPlayer } from 'expo-audio';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { AvatarArt, AvatarId } from '../Avatar';
import { C } from '../theme';
import { CompanionEvent, phrase } from './phrases';
import { callar, decir } from './voice';

export type Dance = 'none' | 'corto' | 'largo';

const BAILE = require('../../../assets/audio/baile.wav');
const ACIERTO = require('../../../assets/audio/acierto.wav');

/** Estado del compañero en una pantalla: qué dice y si baila. */
export function useCompanion(opts: { name: string; sound: boolean }) {
  const [text, setText] = useState('');
  const [dance, setDance] = useState<Dance>('none');
  const baile = useAudioPlayer(BAILE);
  const acierto = useAudioPlayer(ACIERTO);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const optsRef = useRef(opts);
  useEffect(() => {
    optsRef.current = opts;
  });

  useEffect(() => {
    setAudioModeAsync({ playsInSilentMode: true }).catch(() => undefined);
    return () => {
      if (timer.current) clearTimeout(timer.current);
      callar();
    };
  }, []);

  const play = useCallback(
    (which: 'baile' | 'acierto') => {
      if (!optsRef.current.sound) return;
      const p = which === 'baile' ? baile : acierto;
      try {
        p.seekTo(0);
        p.play();
      } catch {
        /* Sin audio: el baile se ve igual. */
      }
    },
    [baile, acierto],
  );

  const react = useCallback(
    (ev: CompanionEvent) => {
      const t = phrase(ev, optsRef.current.name);
      setText(t);
      if (optsRef.current.sound) decir(t);
      if (timer.current) clearTimeout(timer.current);
      if (ev === 'correcto') {
        setDance('corto');
        play('acierto');
        timer.current = setTimeout(() => setDance('none'), 2200);
      } else if (ev === 'final') {
        setDance('largo');
        play('baile');
      } else {
        setDance('none');
      }
    },
    [play],
  );

  const stop = useCallback(() => {
    setDance('none');
    callar();
    try {
      baile.pause();
    } catch {
      /* nada */
    }
  }, [baile]);

  return { text, dance, react, stop };
}

/** El animalito con su globo. `dance` lo hace saltar y balancearse. */
export function Companion({ avatar, text, dance, size = 72, bubbleSide = 'right' }: { avatar: AvatarId; text: string; dance: Dance; size?: number; bubbleSide?: 'right' | 'top' }) {
  const [t] = useState(() => new Animated.Value(0));
  const [idle] = useState(() => new Animated.Value(0));

  /* Respira suavemente siempre. */
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(idle, { toValue: 1, duration: 900, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(idle, { toValue: 0, duration: 900, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [idle]);

  /* Baile: saltos con balanceo, al ritmo de la música (150 pulsos por minuto = 400 ms por paso). */
  useEffect(() => {
    if (dance === 'none') {
      t.stopAnimation();
      t.setValue(0);
      return;
    }
    const paso = Animated.sequence([
      Animated.timing(t, { toValue: 1, duration: 200, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      Animated.timing(t, { toValue: 0, duration: 200, easing: Easing.in(Easing.quad), useNativeDriver: true }),
      Animated.timing(t, { toValue: -1, duration: 200, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      Animated.timing(t, { toValue: 0, duration: 200, easing: Easing.in(Easing.quad), useNativeDriver: true }),
    ]);
    const anim = dance === 'largo' ? Animated.loop(paso) : Animated.loop(paso, { iterations: 3 });
    anim.start();
    return () => anim.stop();
  }, [dance, t]);

  const jump = t.interpolate({ inputRange: [-1, 0, 1], outputRange: [-size * 0.22, 0, -size * 0.22] });
  const rotate = t.interpolate({ inputRange: [-1, 0, 1], outputRange: ['-14deg', '0deg', '14deg'] });
  const breathe = idle.interpolate({ inputRange: [0, 1], outputRange: [1, 1.04] });

  return (
    <View style={[styles.row, bubbleSide === 'top' && styles.col]}>
      {bubbleSide === 'top' && !!text && (
        <View style={[styles.bubble, styles.bubbleTop]}>
          <Text style={styles.bubbleText}>{text}</Text>
        </View>
      )}
      <Animated.View style={{ transform: [{ translateY: jump }, { rotate }, { scale: breathe }] }}>
        <AvatarArt id={avatar} size={size} />
      </Animated.View>
      {bubbleSide === 'right' && !!text && (
        <View style={styles.bubble}>
          <Text style={styles.bubbleText}>{text}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  col: { flexDirection: 'column' },
  bubble: { flexShrink: 1, backgroundColor: C.card, borderWidth: 2, borderColor: C.line, borderRadius: 16, paddingHorizontal: 12, paddingVertical: 8 },
  bubbleTop: { maxWidth: 300 },
  bubbleText: { fontSize: 16, fontWeight: '700', color: C.ink },
});
