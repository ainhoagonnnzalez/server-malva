// db/index.js
// Abre una conexión con MongoDB para CADA petición y la cierra al terminar.
//
// Por qué: en Cloudflare Workers, una conexión abierta durante una petición
// no se puede reutilizar en la siguiente (da el error
// "Cannot perform I/O on behalf of a different request").
// Así cada petición tiene su propia conexión y su propio modelo.
const mongoose = require("mongoose");
const { claseSchema } = require("../models/Clase.model");

async function conectarDB() {
  const conexion = await mongoose
    .createConnection(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000, // si no encuentra la base de datos en 5 s, error
      maxPoolSize: 1, // una sola conexión por petición es suficiente
    })
    .asPromise();

  // El modelo Clase "atado" a esta conexión
  const Clase = conexion.model("Clase", claseSchema);
  return { conexion, Clase };
}

module.exports = conectarDB;
