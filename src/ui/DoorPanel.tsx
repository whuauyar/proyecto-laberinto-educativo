import { ReactNode, useEffect, useRef, useState } from 'react';
import { Animated, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AnswerOutcome, Door } from '@/core/game/session';
import { checkFor, hintFor } from '@/core/ops/hints';
import { simplify } from '@/core/ops/fractions';
import { MINUS, Operation } from '@/core/ops/types';
import { CuadernoView } from '@/cuaderno/CuadernoView';
import { T } from '@/i18n/es-PE';
import { NumPad } from './NumPad';
import { C, OP_COLOR, OP_SYMBOL } from './theme';

interface Props {
  door: Door;
  onAnswer: (correct: boolean, value: number | string | null) => AnswerOutcome;
  onOpened: () => void;
  onClose: () => void;
  /** El compañero, que acompaña también dentro de la puerta. */
  buddy?: ReactNode;
}

type Phase = { k: 'input' } | { k: 'pista' } | { k: 'solucion'; solved: Operation } | { k: 'correcto'; op: Operation };

export function DoorPanel(props: Props) {
  return (
    <Modal visible animationType="slide" onRequestClose={props.onClose}>
      <SafeAreaView style={styles.screen}>
        <View style={[styles.head, { backgroundColor: OP_COLOR[props.door.op.op] }]}>
          <Text style={styles.headSym}>{OP_SYMBOL[props.door.op.op]}</Text>
          <View style={{ flex: 1 }}>
            <Text style={styles.headTitle}>
              {props.door.kind === 'fraccion' ? T.puerta.fraccion(props.door.op.op) : props.door.kind === 'cuaderno' ? T.puerta.cuaderno : T.puerta.rapida}
            </Text>
            {props.door.op.ref && <Text style={styles.headLevel}>{T.puerta.ref[props.door.op.ref]}</Text>}
          </View>
          <Pressable onPress={props.onClose} style={styles.close} accessibilityLabel={T.puerta.cerrar}>
            <Text style={styles.closeText}>✕</Text>
          </Pressable>
        </View>
        {props.buddy && <View style={styles.buddy}>{props.buddy}</View>}
        {props.door.kind === 'cuaderno' ? <CuadernoDoor {...props} /> : props.door.kind === 'fraccion' ? <FractionDoor {...props} /> : <QuickDoor {...props} />}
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

/** Fracción en columna: numerador, raya, denominador. */
function Frac({ n, d, color = C.ink }: { n: number | string; d: number | string; color?: string }) {
  return (
    <View style={styles.frac}>
      <Text style={[styles.fracNum, { color }]}>{n}</Text>
      <View style={[styles.fracBar, { backgroundColor: color }]} />
      <Text style={[styles.fracNum, { color }]}>{d}</Text>
    </View>
  );
}

/** Puerta de fracciones: el niño escribe numerador y denominador. Se acepta cualquier fracción equivalente. */
function FractionDoor({ door, onAnswer, onOpened }: Props) {
  const [num, setNum] = useState('');
  const [den, setDen] = useState('');
  const [field, setField] = useState<'n' | 'd'>('n');
  const [phase, setPhase] = useState<Phase>({ k: 'input' });
  const { x, shake } = useShake();
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const busy = phase.k === 'solucion' || phase.k === 'correcto';
  const reset = () => {
    setNum('');
    setDen('');
    setField('n');
  };
  const submit = () => {
    if (busy) return;
    if (!num) return setField('n');
    if (!den) return setField('d');
    const n = Number(num);
    const d = Number(den);
    const f = door.op.frac!;
    const ok = d > 0 && n * f.r.d === f.r.n * d;
    const out = onAnswer(ok, `${n}/${d}`);
    if (out.kind === 'correcto') {
      setPhase({ k: 'correcto', op: out.op });
      timer.current = setTimeout(onOpened, 1800);
    } else if (out.kind === 'pista') {
      shake();
      reset();
      setPhase({ k: 'pista' });
    } else {
      shake();
      reset();
      setPhase({ k: 'solucion', solved: out.solved });
      timer.current = setTimeout(() => setPhase({ k: 'input' }), 3500);
    }
  };
  const type = (dg: string) => {
    const set = field === 'n' ? setNum : setDen;
    set((v) => (v.length >= 3 ? v : v === '0' ? dg : v + dg));
  };
  const del = () => {
    if (field === 'd' && !den) return setField('n');
    (field === 'n' ? setNum : setDen)((v) => v.slice(0, -1));
  };

  const shown = phase.k === 'solucion' ? phase.solved : phase.k === 'correcto' ? phase.op : door.op;
  const f = shown.frac!;
  const color = phase.k === 'correcto' ? C.ok : phase.k === 'solucion' ? C.sol : phase.k === 'pista' ? C.bad : C.ink;
  const showResult = phase.k === 'correcto' || phase.k === 'solucion';
  const simple = simplify(f.r);
  const resText = `${f.r.n}/${f.r.d}`;
  const box = (which: 'n' | 'd', value: string) => {
    const on = !busy && field === which;
    return (
      <Pressable
        onPress={() => !busy && setField(which)}
        accessibilityLabel={which === 'n' ? T.puerta.numerador : T.puerta.denominador}
        style={[styles.fBox, { borderColor: on ? C.accent : phase.k === 'pista' ? C.bad : C.line, borderWidth: on ? 4 : 3 }]}
      >
        <Text style={styles.fBoxText}>{value || ' '}</Text>
      </Pressable>
    );
  };

  return (
    <View style={styles.body}>
      <Animated.View style={[styles.opRow, { transform: [{ translateX: x }] }]}>
        <Frac n={f.x.n} d={f.x.d} />
        <Text style={styles.fSign}>{f.sign === '+' ? '+' : MINUS}</Text>
        <Frac n={f.y.n} d={f.y.d} />
        <Text style={styles.fSign}>=</Text>
        {showResult ? (
          <View style={[styles.fRes, { borderColor: color, backgroundColor: phase.k === 'correcto' ? C.okBg : C.solBg }]}>
            <Frac n={f.r.n} d={f.r.d} color={color} />
          </View>
        ) : (
          <View style={styles.frac}>
            {box('n', num)}
            <View style={[styles.fracBar, { width: 72 }]} />
            {box('d', den)}
          </View>
        )}
      </Animated.View>
      <View style={styles.msgArea}>
        {phase.k === 'input' && <Text style={styles.hintSmall}>{T.puerta.fracInstr}</Text>}
        {phase.k === 'pista' && (
          <>
            <Text style={[styles.msg, { color: C.bad }]}>{T.puerta.pista}</Text>
            <Text style={styles.hint}>💡 {hintFor(door.op)}</Text>
          </>
        )}
        {phase.k === 'solucion' && (
          <>
            <Text style={[styles.msg, { color: C.sol }]}>{T.puerta.fracSolucion(resText)}</Text>
            {simple.d !== f.r.d && <Text style={styles.hint}>{T.puerta.fracEquivale(`${simple.n}/${simple.d}`)}</Text>}
          </>
        )}
        {phase.k === 'correcto' && (
          <>
            <Text style={[styles.msg, { color: C.ok }]}>{T.puerta.correcto}</Text>
            <Text style={styles.hint}>✔ {checkFor(phase.op)}</Text>
          </>
        )}
      </View>
      <NumPad disabled={busy} onDigit={type} onDelete={del} onSubmit={submit} />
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
  headTitle: { fontSize: 20, fontWeight: '800', color: '#fff' },
  headLevel: { fontSize: 14, fontWeight: '700', color: '#fff', opacity: 0.9 },
  close: { width: 48, height: 48, borderRadius: 24, backgroundColor: 'rgba(255,255,255,0.25)', alignItems: 'center', justifyContent: 'center' },
  closeText: { color: '#fff', fontSize: 22, fontWeight: '800' },
  buddy: { paddingHorizontal: 10, paddingTop: 6 },
  body: { flex: 1, padding: 16, justifyContent: 'center', gap: 12 },
  opRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap', gap: 10 },
  opText: { fontSize: 44, fontWeight: '800', color: C.ink },
  box: { minWidth: 96, height: 72, borderWidth: 3, borderRadius: 14, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 10 },
  boxText: { fontSize: 40, fontWeight: '800' },
  msgArea: { minHeight: 76, alignItems: 'center', justifyContent: 'center', gap: 6 },
  msg: { fontSize: 18, fontWeight: '700', textAlign: 'center' },
  hint: { fontSize: 18, color: C.ink, textAlign: 'center' },
  hintSmall: { fontSize: 15, color: C.muted, textAlign: 'center' },
  frac: { alignItems: 'center', gap: 4 },
  fracNum: { fontSize: 38, fontWeight: '800', minWidth: 44, textAlign: 'center' },
  fracBar: { height: 4, width: 52, borderRadius: 2, backgroundColor: C.ink },
  fSign: { fontSize: 40, fontWeight: '800', color: C.ink, marginHorizontal: 2 },
  fBox: { width: 72, height: 60, borderRadius: 12, backgroundColor: C.card, alignItems: 'center', justifyContent: 'center' },
  fBoxText: { fontSize: 34, fontWeight: '800', color: C.ink },
  fRes: { borderWidth: 3, borderRadius: 14, padding: 6 },
  banner: { margin: 8, padding: 10, borderRadius: 12, borderWidth: 2, gap: 8 },
  bannerText: { fontSize: 16, fontWeight: '700', textAlign: 'center' },
  newBtn: { alignSelf: 'center', backgroundColor: C.sol, borderRadius: 10, paddingHorizontal: 18, paddingVertical: 10 },
  newBtnText: { color: '#fff', fontWeight: '800', fontSize: 16 },
});
