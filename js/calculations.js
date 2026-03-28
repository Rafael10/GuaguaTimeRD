export function calcularRuta(ruta, condiciones) {
  let tiempo = ruta.tramos.reduce((a, t) => a + t.tiempo_min, 0);
  let costo = ruta.tramos.reduce((a, t) => a + t.costo, 0);

  condiciones.forEach(c => {
    tiempo *= (1 + c.tiempo_pct / 100);
    costo += c.costo_extra;
  });

  return {
    tiempo: Math.round(tiempo),
    costo,
    transbordos: ruta.transbordos
  };
}