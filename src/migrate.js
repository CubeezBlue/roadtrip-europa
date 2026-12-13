// Completa datos guardados con lo que agregan versiones nuevas de la app, sin pisar nada.
const CHECK = [
  ['Sacar la ETA del Reino Unido (obligatoria para entrar)', '2027-04-15'],
  ['Chequear si ya piden ETIAS para entrar a Europa', '2027-03-01'],
  ['Contratar seguro de viaje', '2027-04-15'],
  ['Comprar vuelo Bergen → Ámsterdam', '2027-01-31'],
  ['Comprar vuelo París → Manchester', '2027-01-31'],
  ['Comprar vuelo Londres → Madrid', '2027-01-31'],
  ['Reservar alojamiento en Londres', '2027-01-31'],
  ['Comprar Eurostar Ámsterdam → París', '2027-02-28'],
  ['Comprar trenes de España e Italia', '2027-03-15'],
  ['Buscar entrada de Oasis en reventa oficial', ''],
  ['Confirmar con Hertz qué licencia de conducir piden', '2027-03-31'],
  ['Adaptador de enchufe tipo G (Reino Unido)', '2027-05-01'],
  ['eSIM o chip con datos para Europa', '2027-05-01'],
  ['Habilitar la tarjeta para usar en el exterior', '2027-05-01'],
];

export function migrate(s) {
  s.places = s.places || {};
  s.extras = s.extras || [];
  s.docs = s.docs || [];
  if (!s.checklist) s.checklist = CHECK.map(([text, due], i) => ({ id: 'c' + i, text, due, done: false }));
  return s;
}
