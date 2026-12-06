import { lcm } from './fractions';
import { MINUS, Operation, symbol } from './types';

/** Pista tras el primer error. Nunca dice el resultado. */
export function hintFor(o: Operation): string {
  const uA = o.a % 10;
  const uB = o.b % 10;
  switch (o.op) {
    case '+':
      if (o.a < 10 && o.b < 10) return `Cuenta desde ${Math.max(o.a, o.b)} y avanza ${Math.min(o.a, o.b)}.`;
      return uA + uB >= 10
        ? `Suma primero las unidades: ${uA} + ${uB}. Pasa de 10, así que llevas 1 a las decenas.`
        : `Suma primero las unidades: ${uA} + ${uB}. Luego las decenas.`;
    case '-':
      if (o.a <= 18 && o.b < 10) return `Cuenta hacia atrás ${o.b} desde ${o.a}.`;
      return uA < uB
        ? `En las unidades, ${uA} no alcanza para quitar ${uB}: presta 1 decena.`
        : `Resta primero las unidades: ${uA} ${symbol('-')} ${uB}. Luego las decenas.`;
    case '×': {
      const [veces, n] = o.a <= o.b ? [o.a, o.b] : [o.b, o.a];
      if (veces <= 5) return `${o.a} × ${o.b} es ${Array(veces).fill(n).join(' + ')}.`;
      return `${o.a} × ${o.b} es sumar ${n}, ${veces} veces.`;
    }
    case '÷':
      return `¿Qué número por ${o.b} da ${o.a}?`;
    case 'fh':
    case 'fe':
      return fracHint(o);
  }
}

/** Comprobación con la operación inversa, como en la referencia. */
export function checkFor(o: Operation): string {
  switch (o.op) {
    case '+':
      return `${o.result} ${symbol('-')} ${o.b} = ${o.a}`;
    case '-':
      return `${o.b} + ${o.result} = ${o.a}`;
    case '×':
      return `${o.result} ÷ ${o.b} = ${o.a}`;
    case '÷':
      return `${o.result} × ${o.b} = ${o.a}`;
    case 'fh':
    case 'fe': {
      const f = o.frac!;
      return `${f.r.n}/${f.r.d} ${f.sign === '+' ? MINUS : '+'} ${f.y.n}/${f.y.d} = ${f.x.n}/${f.x.d}`;
    }
  }
}

function fracHint(o: Operation): string {
  const f = o.frac!;
  const accion = f.sign === '+' ? 'Suma' : 'Resta';
  if (f.x.d === f.y.d) return `Mismo denominador: se queda igual (${f.x.d}). ${accion} solo los numeradores.`;
  const m = lcm(f.x.d, f.y.d);
  return `Busca un denominador común: ${m} sirve para ${f.x.d} y ${f.y.d}. Convierte cada fracción y luego ${accion.toLowerCase()} los numeradores.`;
}
