// app.js
// Punto de entrada del servidor: carga la configuración, conecta con MongoDB
// y monta las rutas.
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const conectarDB = require("./db");
const clasesRoutes = require("./routes/clases.routes");
const { noEncontrado, manejarErrores } = require("./middleware/errores");

const app = express();
const PORT = process.env.PORT || 5005;

// Middlewares globales
app.use(cors({ origin: process.env.ORIGIN || "http://localhost:5173" }));
app.use(express.json());

// Ruta de prueba para ver que el servidor responde
app.get("/api", (req, res) => {
  res.json({ mensaje: "API de Malva funcionando" });
});

// Rutas de la API
app.use("/api/clases", clasesRoutes);

// Siempre al final: 404 y errores
app.use(noEncontrado);
app.use(manejarErrores);

conectarDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Servidor en http://localhost:${PORT}`);
  });
});