# Laberinto Educativo de Matemáticas: documento de diseño

Dec 6, 2026 · @William Huauya

## Riesgos y supuestos (leer primero)

El riesgo principal no es técnico: si cada puerta exige resolver una operación larga "como en el cuaderno", el laberinto deja de ser un juego y se vuelve una hoja de ejercicios con pasillos. El diseño de abajo separa por eso dos tipos de puerta (cálculo rápido y cuaderno) y reserva el formato vertical para pocas puertas.

| Riesgo                                                                                                 | Confianza      | Mitigación propuesta                                                                                                                                     |
|--------------------------------------------------------------------------------------------------------|----------------|----------------------------------------------------------------------------------------------------------------------------------------------------------|
| Puertas largas rompen el ritmo del juego                                                               | \[Probable\]   | Puertas normales de 10 a 20 s con teclado numérico; modo cuaderno solo en la puerta final o en cofres opcionales                                         |
| Adivinar en vez de calcular (opción múltiple o reintento infinito)                                     | \[Probable\]   | Respuesta escrita con teclado, nueva operación tras el segundo error, estrellas ligadas a aciertos                                                       |
| PROYECTO_CALCULOS genera divisiones con residuo; aquí se piden exactas                                 | \[Seguro\]     | Generador nuevo: se elige divisor y cociente y se multiplica (sección de dificultad)                                                                     |
| Tiendas con reglas para apps infantiles (categoría Niños de Apple, programa Familias de Google, COPPA) | \[Probable\]   | Sin anuncios, sin analítica de terceros, sin cuentas en v1, control parental para ajustes y reportes. Verificar las políticas vigentes antes de publicar |
| Sin arte ni sonido definidos, el juego se ve como prototipo                                            | \[Suponiendo\] | Decidir pronto si hay ilustrador o se usa un pack con licencia                                                                                           |

**Edad objetivo: 6 a 11 años (1.º a 6.º de primaria), decidido por William.** \[Seguro\] El README de la referencia dice 6 a 10; se toma 6 a 11. Cada perfil guarda su grado y eso fija el nivel inicial: 1.º empieza en nivel 1, 2.º en nivel 2, 3.º en nivel 3, 4.º en nivel 4, y 5.º y 6.º en nivel 5. Con 6 y 7 años los mundos de multiplicación y división quedan ocultos por defecto; un adulto puede abrirlos en Ajustes.

Este rango trae dos riesgos. \[Probable\] Un niño de 6 años casi no lee de corrido, así que las instrucciones tienen que apoyarse en iconos y audio, no en texto. \[Probable\] Para 6.º grado el techo puede quedarse corto, porque la división sigue los rangos de la referencia: divisor de una cifra y dividendo de hasta 4 cifras. William decidió mantener esos rangos.

## Qué se reutiliza de PROYECTO_CALCULOS

Se reutilizan la lógica de generación, el criterio pedagógico y, para las puertas cuaderno, las propias plantillas de index.html dentro de un WebView; el laberinto y los menús se hacen con componentes nativos.

| Pieza de index.html                                                                                                      | Uso en el laberinto                                                     | Cambio necesario                                                                                 |
|--------------------------------------------------------------------------------------------------------------------------|-------------------------------------------------------------------------|--------------------------------------------------------------------------------------------------|
| genAddSubLevel + countCarries / countBorrows (niveles Básico, Intermedio, Avanzado por cantidad de llevadas o préstamos) | Generar sumas y restas de cada puerta                                   | Pasar a TypeScript puro y aceptar un generador aleatorio con semilla en vez de Math.random       |
| TABLAS = { b: \[2,3,5\], i: \[4,6\], a: \[7,8,9\] }                                                                      | Multiplicaciones por nivel                                              | Ninguno de fondo; añadir 2 cifras × 1 cifra en niveles altos                                     |
| divSteps (método de la casita)                                                                                           | Modo cuaderno de división                                               | Se conserva; con división exacta el residuo final siempre es 0                                   |
| genDivLevel                                                                                                              | Divisiones de las puertas cuaderno                                      | Se conservan sus rangos y filtros por nivel; solo cambia la generación para que el residuo sea 0 |
| ayudas (casillas de llevada y préstamo que no se califican)                                                              | Pista tras el primer error y modo cuaderno                              | Ninguno                                                                                          |
| Colores de feedback (verde correcto, rojo incorrecto, morado "Ver solución") y comprobación con la operación inversa     | Feedback en cada puerta                                                 | Ninguno                                                                                          |
| "No repetir el ejercicio anterior" y "Tus intentos de hoy"                                                               | No repetir operaciones dentro del mismo laberinto; historial por perfil | Persistir en el dispositivo (hoy se pierde al recargar)                                          |

