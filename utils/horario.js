// utils/horario.js
// Cuántas horas faltan para la próxima vez que se da una clase semanal (por ejemplo, "lunes" "09:00").
// Usamos la hora de Madrid aunque el servidor esté en otro sitio (Cloudflare trabaja en UTC).
const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];

function ahoraEnMadrid() {
  const partes = new Intl.DateTimeFormat("es-ES", {
    timeZone: "Europe/Madrid",
    weekday: "long",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const valor = (tipo) => partes.find((p) => p.type === tipo).value;
  return { dia: DIAS.indexOf(valor("weekday")), minutos: Number(valor("hour")) * 60 + Number(valor("minute")) };
}

function horasHastaClase(dia, hora) {
  const ahora = ahoraEnMadrid();
  const [h, m] = hora.split(":").map(Number);
  const minutosSemanaClase = DIAS.indexOf(dia) * 1440 + h * 60 + m;
  const minutosSemanaAhora = ahora.dia * 1440 + ahora.minutos;
  // Si ya ha pasado esta semana, la siguiente es dentro de 7 días
  let diferencia = minutosSemanaClase - minutosSemanaAhora;
  if (diferencia < 0) diferencia += 7 * 1440;
  return diferencia / 60;
}

module.exports = { horasHastaClase };
