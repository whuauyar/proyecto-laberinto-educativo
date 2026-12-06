/**
 * Voz del compañero con el lector de texto del teléfono (expo-speech).
 *
 * Android: se pide solo el idioma «es» y el motor elige su voz instalada. No se fija una voz por nombre,
 * porque la lista incluye voces «de red» o sin descargar que se quedan mudas.
 * (expo-speech arma el Locale con setLanguage(), que no acepta «es-PE»: con eso caía en el idioma del teléfono.)
 * iOS y web: se usa el código completo (es-MX, es-US, es-ES…) de una voz que exista.
 */
import * as Speech from 'expo-speech';
import { Platform } from 'react-native';

const PREFERIDAS = ['es-PE', 'es-US', 'es-MX', 'es-419', 'es-CO', 'es-ES'];

export interface EstadoVoz {
  /** Voces en español que reporta el teléfono. */
  voces: number;
  idioma: string;
  /** Último error al hablar (null si habló bien). */
  error: string | null;
  /** true cuando el teléfono confirmó que empezó a hablar. */
  hablo: boolean;
}

const estado: EstadoVoz = { voces: -1, idioma: 'es', error: null, hablo: false };
let buscando: Promise<void> | null = null;
const norm = (l: string) => l.replace('_', '-').toLowerCase();

function elegirVoz() {
  if (!buscando) {
    buscando = Speech.getAvailableVoicesAsync()
      .then((voices) => {
        const es = voices.filter((v) => norm(v.language).startsWith('es'));
        estado.voces = es.length;
        if (Platform.OS === 'android') return void (estado.idioma = 'es');
        for (const pref of PREFERIDAS) {
          if (es.some((v) => norm(v.language) === pref.toLowerCase())) return void (estado.idioma = pref);
        }
        estado.idioma = es[0]?.language ?? 'es-ES';
      })
      .catch(() => {
        estado.voces = 0;
      });
  }
  return buscando;
}

export function decir(texto: string, onFin?: () => void) {
  elegirVoz().then(() => {
    try {
      Speech.stop();
      /* Tono un poco más agudo y pausado: suena a personaje y se entiende mejor. */
      Speech.speak(texto, {
        language: estado.idioma,
        pitch: 1.2,
        rate: 0.95,
        volume: 1,
        onStart: () => {
          estado.hablo = true;
          estado.error = null;
        },
        onDone: onFin,
        onError: (e) => {
          estado.error = e?.message ?? 'error';
          onFin?.();
        },
      });
    } catch (e) {
      estado.error = e instanceof Error ? e.message : 'error';
    }
  });
}

export const callar = () => {
  try {
    Speech.stop();
  } catch {
    /* nada */
  }
};

/** Para el botón «Probar voz»: habla y devuelve qué pasó después de unos segundos. */
export async function probarVoz(): Promise<EstadoVoz> {
  await elegirVoz();
  estado.hablo = false;
  estado.error = null;
  decir('¡Hola! Así suena mi voz. ¡Vamos a jugar!');
  await new Promise((r) => setTimeout(r, 2500));
  return { ...estado };
}