\[Seguro\] Hay una inconsistencia en la referencia: el prompt habla de niveles Decenas, Centenas, Millares y Variadas, pero el código implementa Básico, Intermedio y Avanzado. Este diseño toma lo que hace el código.

## Mecánica del laberinto

Cada nivel es un laberinto de cuadrícula generado por código, con una entrada, una salida y puertas colocadas sobre el camino obligatorio, de modo que no se puede llegar a la salida sin resolver al menos N operaciones.

- **Generación.** \[Probable\] Algoritmo de backtracking recursivo (DFS) sobre una cuadrícula: produce laberintos "perfectos" (un solo camino entre dos puntos), fáciles de garantizar como resolubles. Usa una semilla, así el mismo nivel se puede repetir igual y probar con tests.

- **Tamaño.** Crece con el nivel: 5×5, 7×7, 9×9, 11×11, 13×13 celdas (detalle en la tabla de dificultad).

- **Puertas obligatorias.** Se calcula el camino entrada→salida y se reparten las puertas a lo largo de él, separadas por al menos 2 celdas para que haya algo de exploración entre una y otra.

- **Puertas opcionales.** En los callejones sin salida más largos se coloca un cofre detrás de una puerta más difícil. Así el camino lateral tiene un premio y no es solo un error de navegación.

- **Movimiento.** Deslizar el dedo mueve al personaje hasta el siguiente cruce o puerta (no celda por celda), y tocar una celda adyacente mueve una casilla. \[Probable\] Esto evita el cansancio de 50 toques por laberinto en un celular.

- **Cámara.** Hasta 9×9 se ve todo el laberinto; desde 11×11 la cámara sigue al personaje y un botón muestra el mapa completo.

- **Sin tiempo límite** en el laberinto en v1. \[Suponiendo\] El cronómetro de la rueda de multiplicar puede volver como modo "contrarreloj" opcional.

## Cómo funcionan las puertas

Una puerta muestra su tipo de operación antes de que el niño llegue y, al tocarla, abre un panel con la operación y un teclado numérico propio; la puerta se abre solo con la respuesta exacta.

- **Antes de llegar.** Cada puerta lleva el símbolo grande (+, −, ×, ÷) y un color. \[Seguro\] El color solo no basta para niños con daltonismo, por eso el símbolo siempre va visible.

- **Puerta rápida (la mayoría).** Operación en una línea, por ejemplo 36 ÷ 4 = ▢. Se responde con un teclado numérico dibujado por la app (0–9, borrar, abrir), no el teclado del sistema, para que se vea igual en iOS y Android y los botones midan al menos 48 dp.

- **Puerta cuaderno (pocas).** Desde el nivel 2, la puerta final de cada laberinto y las puertas de cofre abren las plantillas existentes de PROYECTO_CALCULOS con la operación ya cargada: suma o resta vertical con casillas de llevada, o división con la casita. Se resuelven igual que en la versión web. La multiplicación no tiene plantilla vertical en la referencia (solo la rueda), así que sus puertas son siempre rápidas.

