/** Todos los textos de la app (español de Perú). */
export const T = {
  appName: 'Laberinto de Cálculos',
  inicio: {
    subtitulo: 'Resuelve la operación de cada puerta para llegar a la salida.',
    grado: '¿En qué grado estás?',
    gradoN: (g: number) => `${g}.º`,
    mundos: 'Elige un mundo',
    jugar: 'Jugar',
    nivel: (n: number) => `Nivel ${n}`,
    mejor: 'Mejor',
    ocultas: 'La multiplicación, la división y las fracciones se abren desde 3.er grado.',
  },
  mundos: {
    1: 'Bosque de las sumas',
    2: 'Cueva de las restas',
    3: 'Castillo de las tablas',
    4: 'Torre de las divisiones',
    5: 'Laberinto final',
    6: 'Río de las fracciones',
  } as Record<number, string>,
  juego: {
    puertas: (a: number, n: number) => `Puertas ${a}/${n}`,
    errores: (n: number) => `Errores: ${n}`,
    ayudaMover: 'Desliza el dedo o usa las flechas. Choca con una puerta para abrirla.',
    salir: 'Salir',
  },
  puerta: {
    rapida: 'Puerta',
    cuaderno: 'Puerta cuaderno',
    fraccion: (op: string) => (op === 'fh' ? 'Fracciones homogéneas' : 'Fracciones heterogéneas'),
    ref: { b: 'Básico', i: 'Intermedio', a: 'Avanzado' } as Record<string, string>,
    fracInstr: 'Escribe el numerador arriba y el denominador abajo. Toca una casilla para elegirla.',
    fracSolucion: (r: string) => `La respuesta era ${r}. Ahora resuelve esta otra.`,
    fracEquivale: (r: string) => `También vale ${r} (fracción equivalente).`,
    numerador: 'Numerador',
    denominador: 'Denominador',
    abrir: 'Abrir',
    borrar: 'Borrar',
    correcto: '¡Correcto! La puerta se abre.',
    pista: 'Casi. Mira la pista y vuelve a intentarlo.',
    solucion: (r: number) => `La respuesta era ${r}. Ahora resuelve esta otra.`,
    cerrar: 'Volver al laberinto',
    cuadernoInstr: 'Resuélvela en el cuaderno y toca «Revisar».',
    cuadernoPista: (op: string) =>
      op === '÷'
        ? 'Hay casillas en rojo. En cada paso multiplica la cifra del cociente por el divisor y resta.'
        : 'Hay casillas en rojo. Usa las casillas punteadas de ayuda y revisa otra vez.',
    cuadernoSolucion: 'Mira la solución en morado. Luego resuelve una operación nueva.',
    otra: 'Operación nueva',
  },
  resultado: {
    titulo: '¡Llegaste a la salida!',
    alPrimer: (n: number, t: number) => `Puertas al primer intento: ${n} de ${t}`,
    otro: 'Otro laberinto',
    inicio: 'Inicio',
  },
};
