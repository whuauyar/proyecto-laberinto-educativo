/**
 * Voz del compañero con el lector de texto del teléfono (expo-speech).
 * Busca una voz en español; si el teléfono no tiene ninguna, igual se ve el globo de texto.
 */
import * as Speech from 'expo-speech';

const PREFERIDAS = ['es-PE', 'es-US', 'es-MX', 'es-419', 'es-CO', 'es-ES'];
let voz: { language: string; voice?: string } | null = null;
let buscando: Promise<void> | null = null;

function elegirVoz() {
  if (!buscando) {
    buscando = Speech.getAvailableVoicesAsync()
      .then((voices) => {
        const norm = (l: string) => l.replace('_', '-');
        for (const pref of PREFERIDAS) {
          const v = voices.find((x) => norm(x.language).toLowerCase() === pref.toLowerCase());
          if (v) return void (voz = { language: pref, voice: v.identifier });
        }
        const any = voices.find((x) => norm(x.language).toLowerCase().startsWith('es'));
        voz = any ? { language: norm(any.language), voice: any.identifier } : { language: 'es-US' };
      })
      .catch(() => {
        voz = { language: 'es-US' };
      });
  }
  return buscando;
}

export async function decir(texto: string) {
  try {
    await elegirVoz();
    await Speech.stop();
    /* Tono un poco más agudo y pausado: suena a personaje y se entiende mejor. */
    Speech.speak(texto, { language: voz?.language ?? 'es-US', voice: voz?.voice, pitch: 1.25, rate: 0.95 });
  } catch {
    /* Sin voz disponible: queda el globo de texto. */
  }
}

export const callar = () => {
  Speech.stop().catch(() => undefined);
};
