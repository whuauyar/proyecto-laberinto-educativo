# Laberinto Educativo de Matemáticas

App móvil (iOS y Android) hecha con React Native / Expo: un laberinto donde cada puerta muestra un cálculo de suma, resta, multiplicación o división, y el niño debe resolverlo para pasar. Edad objetivo: 6 a 11 años.

## Estado

Versión 1.1 (prototipo). Expo SDK 58, Expo Router, TypeScript.

Qué hay:

- Compañero: 8 animales de la Amazonía (Tortu, Oto, Guaca, Tapi, Pere, Tuqui, Coto, Hormi) y el nombre del niño. Es el personaje del laberinto, da ánimos con voz (lector de texto del teléfono) y globo, y baila con música original (`scripts/compose-music.mjs`).
- Inicio con el grado (1.º a 6.º) y los mundos. El grado fija el nivel; en 1.º y 2.º la multiplicación y la división quedan ocultas.
- Laberinto generado con semilla (DFS), de 5×5 a 13×13 según el nivel, con 3 a 7 puertas obligatorias sobre el camino.
- Movimiento: deslizar el dedo (hasta el siguiente cruce o puerta), tocar una celda vecina o usar las flechas. En la web, también las flechas del teclado.
- Puertas rápidas con teclado numérico propio. 1.er error: pista. 2.º error: solución en morado y operación nueva. Sin vidas.
- Puertas cuaderno: desde el nivel 2 todas las puertas de + − ÷ usan las plantillas de PROYECTO_CALCULOS en un WebView, con su nivel (Básico, Intermedio, Avanzado). Un ajuste en Inicio vuelve al modo ágil (solo la última puerta). × sigue con teclado.
- Río de las fracciones (desde 3.º): homogéneas en 3.º, homogéneas y heterogéneas desde 4.º. El niño escribe numerador y denominador; vale cualquier fracción equivalente.
- División siempre exacta. En el cuaderno usa los rangos de la referencia: Básico 2 cifras ÷ 2–5, Intermedio 3 cifras ÷ 2–9, Avanzado 4 cifras ÷ 3–9 con ceros en el cociente.
- Estrellas por laberinto (3 sin errores, 2 con 1–2, 1 con más), guardadas en el dispositivo.

Qué falta (siguientes versiones): perfiles múltiples, mapa de 6 laberintos por mundo y desbloqueos, cofres y puertas opcionales, cámara que sigue al personaje en 11×11 y 13×13, control parental y pantalla de adultos, arte final de los compañeros, ajuste automático de dificultad y repaso de errores.

## Probar

```bash
npm install
npx expo start          # escanear el QR con Expo Go (Android o iOS)
npx expo start --web    # en el navegador
npm test                # tests del núcleo (Jest)
npm run typecheck
```

En desarrollo, `/juego?mundo=4&semilla=42&puerta=4` abre directamente una puerta (útil para probar el cuaderno).

## Estructura

| Carpeta | Qué hay |
|---|---|
| `src/app/` | Pantallas (Expo Router): inicio y juego |
| `src/core/` | Lógica pura en TypeScript, sin React Native: laberinto, operaciones, partida, niveles. Tests en `src/core/__tests__/` |
| `src/state/` | Perfil guardado con Zustand + AsyncStorage |
| `src/ui/` | Laberinto (react-native-svg), teclado numérico, flechas, panel de puerta |
| `src/cuaderno/` | Puente con las plantillas del cuaderno (WebView en el teléfono, iframe en la web) |
| `cuaderno/index.html` | Plantillas de PROYECTO_CALCULOS con un modo incrustado añadido. Tras editarlo: `npm run build:cuaderno` |
| `src/i18n/es-PE.ts` | Textos de la app |

## Diseño

La versión oficial del documento de diseño es el doc en línea de Claude: https://claude.ai/artifact/FL5UGVEf3ERTJ6yeftbgQ6. `DISENO_LABERINTO.*` son copias de trabajo.
