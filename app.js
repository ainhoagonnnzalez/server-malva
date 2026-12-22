// app.js
// Crea la aplicación Express y monta las rutas. NO arranca el servidor:
// - En tu ordenador lo arranca server.js (npm run dev)
// - En Cloudflare lo arranca worker.js
const express = require("express");
const cors = require("cors");
const conectarDB = require("./db");
const clasesRoutes = require("./routes/clases.routes");
const authRoutes = require("./routes/auth.routes");
const reservasRoutes = require("./routes/reservas.routes");
const { noEncontrado, manejarErrores } = require("./middleware/errores");

const app = express();

// Middlewares globales
app.use(cors({ origin: process.env.ORIGIN || "http://localhost:5173" }));
app.use(express.json());

// Ruta de prueba para ver que el servidor responde (no necesita base de datos)
app.get("/api", (req, res) => {
  res.json({ mensaje: "API de Malva funcionando" });
});

// Antes de las rutas que usan la base de datos: abrimos una conexión para esta
// petición y dejamos los modelos en req.Clase, req.Usuaria y req.Reserva.
// Cuando la respuesta se ha enviado, cerramos la conexión.
app.use(async (req, res, next) => {
  try {
    const { conexion, Clase, Usuaria, Reserva } = await conectarDB();
    req.Clase = Clase;
    req.Usuaria = Usuaria;
    req.Reserva = Reserva;
    res.on("finish", () => conexion.close());
    next();
  } catch (error) {
    next(error);
  }
});

// Rutas de la API
app.use("/api/clases", clasesRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/reservas", reservasRoutes);

// Siempre al final: 404 y errores
app.use(noEncontrado);
app.use(manejarErrores);

module.exports = app;