- **Al acertar.** La puerta se pone verde, se anima y se abre. Se muestra la comprobación con la operación inversa, por ejemplo «9 × 4 = 36», durante un segundo y medio.

- **Sin opción múltiple.** \[Probable\] Con 3 o 4 opciones un niño acierta por azar entre 25 % y 33 % de las veces y aprende a adivinar. Solo se ofrecería opción múltiple en el nivel 1 si las pruebas con niños muestran que el teclado les cuesta.

- **Mezcla por laberinto.** Cada laberinto define qué operaciones salen en sus puertas: los mundos 1 a 4 trabajan una operación cada uno y el mundo 5 las mezcla.

## Dificultad por nivel y rangos de números

Hay 5 niveles de dificultad; los niveles 2 a 4 copian los niveles Básico, Intermedio y Avanzado de PROYECTO_CALCULOS, y se añaden un nivel 1 de iniciación y un nivel 5 mixto. \[Suponiendo\] Los rangos de los niveles 1 y 5 son propuesta mía y conviene validarlos con un docente.

| Nivel        | Suma                                             | Resta                                                        | Multiplicación                        | División exacta, puerta rápida | División exacta, puerta cuaderno                                                              | Laberinto | Puertas obligatorias |
|--------------|--------------------------------------------------|--------------------------------------------------------------|---------------------------------------|--------------------------------|-----------------------------------------------------------------------------------------------|-----------|----------------------|
| 1 Iniciación | 1 cifra + 1 cifra (resultado ≤ 18)               | Minuendo ≤ 18, resultado ≥ 0                                 | Tablas del 2 y 5, factor 1–10         | ÷ 2 y ÷ 5, cociente 1–10       | Sin puerta cuaderno                                                                           | 5×5       | 3                    |
| 2 Básico     | 2 cifras sin llevada                             | 2 cifras sin préstamo                                        | Tablas del 2, 3 y 5                   | ÷ 2, 3, 5, cociente 2–10       | Dividendo de 2 cifras, divisor 2 a 5, la primera cifra alcanza                                | 7×7       | 4                    |
| 3 Intermedio | 2 o 3 cifras con una llevada                     | 2 o 3 cifras con un préstamo                                 | Tablas del 4 y 6 (más las anteriores) | ÷ 4 y 6, cociente 2–10         | Dividendo de 3 cifras, divisor 2 a 9, a veces se toman dos cifras, cociente de 2 cifras o más | 9×9       | 5                    |
| 4 Avanzado   | 3 o 4 cifras, 2 o más llevadas (puerta cuaderno) | 3 o 4 cifras, 2 o más préstamos, con ceros (puerta cuaderno) | Tablas del 7, 8 y 9                   | ÷ 7, 8, 9, cociente 2–10       | Dividendo de 4 cifras, divisor 3 a 9, con ceros en el cociente                                | 11×11     | 6                    |
| 5 Mixto      | Mezcla de 2 a 4                                  | Mezcla de 2 a 4                                              | 2 cifras × 1 cifra (12–49 × 2–9)      | Mezcla de 2 a 4                | Mezcla de los niveles 2 a 4                                                                   | 13×13     | 7                    |

Las puertas rápidas usan siempre operaciones que se pueden hacer de cabeza; en el nivel 4 eso significa sumas y restas de 2 cifras con llevada o préstamo. Las operaciones largas de cada nivel van a las puertas cuaderno.

### División siempre exacta

\[Seguro\] La división se genera al revés: primero se eligen el divisor y el cociente dentro del rango del nivel, y el dividendo sale de multiplicarlos. Así el residuo es 0 por construcción y no hace falta filtrar.

D = d \times q, \quad d \in \[d\_{min}, d\_{max}\], \quad q \in \[q\_{min}, q\_{max}\]

