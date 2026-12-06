import { Pressable, StyleSheet, Text, View } from 'react-native';
import { T } from '@/i18n/es-PE';
import { C } from './theme';

/** Teclado numérico propio: se ve igual en iOS y Android, botones de 56 dp o más. */
export function NumPad({ onDigit, onDelete, onSubmit, disabled }: { onDigit: (d: string) => void; onDelete: () => void; onSubmit: () => void; disabled?: boolean }) {
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'del', '0', 'ok'];
  return (
    <View style={styles.grid}>
      {keys.map((k) => {
        const isOk = k === 'ok';
        const label = k === 'del' ? '⌫' : isOk ? T.puerta.abrir : k;
        return (
          <Pressable
            key={k}
            disabled={disabled}
            accessibilityLabel={k === 'del' ? T.puerta.borrar : label}
            onPress={() => (k === 'del' ? onDelete() : isOk ? onSubmit() : onDigit(k))}
            style={({ pressed }) => [styles.key, isOk && styles.ok, pressed && styles.pressed, disabled && styles.disabled]}
          >
            <Text style={[styles.label, isOk && styles.okLabel]}>{label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8, maxWidth: 300, alignSelf: 'center' },
  key: { width: 88, height: 58, borderRadius: 14, backgroundColor: C.card, borderWidth: 2, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
  ok: { backgroundColor: C.ok, borderColor: C.ok },
  pressed: { opacity: 0.6 },
  disabled: { opacity: 0.4 },
  label: { fontSize: 26, fontWeight: '700', color: C.ink },
  okLabel: { color: '#fff', fontSize: 20 },
});
