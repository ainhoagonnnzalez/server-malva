// utils/token.js
// Tokens JWT (HS256) hechos con Web Crypto, sin librerías: funcionan igual en Node y en Cloudflare.
// Un JWT son tres trozos separados por puntos: cabecera.datos.firma
// La firma se hace con JWT_SECRET: si alguien cambia los datos, la firma ya no cuadra.

const DURACION = 7 * 24 * 60 * 60; // 7 días, en segundos

const base64url = (bytes) =>
  Buffer.from(bytes).toString("base64").replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
const textoABase64url = (texto) => base64url(new TextEncoder().encode(texto));
const base64urlATexto = (b64) => Buffer.from(b64.replace(/-/g, "+").replace(/_/g, "/"), "base64").toString();

async function claveSecreta() {
  if (!process.env.JWT_SECRET) throw new Error("Falta JWT_SECRET en las variables");
  return crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(process.env.JWT_SECRET),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}

async function crearToken(datos) {
  const ahora = Math.floor(Date.now() / 1000);
  const cabecera = textoABase64url(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const cuerpo = textoABase64url(JSON.stringify({ ...datos, iat: ahora, exp: ahora + DURACION }));
  const firma = await crypto.subtle.sign("HMAC", await claveSecreta(), new TextEncoder().encode(`${cabecera}.${cuerpo}`));
  return `${cabecera}.${cuerpo}.${base64url(new Uint8Array(firma))}`;
}

// Devuelve los datos si el token es válido y no ha caducado; si no, null
async function verificarToken(token) {
  const partes = token.split(".");
  if (partes.length !== 3) return null;
  const [cabecera, cuerpo, firma] = partes;

  const firmaBytes = new Uint8Array(Buffer.from(firma.replace(/-/g, "+").replace(/_/g, "/"), "base64"));
  const valida = await crypto.subtle.verify(
    "HMAC",
    await claveSecreta(),
    firmaBytes,
    new TextEncoder().encode(`${cabecera}.${cuerpo}`)
  );
  if (!valida) return null;

  const datos = JSON.parse(base64urlATexto(cuerpo));
  if (datos.exp < Math.floor(Date.now() / 1000)) return null;
  return datos;
}

module.exports = { crearToken, verificarToken };
