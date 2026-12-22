// utils/password.js
// Cifra y comprueba contraseñas con PBKDF2 (Web Crypto, viene con Node y con Cloudflare).
//
// Por qué no bcrypt: en el plan gratis de Cloudflare cada petición tiene 10 ms de CPU
// y bcrypt se los come. PBKDF2 con 20.000 repeticiones tarda unos 3-4 ms.
// Guardamos las repeticiones dentro del texto cifrado, así se pueden subir más adelante
// (con el plan de pago, por ejemplo) sin romper las contraseñas que ya existen.
//
// Formato guardado: pbkdf2$20000$<sal en base64>$<resultado en base64>

const ITERACIONES = Number(process.env.HASH_ITERACIONES) || 20000;

const aBase64 = (bytes) => Buffer.from(bytes).toString("base64");
const deBase64 = (texto) => new Uint8Array(Buffer.from(texto, "base64"));

async function derivar(password, sal, iteraciones) {
  const clave = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, [
    "deriveBits",
  ]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt: sal, iterations: iteraciones },
    clave,
    256
  );
  return new Uint8Array(bits);
}

async function cifrarPassword(password) {
  // La "sal" es aleatoria: dos personas con la misma contraseña tienen cifrados distintos
  const sal = crypto.getRandomValues(new Uint8Array(16));
  const resultado = await derivar(password, sal, ITERACIONES);
  return `pbkdf2$${ITERACIONES}$${aBase64(sal)}$${aBase64(resultado)}`;
}

async function comprobarPassword(password, guardada) {
  const [, iteraciones, sal, esperado] = guardada.split("$");
  const resultado = await derivar(password, deBase64(sal), Number(iteraciones));
  const bytesEsperados = deBase64(esperado);
  // Comparamos todos los bytes siempre (sin salir antes) para no dar pistas por el tiempo
  let diferencia = resultado.length ^ bytesEsperados.length;
  for (let i = 0; i < resultado.length; i++) diferencia |= resultado[i] ^ bytesEsperados[i];
  return diferencia === 0;
}

module.exports = { cifrarPassword, comprobarPassword };
