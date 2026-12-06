import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Dir } from '@/core/maze/maze';
import { C } from './theme';

const ARROW: Record<Dir, string> = { N: '▲', S: '▼', W: '◀', E: '▶' };

/** Flechas en pantalla: cada toque desliza hasta el siguiente cruce o puerta. */
export function DPad({ onMove }: { onMove: (d: Dir) => void }) {
  const btn = (d: Dir) => (
    <Pressable accessibilityLabel={`Mover ${d}`} onPress={() => onMove(d)} style={({ pressed }) => [styles.btn, pressed && { opacity: 0.6 }]}>
      <Text style={styles.arrow}>{ARROW[d]}</Text>
    </Pressable>
  );
  return (
    <View style={styles.wrap}>
      {btn('N')}
      <View style={styles.row}>
        {btn('W')}
        <View style={styles.gap} />
        {btn('E')}
      </View>
      {btn('S')}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center' },
  row: { flexDirection: 'row' },
  gap: { width: 56 },
  btn: { width: 56, height: 52, borderRadius: 14, backgroundColor: C.card, borderWidth: 2, borderColor: C.line, alignItems: 'center', justifyContent: 'center', margin: 2 },
  arrow: { fontSize: 22, color: C.ink },
});