**Divisores según la complejidad de la referencia, decidido por William.** Las puertas cuaderno usan los mismos rangos de divisor y de dividendo que genDivLevel en PROYECTO_CALCULOS (Básico, Intermedio, Avanzado), con un solo cambio: el residuo es siempre 0. Para eso se elige el divisor dentro del rango del nivel y luego un cociente que deje el dividendo con la cantidad de cifras del nivel. Después se aplican los mismos filtros de la referencia con divSteps: en Básico la primera cifra alcanza, en Intermedio no hay ceros en el cociente y en Avanzado sí los hay. Nunca hay divisor 1, no se repite la última división y la casita termina siempre con residuo 0.

### Reglas que se heredan sin cambios

- Ninguna suma desborda a una columna nueva y ninguna resta da negativo.

- El segundo número tiene una cifra menos en cerca del 30 % de los casos.

- No se repite la operación inmediatamente anterior; dentro de un mismo laberinto no se repite ninguna.

## Qué pasa si se falla una puerta

Fallar no termina la partida ni quita vidas: cuesta estrellas y cambia la operación, para que el niño no pueda abrir la puerta probando números ni memorizando la respuesta.

1.  **Primer error.** La puerta tiembla y se marca en rojo. Aparece una pista que no da el resultado: en suma y resta, las casillas de llevada o préstamo (ayudas de la referencia); en división, «¿qué número por 4 da 36?»; en multiplicación, la suma repetida corta (3 × 4 = 4 + 4 + 4). Puede volver a intentar la misma operación.

2.  **Segundo error.** Se muestra la solución completa en morado, como «Ver solución» en la referencia. La puerta cambia a una operación nueva del mismo tipo y nivel, que hay que resolver para pasar.

3.  **Registro.** Cada error se guarda con la operación, para el modo repaso y el ajuste de dificultad.

**Costo leve, decidido por William.** No hay vidas ni «game over»; fallar solo cuesta estrellas y la operación cambia. En las puertas cuaderno se aplica lo mismo: el botón Revisar de la plantilla marca en rojo, el segundo error muestra «Ver solución» y la puerta carga una operación nueva.

## Progresión y recompensas

El juego se organiza en 5 mundos de 6 laberintos cada uno, y las recompensas son estrellas y objetos para el personaje, nunca compras con dinero real.

| Mundo                     | Operación en las puertas | Niveles de dificultad que recorre |
|---------------------------|--------------------------|-----------------------------------|
| 1 Bosque de las sumas     | Suma                     | 1 a 4                             |
| 2 Cueva de las restas     | Resta                    | 1 a 4                             |
| 3 Castillo de las tablas  | Multiplicación           | 1 a 4                             |
| 4 Torre de las divisiones | División exacta          | 1 a 4                             |
| 5 Laberinto final         | Las cuatro mezcladas     | 5                                 |

\[Suponiendo\] Los nombres de los mundos son de relleno. Los mundos 1 a 4 se pueden desbloquear en orden o dejar abiertos todos desde el inicio; recomiendo dejarlos abiertos, porque un niño de 4.º que ya sabe sumar no debería tener que pasar 6 laberintos de suma para llegar a dividir.

- **Estrellas por laberinto.** 3 estrellas sin errores, 2 con 1 o 2 errores, 1 al terminar con más errores. El tiempo no cuenta.

- **Desbloqueo.** El siguiente laberinto del mundo se abre con 1 estrella; el mundo 5 pide 40 de las 72 estrellas de los mundos 1 a 4.

- **Cofres.** Detrás de las puertas opcionales: monedas para gastar en ropa, colores y mascotas del personaje, y figuritas para un álbum.

- **Ajuste de dificultad.** \[Suponiendo\] Si en las últimas 10 puertas de una operación el acierto al primer intento baja de 60 %, las siguientes puertas de esa operación bajan un nivel; si supera 90 %, suben uno. Los umbrales se ajustan tras probar con niños.

