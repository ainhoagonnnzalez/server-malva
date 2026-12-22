// worker.js
// Punto de entrada en Cloudflare Workers.
// httpServerHandler convierte cada petición que llega a Cloudflare en una petición
// normal para Express, así reutilizamos app.js tal cual.
// Las variables (MONGODB_URI, ORIGIN) las pone Cloudflare en process.env.
import { httpServerHandler } from "cloudflare:node";
import app from "./app.js";
import conectarDB from "./db/index.js";

app.listen(3000);
const servidor = httpServerHandler({ port: 3000 });

export default {
  // Peticiones normales (la web pidiendo el horario, reservas...) -> Express
  fetch: servidor.fetch,

  // Tarea programada (ver "triggers" en wrangler.jsonc): una vez a la semana
  // se conecta a MongoDB y cuenta las clases. Así Atlas ve actividad y
  // no pausa la base de datos gratis por llevar 30 días sin conexiones.
  async scheduled() {
    const { conexion, Clase } = await conectarDB();
    const total = await Clase.countDocuments();
    console.log(`Visita semanal a MongoDB: ${total} clases`);
    await conexion.close();
  },
};
