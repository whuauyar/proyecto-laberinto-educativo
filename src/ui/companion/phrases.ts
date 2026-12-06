/** Frases de ánimo del compañero. Sin género gramatical para que sirvan a cualquier niño o niña. */
export type CompanionEvent = 'inicio' | 'puerta' | 'correcto' | 'pista' | 'solucion' | 'final';

const FRASES: Record<CompanionEvent, string[]> = {
  inicio: ['¡Hola, {n}! Vamos a resolver las puertas. ¡Tú puedes!', '¡Vamos, {n}! Busquemos la salida juntos.', '¡A jugar, {n}! Yo te acompaño.'],
  puerta: ['¡Una puerta! Hazlo con calma.', 'Piensa paso a paso. ¡Tú puedes!', '¡A ver esta operación!'],
  correcto: ['¡Muy bien, {n}!', '¡Excelente! ¡Qué buen cálculo!', '¡Genial, sigue así!', '¡Lo lograste! ¡Bailemos!', '¡Súper, {n}!'],
  pista: ['Casi. Mira la pista, ¡tú puedes!', 'Con calma, revisa paso a paso.', 'Equivocarse es parte de aprender. ¡Otra vez!'],
  solucion: ['No pasa nada, así se aprende. ¡Vamos con otra!', 'Mira cómo se resuelve y prueba la nueva. ¡Ánimo!'],
  final: ['¡Llegaste a la salida, {n}! ¡A bailar!', '¡Lo hiciste increíble, {n}! ¡Fiesta!'],
};

export function phrase(ev: CompanionEvent, name: string, rnd: () => number = Math.random): string {
  const list = FRASES[ev];
  const t = list[Math.floor(rnd() * list.length) % list.length];
  const n = name.trim() || 'amigo';
  /* Sin nombre se quita la mención para no decir «amigo» a quien no lo pidió. */
  return name.trim() ? t.replace(/\{n\}/g, n) : t.replace(/,? \{n\}/g, '').replace(/\{n\}/g, '');
}