- **Repaso.** Las operaciones falladas vuelven a salir en puertas de laberintos posteriores, una o dos por laberinto, hasta acertarlas dos veces seguidas.

## Pantallas

La v1 necesita 9 pantallas; dos de ellas (Progreso y Ajustes) quedan detrás de un control parental, porque son para el adulto.

| \#  | Pantalla                    | Qué muestra                                                                                                        | Desde dónde se llega             |
|-----|-----------------------------|--------------------------------------------------------------------------------------------------------------------|----------------------------------|
| 1   | Inicio                      | Botón Jugar, perfil activo, acceso a adultos                                                                       | Al abrir la app                  |
| 2   | Perfiles                    | Hasta 4 niños en el mismo dispositivo, con nombre y avatar, sin cuenta ni correo                                   | Inicio                           |
| 3   | Mapa de mundos              | Los 5 mundos con estrellas ganadas                                                                                 | Inicio                           |
| 4   | Laberintos del mundo        | 6 laberintos con candado o estrellas                                                                               | Mapa de mundos                   |
| 5   | Juego                       | Laberinto, personaje, puertas con su símbolo, contador de puertas abiertas y botón de mapa                         | Laberintos del mundo             |
| 6   | Panel de puerta             | Operación y teclado numérico (rápida) o cuadrícula vertical (cuaderno), pista, solución                            | Juego, al tocar una puerta       |
| 7   | Resultado                   | Estrellas, puertas acertadas al primer intento, cofres abiertos, siguiente laberinto                               | Juego, al llegar a la salida     |
| 8   | Colección                   | Personaje, ropa, mascotas y álbum de figuritas                                                                     | Inicio y Resultado               |
| 9   | Adultos: Progreso y Ajustes | Acierto por operación y nivel, operaciones más falladas; sonido, operaciones activas, nivel inicial, borrar perfil | Inicio, tras el control parental |

\[Probable\] El control parental típico es una pregunta que un niño pequeño no resuelve, por ejemplo escribir un número dictado en palabras. Una suma sencilla no sirve aquí: la app enseña justamente a sumar.

## Arquitectura en Expo

Propongo una app Expo con TypeScript, sin backend en la v1, donde toda la lógica del juego (laberinto, operaciones, puntuación, dificultad) vive en un núcleo de TypeScript puro que no importa React Native y se prueba con Jest.

<img src="DISENO_LABERINTO_arquitectura.png" style="width:6in;height:3.53571in" alt="arquitectura · 3 capas" />

arquitectura · 3 capas

Las pantallas solo leen y escriben el estado; el estado llama al núcleo y guarda el progreso en el dispositivo.

| Pieza                 | Elección                                                                                                           | Confianza y motivo                                                                                                     |
|-----------------------|--------------------------------------------------------------------------------------------------------------------|------------------------------------------------------------------------------------------------------------------------|
| Base                  | Expo, flujo administrado, SDK estable más reciente al crear el proyecto                                            | \[Seguro\] Un solo código para iOS y Android, Expo Go para probar en el celular desde el primer día                    |
| Navegación            | Expo Router                                                                                                        | \[Probable\] Rutas por archivos, encaja con 9 pantallas                                                                |
| Dibujo del laberinto  | react-native-svg; Reanimated y Gesture Handler para mover y deslizar                                               | \[Probable\] Suficiente hasta 13×13 celdas. Si el rendimiento falla en Android de gama baja, pasar a React Native Skia |
| Estado                | Zustand con persistencia en AsyncStorage                                                                           | \[Probable\] El progreso de 4 perfiles pesa pocos KB; no justifica una base de datos                                   |
| Sonido y vibración    | expo-audio, expo-haptics                                                                                           | \[Probable\] Módulos oficiales de Expo                                                                                 |
| Pruebas               | Jest sobre el núcleo; criterios de la referencia como tests (ninguna resta negativa, ninguna división con residuo) | \[Seguro\] La lógica es determinista con semilla                                                                       |
| Compilación y tiendas | EAS Build y EAS Submit                                                                                             | \[Probable\] Evita mantener Xcode y Android Studio locales para cada versión                                           |
| Anuncios y analítica  | Ninguno en v1                                                                                                      | \[Probable\] Simplifica cumplir las reglas para apps infantiles                                                        |

