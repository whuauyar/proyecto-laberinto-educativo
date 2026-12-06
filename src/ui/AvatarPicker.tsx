/** Elección de compañero y nombre del niño, como en PROYECTO_CALCULOS. */
import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { AvatarArt, AvatarId, AVATARS, avatarName } from './Avatar';
import { C } from './theme';

export function AvatarPicker({ visible, avatar, name, onSave, onSkip }: { visible: boolean; avatar: AvatarId; name: string; onSave: (a: AvatarId, n: string) => void; onSkip: () => void }) {
  const [sel, setSel] = useState<AvatarId>(avatar);
  const [nombre, setNombre] = useState(name);
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onSkip}>
      <View style={styles.backdrop}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={styles.card}>
            <View style={styles.hello}>
              <AvatarArt id={sel} size={64} />
              <Text style={styles.title}>¡Hola! Soy {avatarName(sel)}</Text>
            </View>
            <Text style={styles.label}>Elige a tu compañero:</Text>
            <View style={styles.grid}>
              {AVATARS.map((a) => {
                const on = a.id === sel;
                return (
                  <Pressable key={a.id} onPress={() => setSel(a.id)} style={[styles.cell, on && styles.cellOn]} accessibilityLabel={`${a.name}, ${a.animal}`} accessibilityState={{ selected: on }}>
                    <AvatarArt id={a.id} size={52} />
                    <Text style={[styles.cellName, on && { color: C.accent }]}>{a.name}</Text>
                  </Pressable>
                );
              })}
            </View>
            <Text style={styles.label}>¿Cómo te llamas?</Text>
            <TextInput value={nombre} onChangeText={setNombre} placeholder="Escribe tu nombre" placeholderTextColor={C.muted} maxLength={20} style={styles.input} autoCapitalize="words" returnKeyType="done" />
            <View style={styles.actions}>
              <Pressable onPress={onSkip} style={[styles.btn, styles.btnGhost]}>
                <Text style={[styles.btnText, { color: C.ink }]}>Ahora no</Text>
              </Pressable>
              <Pressable onPress={() => onSave(sel, nombre)} style={[styles.btn, styles.btnGo]}>
                <Text style={[styles.btnText, { color: '#fff' }]}>¡Vamos!</Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(20,24,40,0.55)' },
  scroll: { flexGrow: 1, justifyContent: 'center', padding: 16 },
  card: { backgroundColor: C.card, borderRadius: 20, padding: 18, gap: 10, maxWidth: 460, width: '100%', alignSelf: 'center' },
  hello: { flexDirection: 'row', alignItems: 'center', gap: 10, justifyContent: 'center' },
  title: { fontSize: 24, fontWeight: '900', color: C.ink, flexShrink: 1 },
  label: { fontSize: 17, fontWeight: '800', color: C.ink, marginTop: 4 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' },
  cell: { width: '22%', minWidth: 70, alignItems: 'center', paddingVertical: 6, borderRadius: 14, borderWidth: 2, borderColor: C.line, backgroundColor: C.bg },
  cellOn: { borderColor: C.accent, borderWidth: 3, backgroundColor: '#e8f0fe' },
  cellName: { fontSize: 14, fontWeight: '800', color: C.ink },
  input: { borderWidth: 2, borderColor: C.line, borderRadius: 12, paddingHorizontal: 12, height: 52, fontSize: 18, color: C.ink },
  actions: { flexDirection: 'row', gap: 10, marginTop: 6 },
  btn: { flex: 1, height: 54, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  btnGhost: { backgroundColor: C.bg, borderWidth: 2, borderColor: C.line },
  btnGo: { backgroundColor: C.accent },
  btnText: { fontSize: 18, fontWeight: '800' },
});
