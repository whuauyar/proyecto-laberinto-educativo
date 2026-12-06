import { useEffect, useRef, useState } from 'react';
import { Animated, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AnswerOutcome, Door } from '@/core/game/session';
import { checkFor, hintFor } from '@/core/ops/hints';
import { Operation } from '@/core/ops/types';
import { CuadernoView } from '@/cuaderno/CuadernoView';
import { T } from '@/i18n/es-PE';
import { NumPad } from './NumPad';
import { C, OP_COLOR, OP_SYMBOL } from './theme';

interface Props {
  door: Door;
  onAnswer: (correct: boolean, value: number | null) => AnswerOutcome;
  onOpened: () => void;
  onClose: () => void;
}

type Phase = { k: 'input' } | { k: 'pista' } | { k: 'solucion'; solved: Operation } | { k: 'correcto'; op: Operation };

export function DoorPanel(props: Props) {
  return (
    <Modal visible animationType="slide" onRequestClose={props.onClose}>
      <SafeAreaView style={styles.screen}>
        <View style={[styles.head, { backgroundColor: OP_COLOR[props.door.op.op] }]}>
          <Text style={styles.headSym}>{OP_SYMBOL[props.door.op.op]}</Text>
          <Text style={styles.headTitle}>{props.door.kind === 'cuaderno' ? T.puerta.cuaderno : T.puerta.rapida}</Text>
          <Pressable onPress={props.onClose} style={styles.close} accessibilityLabel={T.puerta.cerrar}>
            <Text style={styles.closeText}>✕</Text>
          </Pressable>
        </View>
        {props.door.kind === 'cuaderno' ? <CuadernoDoor {...props} /> : <QuickDoor {...props} />}
      </SafeAreaView>
    </Modal>
  );
}

function useShake() {
  const x = useRef(new Animated.Value(0)).current;
  const shake = () =>
    Animated.sequence([10, -10, 8, -8, 0].map((v) => Animated.timing(x, { toValue: v, duration: 50, useNativeDriver: true }))).start();
  return { x, shake };
}

function QuickDoor({ door, onAnswer, onOpened }: Props) {
  const [value, setValue] = useState('');
  const [phase, setPhase] = useState<Phase>({ k: 'input' });
  const { x, shake } = useShake();
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const busy = phase.k === 'solucion' || phase.k === 'correcto';
  const submit = () => {
    if (!value || busy) return;
    const n = Number(value);
    const out = onAnswer(n === door.op.result, n);
    if (out.kind === 'correcto') {
      setPhase({ k: 'correcto', op: out.op });
      timer.current = setTimeout(onOpened, 1500);
    } else if (out.kind === 'pista') {
      shake();
      setValue('');
      setPhase({ k: 'pista' });
    } else {
      shake();
      setValue('');
      setPhase({ k: 'solucion', solved: out.solved });
      timer.current = setTimeout(() => setPhase({ k: 'input' }), 2800);
    }
  };

  const shown = phase.k === 'solucion' ? phase.solved : phase.k === 'correcto' ? phase.op : door.op;
  const boxColor = phase.k === 'correcto' ? C.ok : phase.k === 'solucion' ? C.sol : phase.k === 'pista' ? C.bad : C.line;
  const boxText = phase.k === 'correcto' || phase.k === 'solucion' ? String(shown.result) : value || ' ';

  return (
    <View style={styles.body}>
      <Animated.View style={[styles.opRow, { transform: [{ translateX: x }] }]}>
        <Text style={styles.opText}>
          {shown.a} {OP_SYMBOL[shown.op]} {shown.b} =
        </Text>
        <View style={[styles.box, { borderColor: boxColor, backgroundColor: phase.k === 'correcto' ? C.okBg : phase.k === 'solucion' ? C.solBg : C.card }]}>
          <Text style={[styles.boxText, { color: phase.k === 'input' || phase.k === 'pista' ? C.ink : boxColor }]}>{boxText}</Text>
        </View>
      </Animated.View>
      <View style={styles.msgArea}>
        {phase.k === 'pista' && (
          <>
            <Text style={[styles.msg, { color: C.bad }]}>{T.puerta.pista}</Text>
            <Text style={styles.hint}>💡 {hintFor(door.op)}</Text>
          </>
        )}
        {phase.k === 'solucion' && <Text style={[styles.msg, { color: C.sol }]}>{T.puerta.solucion(phase.solved.result)}</Text>}
        {phase.k === 'correcto' && (
          <>
            <Text style={[styles.msg, { color: C.ok }]}>{T.puerta.correcto}</Text>
            <Text style={styles.hint}>✔ {checkFor(phase.op)}</Text>
          </>
        )}
      </View>
      <NumPad
        disabled={busy}
        onDigit={(d) => setValue((v) => (v.length >= 4 ? v : v === '0' ? d : v + d))}
        onDelete={() => setValue((v) => v.slice(0, -1))}
        onSubmit={submit}
      />
    </View>
  );
}