### Estructura de carpetas

- app/: pantallas de Expo Router (inicio, perfiles, mundos, laberinto, resultado, colección, adultos)

- src/core/maze/: generador DFS con semilla, cálculo del camino y colocación de puertas

- src/core/ops/: genAddSub, genMul, genDivExact, divSteps, ayudas, portados de index.html

- src/core/progress/: estrellas, desbloqueos, ajuste de dificultad, cola de repaso

- src/state/: stores de Zustand y persistencia

- src/ui/: teclado numérico, panel de puerta, cuadrícula de cuaderno, celdas del laberinto

- src/i18n/es-PE.ts: todos los textos en un solo archivo

### Puertas cuaderno con las plantillas existentes

\[Probable\] La forma más directa de usar las plantillas tal como están es empaquetar index.html dentro de la app y abrirlo con react-native-webview, sin necesidad de internet. index.html necesita tres cambios:

1.  Un modo incrustado que oculte las pestañas, el selector de nivel, el panel de impresión y el historial.

2.  Recibir la operación desde la app. Hoy solo la división acepta una operación propia (formulario «Practicar»); la suma y la resta no.

3.  Avisar a la app con postMessage cuando el niño acierta, falla o pide la solución.

La ventaja es que el cuaderno se ve y califica igual que en la versión web, sin reescribir unas 300 de las 1.039 líneas de index.html. Los riesgos:

- \[Probable\] En Android, el teclado del sistema dentro de un WebView puede tapar las casillas o saltar entre campos de forma distinta que en iOS.

- \[Probable\] El panel cuaderno se verá distinto del resto de la app.

- \[Seguro\] Habrá dos copias de la lógica (TypeScript en el núcleo y JavaScript en index.html) que pueden desalinearse. Para evitarlo, el núcleo genera la operación y la plantilla solo la presenta y la califica.

El prototipo debe probarse en un Android de gama baja. Si el WebView no funciona bien, el plan B es reescribir las plantillas como componentes nativos.

## Preguntas abiertas para William

Las cuatro primeras ya están respondidas; el resto se puede decidir durante el desarrollo.

- [x] ¿Qué edad o grado exacto?

6 a 11 años (1.º a 6.º de primaria).

- [x] ¿Puertas cuaderno sí o no?

Sí, resueltas en las plantillas existentes de PROYECTO_CALCULOS.

- [x] ¿Fallar debe tener un costo fuerte o leve?

Leve: se pierden estrellas, sin vidas.

- [x] ¿Qué divisores se usan?

Los de la referencia por complejidad (2 a 5, 2 a 9, 3 a 9), con división exacta.

- [ ] ¿Uso en casa o en aula? Si un docente lo usa con 30 alumnos, hacen falta cuentas y sincronización, y eso significa backend.

- [ ] ¿Gratis, pago único o suscripción? Afecta las reglas de tienda para apps infantiles.

- [ ] ¿Debe alinearse con el currículo nacional de Perú por grado?

- [ ] ¿Solo español de Perú, o también otros países o idiomas?

- [ ] ¿Quién hace el arte y el sonido: un ilustrador, un pack con licencia o un estilo geométrico simple?

### Próximo paso recomendado

Construir un prototipo jugable mínimo antes que todo lo demás: un laberinto 7×7 con 4 puertas rápidas de suma de nivel 2, en Expo Go, y probarlo con 2 o 3 niños de la edad objetivo. \[Probable\] Eso responde la pregunta de ritmo (¿cuántas puertas y de qué largo aguanta un niño?) mejor que cualquier documento.
