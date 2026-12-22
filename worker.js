// worker.js
// Punto de entrada en Cloudflare Workers.
// httpServerHandler convierte cada petición que llega a Cloudflare en una petición
// normal para Express, así reutilizamos app.js tal cual.
// Las variables (MONGODB_URI, ORIGIN) las pone Cloudflare en process.env.
import { httpServerHandler } from "cloudflare:node";
import app from "./app.js";

app.listen(3000);
export default httpServerHandler({ port: 3000 });
