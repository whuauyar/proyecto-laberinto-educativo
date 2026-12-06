import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GRADES, hidesMulDiv, levelForWorld, visibleWorlds, worldOps } from '@/core/progress/levels';
import { T } from '@/i18n/es-PE';
import { useProfile } from '@/state/profile';
import { avatarName } from '@/ui/Avatar';
import { AvatarPicker } from '@/ui/AvatarPicker';
import { Companion } from '@/ui/companion/Companion';
import { EstadoVoz, probarVoz } from '@/ui/companion/voice';
import { C, OP_COLOR, OP_SYMBOL } from '@/ui/theme';

export default function Inicio() {
  const { grade, setGrade, best, avatar, name, avatarAsked, setCompanion, skipCompanion, cuaderno, setCuaderno, sound, setSound } = useProfile();
  const worlds = visibleWorlds(grade);
  const [picker, setPicker] = useState(false);
  const [voz, setVoz] = useState<EstadoVoz | 'probando' | null>(null);
  /* Espera a leer el perfil guardado para no mostrar la elección de compañero a quien ya eligió. */
  const [hydrated, setHydrated] = useState(() => useProfile.persist.hasHydrated());
  useEffect(() => useProfile.persist.onFinishHydration(() => setHydrated(true)), []);
  const showPicker = picker || (hydrated && !avatarAsked);
  const saludo = name ? `¡Hola, ${name}! Soy ${avatarName(avatar)}. Toca aquí para cambiarme.` : `¡Hola! Soy ${avatarName(avatar)}. Toca aquí para elegir compañero.`;

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={styles.wrap}>
        <Text style={styles.title}>{T.appName}</Text>
        <Text style={styles.sub}>{T.inicio.subtitulo}</Text>
        <Pressable onPress={() => setPicker(true)} style={styles.buddyCard} accessibilityLabel="Cambiar compañero">
          <Companion avatar={avatar} text={saludo} dance="none" size={64} />
        </Pressable>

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
          const ops = worldOps(w, grade);
          const color = w.id === 5 ? '#3a3f55' : OP_COLOR[ops[0]];
          const stars = best[w.id] ?? 0;
          return (
            <Pressable
              key={w.id}
              onPress={() => router.push({ pathname: '/juego', params: { mundo: String(w.id) } })}
              style={({ pressed }) => [styles.world, { borderColor: color }, pressed && { opacity: 0.7 }]}
            >
              <View style={[styles.badge, { backgroundColor: color }]}>
                <Text style={styles.badgeText}>{w.id === 6 ? '½' : ops.map((o) => OP_SYMBOL[o]).join('')}</Text>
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

        <Text style={styles.section}>Ajustes</Text>
        <View style={styles.setting}>
          <Text style={styles.settingText}>Todas las puertas de + − ÷ en formato cuaderno</Text>
          <Switch value={cuaderno} onValueChange={setCuaderno} />
        </View>
        <View style={styles.setting}>
          <Text style={styles.settingText}>Voz y música del compañero</Text>
          <Switch value={sound} onValueChange={setSound} />
        </View>
        <Pressable
          style={styles.voiceBtn}
          onPress={async () => {
            setVoz('probando');
            setVoz(await probarVoz());
          }}
        >
          <Text style={styles.voiceBtnText}>🔊 Probar la voz</Text>
        </Pressable>
        {voz === 'probando' && <Text style={styles.note}>Escuchando…</Text>}
        {voz && voz !== 'probando' && (
          <Text style={[styles.note, { textAlign: 'left' }]}>
            {voz.hablo
              ? '✔ El teléfono habló. Si no lo escuchaste, sube el volumen multimedia (no el del timbre).'
              : '✖ El teléfono no habló. En Ajustes del teléfono busca «Salida de texto a voz», elige «Servicios de voz de Google», descarga el idioma Español y sube el volumen multimedia.'}
            {`\nVoces en español: ${voz.voces < 0 ? '?' : voz.voces}${voz.error ? ` · error: ${voz.error}` : ''}`}
          </Text>
        )}
      </ScrollView>
      <AvatarPicker
        key={showPicker ? 'open' : 'closed'}
        visible={showPicker}
        avatar={avatar}
        name={name}
        onSave={(a, n) => {
          setCompanion(a, n);
          setPicker(false);
        }}
        onSkip={() => {
          skipCompanion();
          setPicker(false);
        }}
      />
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
  buddyCard: { backgroundColor: C.card, borderRadius: 18, borderWidth: 2, borderColor: C.line, padding: 10, marginTop: 6 },
  setting: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: C.card, borderRadius: 14, borderWidth: 1, borderColor: C.line, padding: 12 },
  settingText: { flex: 1, fontSize: 16, color: C.ink },
  voiceBtn: { backgroundColor: C.accent, borderRadius: 14, paddingVertical: 14, alignItems: 'center' },
  voiceBtnText: { color: '#fff', fontSize: 18, fontWeight: '800' },
  note: { fontSize: 14, color: C.muted, textAlign: 'center', marginTop: 6 },
});
