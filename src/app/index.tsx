import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GRADES, hidesMulDiv, levelForWorld, visibleWorlds } from '@/core/progress/levels';
import { T } from '@/i18n/es-PE';
import { useProfile } from '@/state/profile';
import { C, OP_COLOR, OP_SYMBOL } from '@/ui/theme';

export default function Inicio() {
  const { grade, setGrade, best } = useProfile();
  const worlds = visibleWorlds(grade);

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={styles.wrap}>
        <Text style={styles.title}>{T.appName}</Text>
        <Text style={styles.sub}>{T.inicio.subtitulo}</Text>

        <Text style={styles.section}>{T.inicio.grado}</Text>
        <View style={styles.grades}>
          {GRADES.map((g) => (
            <Pressable key={g} onPress={() => setGrade(g)} style={[styles.grade, g === grade && styles.gradeOn]} accessibilityState={{ selected: g === grade }}>
              <Text style={[styles.gradeText, g === grade && styles.gradeTextOn]}>{T.inicio.gradoN(g)}</Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.section}>{T.inicio.mundos}</Text>
        {worlds.map((w) => {
          const color = w.id === 5 ? '#3a3f55' : OP_COLOR[w.ops[0]];
          const stars = best[w.id] ?? 0;
          return (
            <Pressable
              key={w.id}
              onPress={() => router.push({ pathname: '/juego', params: { mundo: String(w.id) } })}
              style={({ pressed }) => [styles.world, { borderColor: color }, pressed && { opacity: 0.7 }]}
            >
              <View style={[styles.badge, { backgroundColor: color }]}>
                <Text style={styles.badgeText}>{w.ops.map((o) => OP_SYMBOL[o]).join('')}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.worldName}>{T.mundos[w.id]}</Text>
                <Text style={styles.worldInfo}>
                  {T.inicio.nivel(levelForWorld(w, grade))} · {T.inicio.mejor}: {'★'.repeat(stars)}
                  {'☆'.repeat(3 - stars)}
                </Text>
              </View>
              <Text style={[styles.play, { color }]}>▶</Text>
            </Pressable>
          );
        })}
        {hidesMulDiv(grade) && <Text style={styles.note}>{T.inicio.ocultas}</Text>}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: 18, gap: 10, maxWidth: 560, width: '100%', alignSelf: 'center' },
  title: { fontSize: 30, fontWeight: '900', color: C.ink, textAlign: 'center', marginTop: 8 },
  sub: { fontSize: 16, color: C.muted, textAlign: 'center' },
  section: { fontSize: 18, fontWeight: '800', color: C.ink, marginTop: 14 },
  grades: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  grade: { minWidth: 56, height: 52, borderRadius: 14, borderWidth: 2, borderColor: C.line, backgroundColor: C.card, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 10 },
  gradeOn: { backgroundColor: C.accent, borderColor: C.accent },
  gradeText: { fontSize: 20, fontWeight: '800', color: C.ink },
  gradeTextOn: { color: '#fff' },
  world: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.card, borderWidth: 3, borderRadius: 18, padding: 12, minHeight: 76 },
  badge: { minWidth: 52, height: 52, borderRadius: 12, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 },
  badgeText: { color: '#fff', fontSize: 26, fontWeight: '900' },
  worldName: { fontSize: 19, fontWeight: '800', color: C.ink },
  worldInfo: { fontSize: 15, color: C.muted, marginTop: 2 },
  play: { fontSize: 28, fontWeight: '900' },
  note: { fontSize: 14, color: C.muted, textAlign: 'center', marginTop: 6 },
});
