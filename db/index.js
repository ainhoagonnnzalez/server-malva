// db/index.js
// Abre una conexión con MongoDB para CADA petición y la cierra al terminar.
//
// Por qué: en Cloudflare Workers, una conexión abierta durante una petición
// no se puede reutilizar en la siguiente (da el error
// "Cannot perform I/O on behalf of a different request").
// Así cada petición tiene su propia conexión y sus propios modelos.
const mongoose = require("mongoose");
const { claseSchema } = require("../models/Clase.model");
const { usuariaSchema } = require("../models/Usuaria.model");
const { reservaSchema } = require("../models/Reserva.model");

async function conectarDB() {
  const conexion = await mongoose
    .createConnection(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000, // si no encuentra la base de datos en 5 s, error
      maxPoolSize: 1, // una sola conexión por petición es suficiente
      autoIndex: false, // los índices se crean una vez con npm run seed, no en cada petición
    })
    .asPromise();

  // Los modelos "atados" a esta conexión
  const modelos = {
    Clase: conexion.model("Clase", claseSchema),
    Usuaria: conexion.model("Usuaria", usuariaSchema),
    Reserva: conexion.model("Reserva", reservaSchema),
  };
  return { conexion, ...modelos };
}

module.exports = conectarDB;