function CuadernoDoor({ door, onAnswer, onOpened }: Props) {
  const [shownOp, setShownOp] = useState(door.op);
  const [phase, setPhase] = useState<Phase>({ k: 'input' });
  const [solveToken, setSolveToken] = useState(0);
  const latest = useRef({ phase, onAnswer });
  latest.current = { phase, onAnswer };
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const onResult = (kind: 'ok' | 'bad' | 'sol') => {
    const { phase: ph, onAnswer: answer } = latest.current;
    if (kind === 'sol' || ph.k === 'solucion' || ph.k === 'correcto') return; /* la solución la pide la app */
    const out = answer(kind === 'ok', null);
    if (out.kind === 'correcto') {
      setPhase({ k: 'correcto', op: out.op });
      timer.current = setTimeout(onOpened, 2200);
    } else if (out.kind === 'pista') {
      setPhase({ k: 'pista' });
    } else {
      setPhase({ k: 'solucion', solved: out.solved });
      setSolveToken((t) => t + 1);
    }
  };

  const banner =
    phase.k === 'correcto'
      ? { color: C.ok, bg: C.okBg, text: `${T.puerta.correcto}  ✔ ${checkFor(phase.op)}` }
      : phase.k === 'pista'
        ? { color: C.bad, bg: C.badBg, text: T.puerta.cuadernoPista(shownOp.op) }
        : phase.k === 'solucion'
          ? { color: C.sol, bg: C.solBg, text: T.puerta.cuadernoSolucion }
          : { color: C.ink, bg: C.card, text: T.puerta.cuadernoInstr };

  return (
    <View style={{ flex: 1 }}>
      <View style={[styles.banner, { backgroundColor: banner.bg, borderColor: banner.color }]}>
        <Text style={[styles.bannerText, { color: banner.color }]}>{banner.text}</Text>
        {phase.k === 'solucion' && (
          <Pressable
            style={styles.newBtn}
            onPress={() => {
              setShownOp(door.op);
              setPhase({ k: 'input' });
            }}
          >
            <Text style={styles.newBtnText}>{T.puerta.otra}</Text>
          </Pressable>
        )}
      </View>
      <CuadernoView op={shownOp} solveToken={solveToken} onResult={onResult} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.bg },
  head: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 10, gap: 10 },
  headSym: { fontSize: 34, fontWeight: '900', color: '#fff', width: 40, textAlign: 'center' },
  headTitle: { flex: 1, fontSize: 20, fontWeight: '800', color: '#fff' },
  close: { width: 48, height: 48, borderRadius: 24, backgroundColor: 'rgba(255,255,255,0.25)', alignItems: 'center', justifyContent: 'center' },
  closeText: { color: '#fff', fontSize: 22, fontWeight: '800' },
  body: { flex: 1, padding: 16, justifyContent: 'center', gap: 12 },
  opRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap', gap: 10 },
  opText: { fontSize: 44, fontWeight: '800', color: C.ink },
  box: { minWidth: 96, height: 72, borderWidth: 3, borderRadius: 14, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 10 },
  boxText: { fontSize: 40, fontWeight: '800' },
  msgArea: { minHeight: 76, alignItems: 'center', justifyContent: 'center', gap: 6 },
  msg: { fontSize: 18, fontWeight: '700', textAlign: 'center' },
  hint: { fontSize: 18, color: C.ink, textAlign: 'center' },
  banner: { margin: 8, padding: 10, borderRadius: 12, borderWidth: 2, gap: 8 },
  bannerText: { fontSize: 16, fontWeight: '700', textAlign: 'center' },
  newBtn: { alignSelf: 'center', backgroundColor: C.sol, borderRadius: 10, paddingHorizontal: 18, paddingVertical: 10 },
  newBtnText: { color: '#fff', fontWeight: '800', fontSize: 16 },
});
